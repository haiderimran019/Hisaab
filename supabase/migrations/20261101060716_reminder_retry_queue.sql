alter table public.push_subscriptions add column attempt_date date,add column attempt_count integer not null default 0,add column next_attempt_at timestamptz;
create function public.hisaab_claim_reminders(target_day date,batch_size integer default 20) returns setof public.push_subscriptions language plpgsql security invoker set search_path='' as $$
begin
 if target_day is distinct from (now() at time zone 'Asia/Karachi')::date then raise exception 'Use current Pakistan date';end if;
 delete from public.push_subscriptions s where not exists(select 1 from public.company_memberships m where m.company_id=s.company_id and m.user_id=s.user_id);
 return query with candidates as (
 select s.id from public.push_subscriptions s
 where s.last_sent_date is distinct from target_day
 and ((s.monthly_statement and extract(day from target_day)=1) or (s.filing_reminders and extract(year from target_day)=s.tax_year and extract(month from target_day)=9 and extract(day from target_day) in(23,29)))
 and (s.attempt_date is distinct from target_day or (s.attempt_count<3 and s.next_attempt_at<=now()))
 order by s.created_at,s.id for update skip locked limit greatest(1,least(coalesce(batch_size,20),50))
 ) update public.push_subscriptions s set attempt_date=target_day,attempt_count=case when s.attempt_date=target_day then s.attempt_count+1 else 1 end,next_attempt_at=now()+interval '10 minutes' from candidates c where s.id=c.id returning s.*;
end $$;
revoke all on function public.hisaab_claim_reminders(date,integer) from public,anon,authenticated;
grant execute on function public.hisaab_claim_reminders(date,integer) to service_role;
-- Small recurring batches prevent undelivered rows being stranded behind a fixed daily limit.
select cron.schedule('hisaab-reminder-check-in','*/10 4-16 * * *',$cron$
 select net.http_post(url:='https://smdyzfqhborabxqslkye.supabase.co/functions/v1/send-reminders',headers:=jsonb_build_object('Content-Type','application/json','X-Hisaab-Dispatch',(select dispatch_token from hisaab_private.push_config where singleton=true)),body:='{}'::jsonb);
$cron$);
