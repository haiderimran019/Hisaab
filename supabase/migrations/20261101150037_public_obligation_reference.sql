-- Published law/reference metadata only.
-- Customer obligations, registration details and record provinces stay encrypted.
create table if not exists public.obligation_rule_references (
 id uuid primary key default gen_random_uuid(),
 rule_version text not null check (length(rule_version) between 1 and 100),
 jurisdiction text not null check (jurisdiction in ('FED','PB','SD','KP','BL','ICT','AJK-GB')),
 authority text not null check (length(authority) between 1 and 160),
 obligation_kind text not null check (length(obligation_kind) between 1 and 160),
 period text not null check (length(period) between 1 and 80),
 due_date date not null,
 source_url text not null check (source_url ~ '^https://'),
 verified boolean not null default false,
 checked_on date,
 checked_by text,
 check (not verified or (checked_on is not null and nullif(btrim(checked_by),'') is not null)),
 unique(rule_version,jurisdiction,obligation_kind,period)
);
alter table public.obligation_rule_references enable row level security;
revoke all on public.obligation_rule_references from anon, authenticated;
grant select on public.obligation_rule_references to anon, authenticated;
grant all on public.obligation_rule_references to service_role;
create policy "Published reviewed obligation reference"
 on public.obligation_rule_references for select to anon, authenticated using (verified);
create index obligation_rule_reference_version on public.obligation_rule_references(rule_version);
comment on table public.obligation_rule_references is
 'Public reviewed reference data only. Never customer/company/user/record/registration rows. Clients download a whole version; no customer-province lookup.';
-- No seed rows: no practitioner-reviewed provincial deadlines have been supplied.
