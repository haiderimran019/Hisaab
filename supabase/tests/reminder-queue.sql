begin;
insert into auth.users(id,aud,role,email) values('11111111-1111-4111-8111-111111111111','authenticated','authenticated','push-qa@example.invalid');
insert into public.companies(id,name,created_by) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','Push QA','11111111-1111-4111-8111-111111111111');
insert into public.company_memberships(company_id,user_id,role) values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','owner');
insert into public.push_subscriptions(company_id,user_id,endpoint,p256dh,auth,monthly_statement,filing_reminders,tax_year)
select 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','https://fcm.googleapis.com/synthetic-only-'||g,'synthetic','synthetic',true,true,extract(year from now() at time zone 'Asia/Karachi') from generate_series(1,300) g;
set local role authenticated;
do $$begin begin perform public.hisaab_claim_reminders((now() at time zone 'Asia/Karachi')::date,20);raise exception 'Frontend claimed reminders';exception when insufficient_privilege then null;end;end $$;
reset role;
set local role service_role;
do $$declare day date=(now() at time zone 'Asia/Karachi')::date;due boolean;total integer=0;rows integer;ids uuid[];begin
 due=extract(day from day)=1 or (extract(month from day)=9 and extract(day from day) in(23,29));
 for i in 1..15 loop
  select array_agg(id),count(*) into ids,rows from public.hisaab_claim_reminders(day,20);
  update public.push_subscriptions set last_sent_date=day where id=any(ids);
  total=total+rows;
 end loop;
 if total<>(case when due then 300 else 0 end) then raise exception 'Queue lost subscriptions beyond first batch: %',total;end if;
 if exists(select 1 from public.hisaab_claim_reminders(day,20)) then raise exception 'Already delivered notice claimed again';end if;
 if due then
  update public.push_subscriptions set last_sent_date=null,attempt_date=day,attempt_count=1,next_attempt_at=now()+interval '10 minutes' where endpoint='https://fcm.googleapis.com/synthetic-only-1';
  if exists(select 1 from public.hisaab_claim_reminders(day,20)) then raise exception 'Retry backoff bypassed';end if;
  update public.push_subscriptions set next_attempt_at=now()-interval '1 minute' where endpoint='https://fcm.googleapis.com/synthetic-only-1';
  if (select count(*) from public.hisaab_claim_reminders(day,20))<>1 then raise exception 'Retry not claimed';end if;
  update public.push_subscriptions set attempt_count=3,next_attempt_at=now()-interval '1 minute';
  if exists(select 1 from public.hisaab_claim_reminders(day,20)) then raise exception 'Daily retry limit bypassed';end if;
 end if;
end $$;
reset role;
rollback;
select 'PASS reminder service authorization, all 300 queue entries, due dates, backoff and bounded retries' as result;
