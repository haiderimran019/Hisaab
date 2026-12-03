-- REVIEW ONLY: outside supabase/migrations. Do not apply before review.
-- New account/consent objects only; existing company/RLS/financial tables are untouched.
begin;
create table public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 age_verified_adult boolean not null check(age_verified_adult),age_verified_at timestamptz not null,
 country_code text not null check(country_code~'^[A-Z]{2}$'),currency text not null default 'PKR' check(currency~'^[A-Z]{3}$'),
 language text not null default 'en' check(language in('en','ur','roman')),
 account_type text check(account_type in('freelancer','business')),ai_enabled boolean not null default false,
 created_at timestamptz not null default now(),last_seen_at timestamptz
);
-- Actual ISO country/currency assignment is also validated against a pinned allowlist
-- in the server onboarding handler. A two-letter regex alone is not ISO validation.
alter table public.profiles enable row level security;
revoke all on public.profiles from public,anon,authenticated;
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
create policy profile_read_self on public.profiles for select to authenticated using(id=(select auth.uid()));
-- Browser INSERT/UPDATE is intentionally absent: adult verification requires server validation.

create table public.legal_documents(
 type text not null check(type in('terms','privacy','ai_notice','cookies')),version text not null check(length(version) between 1 and 80),
 status text not null default 'draft' check(status in('draft','published')),is_current boolean not null default false,
 effective_date date,content_url text not null check(length(content_url)<=500),content_sha256 text not null check(content_sha256~'^[a-f0-9]{64}$'),
 changelog text not null default '',created_at timestamptz not null default now(),
 primary key(type,version),unique(type,version,content_sha256),
 check(not is_current or status='published'),check(status<>'published' or effective_date is not null)
);
create unique index one_current_legal_document on public.legal_documents(type) where is_current;
alter table public.legal_documents enable row level security;
revoke all on public.legal_documents from public,anon,authenticated;
grant select on public.legal_documents to anon,authenticated;
grant all on public.legal_documents to service_role;
create policy legal_read_published on public.legal_documents for select to anon,authenticated using(status='published');

create table public.consents(
 id uuid primary key default gen_random_uuid(),decision_order bigint generated always as identity unique,
 user_id uuid not null references auth.users(id) on delete cascade,
 consent_type text not null check(consent_type in('terms','privacy','ai_notice','analytics','marketing')),
 document_type text not null,document_version text not null,document_sha256 text not null,
 granted boolean not null,recorded_at timestamptz not null default clock_timestamp(),granted_at timestamptz,withdrawn_at timestamptz,
 user_agent text check(length(user_agent)<=512),ip_hash text check(ip_hash~'^[a-f0-9]{64}$'),
 foreign key(document_type,document_version,document_sha256) references public.legal_documents(type,version,content_sha256),
 check(document_type=case consent_type when 'analytics' then 'cookies' when 'marketing' then 'privacy' else consent_type end),
 check((granted and granted_at is not null and withdrawn_at is null) or (not granted and granted_at is null))
);
create index consent_user_latest_idx on public.consents(user_id,consent_type,decision_order desc);
create index consent_document_idx on public.consents(document_type,document_version,document_sha256);
alter table public.consents enable row level security;
revoke all on public.consents from public,anon,authenticated;
grant select on public.consents to authenticated;
grant select,insert,delete on public.consents to service_role;
grant usage,select on sequence public.consents_decision_order_seq to service_role;
create policy consent_read_self on public.consents for select to authenticated using(user_id=(select auth.uid()));
-- App writes go through a checked RPC. No client UPDATE/DELETE; account erasure cascades.

