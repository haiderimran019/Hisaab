-- Explicit reviewed rollback only; not an automatic migration.
-- Export any published reference rows first. Customer ciphertext is untouched.
drop table if exists public.obligation_rule_references;
