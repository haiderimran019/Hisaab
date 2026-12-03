-- Serialize membership changes with the account deletion guard.
create or replace function hisaab_private.accept_invitation(invite_token text) returns uuid language plpgsql security definer set search_path='' as $$
declare item public.company_invitations; email_now text; target uuid;
begin
 if auth.uid() is null or invite_token is null or invite_token!~'^[a-f0-9]{64}$' then raise exception 'Sign in and enter a valid invitation';end if;
 perform 1 from auth.users where id=auth.uid() for update;
 if exists(select 1 from hisaab_private.account_deletions where user_id=auth.uid()) then raise exception 'Account deletion is in progress';end if;
 select lower(email) into email_now from auth.users where id=auth.uid() and email_confirmed_at is not null;
 select company_id into target from public.company_invitations where token_hash=encode(extensions.digest(invite_token,'sha256'),'hex');
 perform 1 from public.companies where id=target for update;
 select * into item from public.company_invitations where token_hash=encode(extensions.digest(invite_token,'sha256'),'hex') for update;
 if item.id is null or item.expires_at<=now() or email_now is null or item.email<>email_now then raise exception 'Invitation expired, revoked or for another email';end if;
 insert into public.company_memberships(company_id,user_id,role) values(item.company_id,auth.uid(),item.role) on conflict(company_id,user_id) do nothing;
 delete from public.company_invitations where id=item.id;return item.company_id;
end $$;
create or replace function hisaab_private.manage_member(company uuid,member uuid,new_role text) returns void language plpgsql security definer set search_path='' as $$
declare old_role text;
begin
 perform 1 from public.companies where id=company for update;
 if auth.uid() is null or hisaab_private.company_role(company) is distinct from 'owner' then raise exception 'Owner access required';end if;
 perform 1 from auth.users where id=member for update;
 if new_role<>'remove' and exists(select 1 from hisaab_private.account_deletions where user_id=member) then raise exception 'Account deletion is in progress';end if;
 if new_role is null or new_role not in('owner','editor','viewer','remove') then raise exception 'Invalid role';end if;
 select role into old_role from public.company_memberships where company_id=company and user_id=member;
 if old_role is null then raise exception 'Member not found';end if;
 if old_role='owner' and new_role<>'owner' and (select count(*) from public.company_memberships where company_id=company and role='owner')<=1 then raise exception 'Keep at least one Owner';end if;
 if new_role='remove' then delete from public.company_memberships where company_id=company and user_id=member;delete from public.push_subscriptions where company_id=company and user_id=member;
 else update public.company_memberships set role=new_role where company_id=company and user_id=member;end if;
end $$;