create table public.product_activity(
 id bigint generated always as identity primary key,user_id uuid not null references auth.users(id) on delete cascade,
 event_type text not null check(event_type in('signup','first_record_created','active')),
 occurred_on date not null,recorded_at timestamptz not null default now(),ai_on boolean not null,
 country_code text not null check(country_code~'^[A-Z]{2}$'),account_type text check(account_type in('freelancer','business')),
 unique(user_id,event_type,occurred_on)
);
create unique index activity_one_signup on public.product_activity(user_id) where event_type='signup';
create unique index activity_one_first_record on public.product_activity(user_id) where event_type='first_record_created';
create index activity_day_idx on public.product_activity(occurred_on,event_type);
alter table public.product_activity enable row level security;
revoke all on public.product_activity from public,anon,authenticated;
grant select on public.product_activity to authenticated;
grant select,insert,delete on public.product_activity to service_role;
grant usage,select on sequence public.product_activity_id_seq to service_role;
create policy activity_read_self on public.product_activity for select to authenticated using(user_id=(select auth.uid()));

create table hisaab_private.consent_admins(user_id uuid primary key references auth.users(id) on delete cascade,enabled boolean not null default true);
alter table hisaab_private.consent_admins enable row level security;
revoke all on hisaab_private.consent_admins from public,anon,authenticated;
grant select on hisaab_private.consent_admins to service_role;
create policy consent_admin_service_read on hisaab_private.consent_admins for select to service_role using(true);
-- No administrator is seeded. Owner must explicitly review and grant an admin identity.

create function hisaab_private.lock_published_legal() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if old.status='published' and row(new.type,new.version,new.status,new.effective_date,new.content_url,new.content_sha256,new.changelog) is distinct from row(old.type,old.version,old.status,old.effective_date,old.content_url,old.content_sha256,old.changelog) then raise exception 'Publish a new document version';end if;
 return new;
end $$;
revoke all on function hisaab_private.lock_published_legal() from public,anon,authenticated;
create trigger published_legal_immutable before update on public.legal_documents for each row execute function hisaab_private.lock_published_legal();

-- Internal helper only, never callable by the client for arbitrary user IDs.
create function hisaab_private.has_current_consent(account uuid,kind text) returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((select c.granted and d.status='published' and d.is_current and d.effective_date<=(now() at time zone 'Asia/Karachi')::date from public.consents c join public.legal_documents d on d.type=c.document_type and d.version=c.document_version where c.user_id=account and c.consent_type=kind order by c.decision_order desc limit 1),false)
$$;
revoke all on function hisaab_private.has_current_consent(uuid,text) from public,anon,authenticated;

create function hisaab_private.consent_state() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare account uuid=auth.uid();docs jsonb;ready boolean;
begin
 if account is null then raise exception 'Sign in required';end if;
 select count(*)=3 into ready from public.legal_documents where type in('terms','privacy','ai_notice') and status='published' and is_current and effective_date<=(now() at time zone 'Asia/Karachi')::date;
 select coalesce(jsonb_agg(jsonb_build_object('type',d.type,'version',d.version,'effectiveDate',d.effective_date,'url',d.content_url,'sha256',d.content_sha256,'changelog',d.changelog)),'[]'::jsonb) into docs from public.legal_documents d where d.status='published' and d.is_current;
 return jsonb_build_object('documentsReady',ready,'documents',docs,'adultProfile',exists(select 1 from public.profiles where id=account and age_verified_adult),'terms',hisaab_private.has_current_consent(account,'terms'),'privacy',hisaab_private.has_current_consent(account,'privacy'),'aiNotice',hisaab_private.has_current_consent(account,'ai_notice'),'analytics',hisaab_private.has_current_consent(account,'analytics'),'marketing',hisaab_private.has_current_consent(account,'marketing'));
end $$;
create function public.hisaab_consent_state() returns jsonb language sql security invoker set search_path='' as $$select hisaab_private.consent_state()$$;
revoke all on function hisaab_private.consent_state(),public.hisaab_consent_state() from public,anon;
grant execute on function hisaab_private.consent_state(),public.hisaab_consent_state() to authenticated;

