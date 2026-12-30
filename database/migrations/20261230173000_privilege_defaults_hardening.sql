-- UINIB-ILMS privilege hardening proposal
-- STATUS: PROPOSAL ONLY. DO NOT APPLY TO PRODUCTION WITHOUT FORMAL AUTHORIZATION.
-- Target: reduce ambient default privileges for API roles on objects created by
-- supabase_admin in public. This migration does NOT revoke privileges from
-- existing objects; those require object-by-object review.
--
-- IMPORTANT:
-- 1) Run first on an isolated Supabase staging branch.
-- 2) Confirm the effective object owner (typically supabase_admin) and inspect
--    pg_default_acl before applying. If owner differs, this does not cover it.
-- 3) Explicitly GRANT only the minimum access required by the Data API after
--    reviewing each new object and its RLS policy.
-- 4) Never grant anon/authenticated TRUNCATE, REFERENCES, or TRIGGER on app tables.
-- 5) Keep service_role operational; it is intentionally not modified here.
--
-- PostgreSQL ALTER DEFAULT PRIVILEGES are owner-specific. These statements
-- affect future objects created by supabase_admin in schema public only.

begin;

alter default privileges for role supabase_admin in schema public
  revoke all privileges on tables from anon, authenticated;

alter default privileges for role supabase_admin in schema public
  revoke all privileges on sequences from anon, authenticated;

alter default privileges for role supabase_admin in schema public
  revoke execute on functions from public, anon, authenticated;

commit;

-- Verification (run after applying in staging):
-- The ACL arrays for new objects should no longer show ambient grants to
-- anon/authenticated. Existing functions/tables retain their current ACLs.
--
-- select defaclobjtype, defaclacl
-- from pg_default_acl d
-- join pg_namespace n on n.oid=d.defaclnamespace
-- where n.nspname='public'
--   and d.defaclrole='supabase_admin'::regrole
-- order by defaclobjtype;
--
-- Rollback (only if staging regression proves necessary):
-- begin;
-- alter default privileges for role supabase_admin in schema public
--   grant select, insert, update, delete, truncate, references, trigger
--   on tables to anon, authenticated;
-- alter default privileges for role supabase_admin in schema public
--   grant usage, select, update on sequences to anon, authenticated;
-- alter default privileges for role supabase_admin in schema public
--   grant execute on functions to public, anon, authenticated;
-- commit;
