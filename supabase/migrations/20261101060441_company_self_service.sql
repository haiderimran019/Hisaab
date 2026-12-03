-- Invitations are account metadata. Ledger contents and unlock keys never enter them.
create table public.company_invitations(
 id uuid primary key default gen_random_uuid(),company_id uuid not null references public.companies(id) on delete cascade,
 email text not null check(length(email)<=254),role text not null check(role in('editor','viewer')),
 token_hash text not null unique,expires_at timestamptz not null,created_at timestamptz not null default now(),
 created_by uuid references auth.users(id) on delete set null,unique(company_id,email)
);
create index company_invitations_creator_idx on public.company_invitations(created_by);
alter table public.company_invitations enable row level security;
revoke all on public.company_invitations from public,anon,authenticated;
grant select on public.company_invitations to authenticated;
create policy invitation_owner_read on public.company_invitations for select to authenticated using(hisaab_private.company_role(company_id)='owner');
grant all on public.company_invitations to service_role;

create function hisaab_private.company_team(company uuid) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or hisaab_private.company_role(company) is distinct from 'owner' then raise exception 'Owner access required';end if;
 return jsonb_build_object('members',(select coalesce(jsonb_agg(jsonb_build_object('userId',m.user_id,'email',u.email,'role',m.role) order by u.email),'[]'::jsonb) from public.company_memberships m join auth.users u on u.id=m.user_id where m.company_id=company),'invitations',(select coalesce(jsonb_agg(jsonb_build_object('id',i.id,'email',i.email,'role',i.role,'expiresAt',i.expires_at)),'[]'::jsonb) from public.company_invitations i where i.company_id=company and i.expires_at>now()));
end $$;
create function hisaab_private.invite_member(company uuid,invite_email text,invite_role text) returns text language plpgsql security definer set search_path='' as $$
declare secret text;
begin
 perform 1 from public.companies where id=company for update;
 if auth.uid() is null or hisaab_private.company_role(company) is distinct from 'owner' then raise exception 'Owner access required';end if;
 if invite_role not in('editor','viewer') or invite_role is null or invite_email is null or length(trim(invite_email))>254 or trim(invite_email)!~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Valid email and Editor or Viewer role required';end if;
 if exists(select 1 from public.company_memberships m join auth.users u on u.id=m.user_id where m.company_id=company and lower(u.email)=lower(trim(invite_email))) then raise exception 'Already a member';end if;
 if (select count(*) from public.company_invitations where company_id=company and expires_at>now())>=20 then raise exception 'Revoke an invitation before creating more';end if;
 secret=encode(extensions.gen_random_bytes(32),'hex');
 insert into public.company_invitations(company_id,email,role,token_hash,expires_at,created_by) values(company,lower(trim(invite_email)),invite_role,encode(extensions.digest(secret,'sha256'),'hex'),now()+interval '7 days',auth.uid()) on conflict(company_id,email) do update set role=excluded.role,token_hash=excluded.token_hash,expires_at=excluded.expires_at,created_by=excluded.created_by;
 return secret;
end $$;
create function hisaab_private.accept_invitation(invite_token text) returns uuid language plpgsql security definer set search_path='' as $$
declare item public.company_invitations; email_now text; target uuid;
begin
 if auth.uid() is null or invite_token is null or invite_token!~'^[a-f0-9]{64}$' then raise exception 'Sign in and enter a valid invitation';end if;
 select lower(email) into email_now from auth.users where id=auth.uid() and email_confirmed_at is not null;
 select company_id into target from public.company_invitations where token_hash=encode(extensions.digest(invite_token,'sha256'),'hex');
 perform 1 from public.companies where id=target for update;
 select * into item from public.company_invitations where token_hash=encode(extensions.digest(invite_token,'sha256'),'hex') for update;
 if item.id is null or item.expires_at<=now() or email_now is null or item.email<>email_now then raise exception 'Invitation expired, revoked or for another email';end if;
 insert into public.company_memberships(company_id,user_id,role) values(item.company_id,auth.uid(),item.role) on conflict(company_id,user_id) do nothing;
 delete from public.company_invitations where id=item.id;return item.company_id;