create function hisaab_private.record_consent(kind text,version text,allow_processing boolean) returns uuid language plpgsql security definer set search_path='' as $$
declare account uuid=auth.uid();doc public.legal_documents;answer uuid;previous boolean;stamp timestamptz=clock_timestamp();
begin
 if account is null or not exists(select 1 from public.profiles where id=account and age_verified_adult) then raise exception 'Adult onboarding required';end if;
 if kind is null or kind not in('terms','privacy','ai_notice','analytics','marketing') or allow_processing is null then raise exception 'Invalid consent decision';end if;
 perform 1 from public.profiles where id=account for update;
 select * into doc from public.legal_documents d where d.type=case kind when 'analytics' then 'cookies' when 'marketing' then 'privacy' else kind end and d.version=record_consent.version;
 if doc.type is null then raise exception 'Document version unavailable';end if;
 if allow_processing and (doc.status<>'published' or not doc.is_current or doc.effective_date>(now() at time zone 'Asia/Karachi')::date) then raise exception 'Accept the current published document';end if;
 select granted into previous from public.consents where user_id=account and consent_type=kind order by decision_order desc limit 1;
 insert into public.consents(user_id,consent_type,document_type,document_version,document_sha256,granted,recorded_at,granted_at,withdrawn_at) values(account,kind,doc.type,doc.version,doc.content_sha256,allow_processing,stamp,case when allow_processing then stamp end,case when not allow_processing and previous then stamp end) returning id into answer;
 if not allow_processing and kind in('terms','privacy','ai_notice') then update public.profiles set ai_enabled=false where id=account;end if;
 return answer;
end $$;
create function public.hisaab_record_consent(kind text,version text,allow_processing boolean) returns uuid language sql security invoker set search_path='' as $$select hisaab_private.record_consent(kind,version,allow_processing)$$;
revoke all on function hisaab_private.record_consent(text,text,boolean),public.hisaab_record_consent(text,text,boolean) from public,anon;
grant execute on function hisaab_private.record_consent(text,text,boolean),public.hisaab_record_consent(text,text,boolean) to authenticated;

