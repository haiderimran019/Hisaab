-- Transaction-only fixtures: no real user or vendor endpoint is modified.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at) values
('11111111-1111-4111-8111-111111111111','authenticated','authenticated','owner@example.invalid',now()),
('22222222-2222-4222-8222-222222222222','authenticated','authenticated','member@example.invalid',now()),
('33333333-3333-4333-8333-333333333333','authenticated','authenticated','outsider@example.invalid',now());
insert into public.companies(id,name,created_by) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Access QA','11111111-1111-4111-8111-111111111111');
insert into public.company_memberships(company_id,user_id,role) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','owner');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',true);
do $$ declare token text;begin
 token=public.hisaab_invite_member('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','member@example.invalid','editor');
 perform set_config('hisaab.test_invite',token,true);
 begin perform public.hisaab_manage_member('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','viewer');raise exception 'Last Owner removed';exception when raise_exception then if sqlerrm<>'Keep at least one Owner' then raise;end if;end;
end $$;
select set_config('request.jwt.claims','{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}',true);
do $$ begin
 begin perform public.hisaab_accept_invitation(current_setting('hisaab.test_invite'));raise exception 'Wrong email accepted';exception when raise_exception then if sqlerrm<>'Invitation expired, revoked or for another email' then raise;end if;end;
end $$;
select set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}',true);
do $$ begin
 perform public.hisaab_accept_invitation(current_setting('hisaab.test_invite'));
 begin perform public.hisaab_accept_invitation(current_setting('hisaab.test_invite'));raise exception 'Invitation reused';exception when raise_exception then if sqlerrm<>'Invitation expired, revoked or for another email' then raise;end if;end;
 begin perform public.hisaab_manage_member('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',auth.uid(),'owner');raise exception 'Editor escalated';exception when raise_exception then if sqlerrm<>'Owner access required' then raise;end if;end;
 perform public.hisaab_begin_account_deletion();
 if hisaab_private.company_role('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') is not null then raise exception 'Deleting account retained company access';end if;
 begin perform public.create_hisaab_company('Forbidden');raise exception 'Deleting account created company';exception when raise_exception then if sqlerrm<>'Account deletion is in progress' then raise;end if;end;
end $$;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',true);
do $$ begin
 begin perform public.hisaab_manage_member('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','22222222-2222-4222-8222-222222222222','owner');raise exception 'Deleting account promoted';exception when raise_exception then if sqlerrm<>'Account deletion is in progress' then raise;end if;end;
 begin perform public.hisaab_begin_account_deletion();raise exception 'Owner deletion accepted';exception when raise_exception then if sqlerrm<>'Delete your owned companies or make another member Owner and remove your Owner role first' then raise;end if;end;
 begin perform public.hisaab_delete_company('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','wrong');raise exception 'Missing deletion confirmation accepted';exception when raise_exception then if sqlerrm<>'Type the exact deletion phrase' then raise;end if;end;
 perform public.hisaab_delete_company('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','DELETE Access QA');
 if exists(select 1 from public.companies where id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') then raise exception 'Company remains';end if;
end $$;
reset role;
rollback;
select 'PASS invitation identity, single use, role escalation, last Owner, deletion guard and explicit company deletion' as result;
