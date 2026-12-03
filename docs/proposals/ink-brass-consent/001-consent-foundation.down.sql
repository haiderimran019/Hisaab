-- REVIEW ONLY. Back up new data before rollback. This removes schema, not a data restore.
-- Existing company, financial, vault, auth-user and membership objects are not dropped.
begin;
drop function if exists public.hisaab_set_ai_preference(boolean);
drop function if exists hisaab_private.set_ai_preference(boolean);
drop function if exists public.hisaab_complete_onboarding(uuid,text,text,text,text,jsonb,boolean,boolean,boolean);
drop function if exists public.hisaab_prune_activity();
drop function if exists public.hisaab_consent_metrics();
drop function if exists hisaab_private.consent_metrics();
drop function if exists public.hisaab_touch_service();
drop function if exists hisaab_private.touch_service();
drop function if exists public.hisaab_track_activity(text,boolean);
drop function if exists hisaab_private.track_activity(text,boolean);
drop function if exists public.hisaab_record_consent(text,text,boolean);
drop function if exists hisaab_private.record_consent(text,text,boolean);
drop function if exists public.hisaab_consent_state();
drop function if exists hisaab_private.consent_state();
drop function if exists hisaab_private.has_current_consent(uuid,text);
drop trigger if exists published_legal_immutable on public.legal_documents;
drop function if exists hisaab_private.lock_published_legal();
drop table if exists public.product_activity;
drop table if exists public.consents;
drop table if exists public.legal_documents;
drop table if exists public.profiles;
drop table if exists hisaab_private.consent_admins;
commit;