create function hisaab_private.track_activity(kind text,model_on boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare account uuid=auth.uid();day date=(now() at time zone 'Asia/Karachi')::date;p public.profiles;affected integer;
begin
 if account is null then raise exception 'Sign in required';end if;
 if kind is null or kind not in('signup','first_record_created','active') or model_on is null then raise exception 'Unsupported event';end if;
 select * into p from public.profiles where id=account for update;
 if p.id is null or not hisaab_private.has_current_consent(account,'analytics') or not hisaab_private.has_current_consent(account,'terms') or not hisaab_private.has_current_consent(account,'privacy') or not hisaab_private.has_current_consent(account,'ai_notice') then return false;end if;
 if kind='signup' and (p.created_at at time zone 'Asia/Karachi')::date<>day then return false;end if;
 insert into public.product_activity(user_id,event_type,occurred_on,ai_on,country_code,account_type) values(account,kind,day,p.ai_enabled and model_on,p.country_code,p.account_type) on conflict do nothing;
 get diagnostics affected=row_count;return affected=1;
end $$;
create function public.hisaab_track_activity(kind text,model_on boolean) returns boolean language sql security invoker set search_path='' as $$select hisaab_private.track_activity(kind,model_on)$$;
revoke all on function hisaab_private.track_activity(text,boolean),public.hisaab_track_activity(text,boolean) from public,anon;
grant execute on function hisaab_private.track_activity(text,boolean),public.hisaab_track_activity(text,boolean) to authenticated;

create function hisaab_private.touch_service() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Sign in required';end if;
 update public.profiles set last_seen_at=now() where id=auth.uid() and (last_seen_at is null or (last_seen_at at time zone 'Asia/Karachi')::date<(now() at time zone 'Asia/Karachi')::date);
end $$;
create function public.hisaab_touch_service() returns void language sql security invoker set search_path='' as $$select hisaab_private.touch_service()$$;
revoke all on function hisaab_private.touch_service(),public.hisaab_touch_service() from public,anon;
grant execute on function hisaab_private.touch_service(),public.hisaab_touch_service() to authenticated;

create function hisaab_private.consent_metrics() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare day date=(now() at time zone 'Asia/Karachi')::date;result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from hisaab_private.consent_admins where user_id=auth.uid() and enabled) then raise exception 'Admin access required';end if;
 with opted as (select * from public.profiles p where hisaab_private.has_current_consent(p.id,'analytics')),
 active as (select * from public.product_activity where event_type='active'),
 week_signups as (select date_trunc('week',occurred_on::timestamp)::date as week,count(*) as users from public.product_activity where event_type='signup' group by 1),
 countries as (select country_code,count(*) as users from opted group by country_code),
 retention as (select n.days,count(s.id) as eligible,count(a.id) as returned from (values(1),(7),(30)) n(days) left join public.product_activity s on s.event_type='signup' and s.occurred_on<=day-n.days and s.occurred_on>=day-90 left join active a on a.user_id=s.user_id and a.occurred_on=s.occurred_on+n.days group by n.days)
 select jsonb_build_object('totalUsers',(select count(*) from public.profiles),'analyticsParticipants',(select count(*) from opted),'dau',(select count(distinct user_id) from active where occurred_on=day),'wau',(select count(distinct user_id) from active where occurred_on between day-6 and day),'mau',(select count(distinct user_id) from active where occurred_on between day-29 and day),'newConsentedSignupsPerWeek',(select coalesce(jsonb_agg(to_jsonb(w)),'[]'::jsonb) from week_signups w),'countries',(select coalesce(jsonb_agg(to_jsonb(c)),'[]'::jsonb) from countries c),'aiOnPercent',(select round(100.0*count(*) filter(where ai_enabled)/nullif(count(*),0),1) from opted),'retention',(select jsonb_agg(jsonb_build_object('day',r.days,'eligible',r.eligible,'returned',r.returned,'percent',round(100.0*r.returned/nullif(r.eligible,0),1))) from retention r)) into result;
 return result;
end $$;
create function public.hisaab_consent_metrics() returns jsonb language sql security invoker set search_path='' as $$select hisaab_private.consent_metrics()$$;
revoke all on function hisaab_private.consent_metrics(),public.hisaab_consent_metrics() from public,anon;
grant execute on function hisaab_private.consent_metrics(),public.hisaab_consent_metrics() to authenticated;

create function public.hisaab_prune_activity() returns bigint language plpgsql security invoker set search_path='' as $$
declare removed bigint;begin delete from public.product_activity where occurred_on<(now() at time zone 'Asia/Karachi')::date-90;get diagnostics removed=row_count;return removed;end $$;
revoke all on function public.hisaab_prune_activity() from public,anon,authenticated;
grant execute on function public.hisaab_prune_activity() to service_role;