end $$;
create function hisaab_private.manage_member(company uuid,member uuid,new_role text) returns void language plpgsql security definer set search_path='' as $$
declare old_role text;
begin
 perform 1 from public.companies where id=company for update;
 if auth.uid() is null or hisaab_private.company_role(company) is distinct from 'owner' then raise exception 'Owner access required';end if;
 if new_role is null or new_role not in('owner','editor','viewer','remove') then raise exception 'Invalid role';end if;
 select role into old_role from public.company_memberships where company_id=company and user_id=member;
 if old_role is null then raise exception 'Member not found';end if;
 if old_role='owner' and new_role<>'owner' and (select count(*) from public.company_memberships where company_id=company and role='owner')<=1 then raise exception 'Keep at least one Owner';end if;
 if new_role='remove' then delete from public.company_memberships where company_id=company and user_id=member;delete from public.push_subscriptions where company_id=company and user_id=member;
 else update public.company_memberships set role=new_role where company_id=company and user_id=member;end if;
end $$;
create function hisaab_private.revoke_invitation(company uuid,invitation uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.companies where id=company for update;
 if auth.uid() is null or hisaab_private.company_role(company) is distinct from 'owner' then raise exception 'Owner access required';end if;
 delete from public.company_invitations where id=invitation and company_id=company;
end $$;
create function hisaab_private.delete_company(company uuid,confirmation text) returns void language plpgsql security definer set search_path='' as $$
declare company_name text;
begin
 select name into company_name from public.companies where id=company for update;
 if auth.uid() is null or hisaab_private.company_role(company) is distinct from 'owner' then raise exception 'Owner access required';end if;
 if confirmation is distinct from 'DELETE '||company_name then raise exception 'Type the exact deletion phrase';end if;
 delete from public.companies where id=company;
end $$;
-- Private definer helpers do one permission-checked task; public wrappers are invokers.
revoke all on function hisaab_private.company_team(uuid),hisaab_private.invite_member(uuid,text,text),hisaab_private.accept_invitation(text),hisaab_private.manage_member(uuid,uuid,text),hisaab_private.revoke_invitation(uuid,uuid),hisaab_private.delete_company(uuid,text) from public,anon;
grant execute on function hisaab_private.company_team(uuid),hisaab_private.invite_member(uuid,text,text),hisaab_private.accept_invitation(text),hisaab_private.manage_member(uuid,uuid,text),hisaab_private.revoke_invitation(uuid,uuid),hisaab_private.delete_company(uuid,text) to authenticated;
create function public.hisaab_company_team(company uuid) returns jsonb language sql security invoker set search_path='' as $$select hisaab_private.company_team(company)$$;
create function public.hisaab_invite_member(company uuid,invite_email text,invite_role text) returns text language sql security invoker set search_path='' as $$select hisaab_private.invite_member(company,invite_email,invite_role)$$;
create function public.hisaab_accept_invitation(invite_token text) returns uuid language sql security invoker set search_path='' as $$select hisaab_private.accept_invitation(invite_token)$$;
create function public.hisaab_manage_member(company uuid,member uuid,new_role text) returns void language sql security invoker set search_path='' as $$select hisaab_private.manage_member(company,member,new_role)$$;
create function public.hisaab_revoke_invitation(company uuid,invitation uuid) returns void language sql security invoker set search_path='' as $$select hisaab_private.revoke_invitation(company,invitation)$$;
create function public.hisaab_delete_company(company uuid,confirmation text) returns void language sql security invoker set search_path='' as $$select hisaab_private.delete_company(company,confirmation)$$;
revoke all on function public.hisaab_company_team(uuid),public.hisaab_invite_member(uuid,text,text),public.hisaab_accept_invitation(text),public.hisaab_manage_member(uuid,uuid,text),public.hisaab_revoke_invitation(uuid,uuid),public.hisaab_delete_company(uuid,text) from public,anon;
grant execute on function public.hisaab_company_team(uuid),public.hisaab_invite_member(uuid,text,text),public.hisaab_accept_invitation(text),public.hisaab_manage_member(uuid,uuid,text),public.hisaab_revoke_invitation(uuid,uuid),public.hisaab_delete_company(uuid,text) to authenticated;
