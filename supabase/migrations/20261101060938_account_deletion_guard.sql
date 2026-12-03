-- Operational account state, not financial records. No frontend table access.
create table hisaab_private.account_deletions(user_id uuid primary key references auth.users(id) on delete cascade,requested_at timestamptz not null default now());
alter table hisaab_private.account_deletions enable row level security;
revoke all on hisaab_private.account_deletions from public,anon,authenticated;
grant select on hisaab_private.account_deletions to service_role;
create policy deletion_service_read on hisaab_private.account_deletions for select to service_role using(true);
create or replace function hisaab_private.company_role(company uuid) returns text language sql stable security definer set search_path='' as $$select m.role from public.company_memberships m where m.company_id=company and m.user_id=(select auth.uid()) and auth.uid() is not null and not exists(select 1 from hisaab_private.account_deletions d where d.user_id=auth.uid())$$;
create or replace function hisaab_private.create_company(label text) returns uuid language plpgsql security definer set search_path='' as $$
declare company uuid;
begin
 if auth.uid() is null then raise exception 'Sign in required';end if;
 perform 1 from auth.users where id=auth.uid() for update;
 if not found or exists(select 1 from hisaab_private.account_deletions where user_id=auth.uid()) then raise exception 'Account deletion is in progress';end if;
 if label is null or length(trim(label))<1 or length(trim(label))>120 then raise exception 'Use a company name of 1 to 120 characters';end if;
 if (select count(*) from public.company_memberships where user_id=auth.uid() and role='owner')>=10 then raise exception 'Company limit reached';end if;
 insert into public.companies(name,created_by) values(trim(label),auth.uid()) returning id into company;
 insert into public.company_memberships(company_id,user_id,role) values(company,auth.uid(),'owner');return company;
end $$;
create function hisaab_private.begin_account_deletion() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Sign in required';end if;
 perform 1 from auth.users where id=auth.uid() for update;
 if not found then raise exception 'Account unavailable';end if;
 if exists(select 1 from public.company_memberships where user_id=auth.uid() and role='owner') then raise exception 'Delete your owned companies or make another member Owner and remove your Owner role first';end if;
 insert into hisaab_private.account_deletions(user_id) values(auth.uid()) on conflict(user_id) do nothing;
 delete from public.push_subscriptions where user_id=auth.uid();
end $$;
revoke all on function hisaab_private.begin_account_deletion() from public,anon;
grant execute on function hisaab_private.begin_account_deletion() to authenticated;
create function public.hisaab_begin_account_deletion() returns void language sql security invoker set search_path='' as $$select hisaab_private.begin_account_deletion()$$;
revoke all on function public.hisaab_begin_account_deletion() from public,anon;
grant execute on function public.hisaab_begin_account_deletion() to authenticated;