-- Only the server handler may invoke this after Auth.getUser, a transient DOB
-- age check, and ISO allowlist validation. DOB never crosses into this RPC.
create function public.hisaab_complete_onboarding(account uuid,country text,preferred_currency text,preferred_language text,profile_type text,versions jsonb,accept_required boolean,analytics_opt_in boolean,marketing_opt_in boolean) returns void language plpgsql security invoker set search_path='' as $$
declare kind text;doc_type text;doc public.legal_documents;decision boolean;stamp timestamptz=clock_timestamp();
begin
 if accept_required is distinct from true or analytics_opt_in is null or marketing_opt_in is null then raise exception 'Explicit required and optional decisions required';end if;
 perform 1 from auth.users where id=account for update;
 if not found then raise exception 'Account unavailable';end if;
 if exists(select 1 from hisaab_private.account_deletions where user_id=account) then raise exception 'Account deletion is in progress';end if;
 if exists(select 1 from public.profiles where id=account) then raise exception 'Profile already exists; use settings';end if;
 insert into public.profiles(id,age_verified_adult,age_verified_at,country_code,currency,language,account_type) values(account,true,stamp,country,preferred_currency,preferred_language,profile_type);
 foreach kind in array array['terms','privacy','ai_notice','analytics','marketing'] loop
  doc_type=case kind when 'analytics' then 'cookies' when 'marketing' then 'privacy' else kind end;
  decision=case kind when 'analytics' then analytics_opt_in when 'marketing' then marketing_opt_in else true end;
  select * into doc from public.legal_documents d where d.type=doc_type and d.version=versions->>doc_type and d.status='published' and d.is_current and d.effective_date<=(now() at time zone 'Asia/Karachi')::date;
  if doc.type is null then
   if kind='analytics' and not decision then continue;end if;
   raise exception 'Current published legal version required';
  end if;
  insert into public.consents(user_id,consent_type,document_type,document_version,document_sha256,granted,recorded_at,granted_at) values(account,kind,doc.type,doc.version,doc.content_sha256,decision,stamp,case when decision then stamp end);
 end loop;
end $$;
revoke all on function public.hisaab_complete_onboarding(uuid,text,text,text,text,jsonb,boolean,boolean,boolean) from public,anon,authenticated;
grant execute on function public.hisaab_complete_onboarding(uuid,text,text,text,text,jsonb,boolean,boolean,boolean) to service_role;

create function hisaab_private.set_ai_preference(enabled boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or enabled is null then raise exception 'Sign in and choose on or off';end if;
 perform 1 from public.profiles where id=auth.uid() for update;
 if not found then raise exception 'Onboarding required';end if;
 if enabled and (not hisaab_private.has_current_consent(auth.uid(),'terms') or not hisaab_private.has_current_consent(auth.uid(),'privacy') or not hisaab_private.has_current_consent(auth.uid(),'ai_notice')) then raise exception 'Review the current notices first';end if;
 update public.profiles set ai_enabled=enabled where id=auth.uid();
end $$;
create function public.hisaab_set_ai_preference(enabled boolean) returns void language sql security invoker set search_path='' as $$select hisaab_private.set_ai_preference(enabled)$$;
revoke all on function hisaab_private.set_ai_preference(boolean),public.hisaab_set_ai_preference(boolean) from public,anon;
grant execute on function hisaab_private.set_ai_preference(boolean),public.hisaab_set_ai_preference(boolean) to authenticated;

-- Seeds below are generated from the accompanying editable markdown files.
insert into public.legal_documents(type,version,status,is_current,effective_date,content_url,content_sha256,changelog) values('terms','v0.1-draft','draft',false,null,'?view=legal&type=terms&version=v0.1-draft','613a10e27b0cce51f634da3a3021e1b87ef09ba4e1866de4ecf4125b704ad134','Initial starter draft; pending legal review.');
insert into public.legal_documents(type,version,status,is_current,effective_date,content_url,content_sha256,changelog) values('privacy','v0.1-draft','draft',false,null,'?view=legal&type=privacy&version=v0.1-draft','d38972a0195d8d10dc074fe141dd77efa67fdc7f804e15ccbbae50fb8f905945','Initial starter draft; pending legal review.');
insert into public.legal_documents(type,version,status,is_current,effective_date,content_url,content_sha256,changelog) values('ai_notice','v0.1-draft','draft',false,null,'?view=legal&type=ai_notice&version=v0.1-draft','405db7b68854becbd038d9d48983dd4fc3bcb10881f609bda0333219a9525e7e','Initial starter draft; pending legal review.');
insert into public.legal_documents(type,version,status,is_current,effective_date,content_url,content_sha256,changelog) values('cookies','v0.1-draft','draft',false,null,'?view=legal&type=cookies&version=v0.1-draft','1f2320016491666cf1da033745a577063caee2a7ad5c9125b2562f18b22aeb19','Initial starter draft; pending legal review.');
commit;
