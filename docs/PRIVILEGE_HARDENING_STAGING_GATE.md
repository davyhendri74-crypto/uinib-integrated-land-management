# UINIB-ILMS Privilege Hardening — Staging Gate

## Purpose
Prepare a least-privilege correction for future objects created by `supabase_admin` in the exposed `public` schema. This is a proposal, not production authorization.

## Evidence and scope
The production audit found broad default ACL entries for `anon` and `authenticated` on tables, sequences, and functions in `public`. PostgreSQL default privileges are owner- and schema-specific. This proposal targets only future objects created by `supabase_admin`; it does not change existing object grants or other owners' defaults.

## Migration
See `database/migrations/20261230_privilege_defaults_hardening.sql`.

## Important technical qualification
- Revoking defaults is not equivalent to revoking existing grants.
- Supabase Data API access may require explicit grants on tables, alongside RLS. Reintroduce only necessary privileges object-by-object after policy review.
- Existing public functions must be audited individually for EXECUTE, especially SECURITY DEFINER functions. This migration does not change their ACLs.
- `PUBLIC` EXECUTE revocation in the default ACL affects future functions only; inspect and revoke existing function ACLs individually where required.
- This migration does not touch Storage policies, existing RLS policies, user roles, application data, or production.

## Staging test plan
1. Apply only to a disposable Supabase staging branch/project after confirming the effective object owner.
2. Query `pg_default_acl` and verify grants to `anon`/`authenticated` are absent for the targeted owner/schema.
3. Create disposable test table, sequence, and function as `supabase_admin`; inspect ACLs with `aclexplode`.
4. Verify anon/authenticated cannot access newly created objects by default.
5. Explicitly grant minimal SELECT/INSERT/UPDATE/DELETE as required to a test table, enable RLS, and test positive/negative row access using real test accounts.
6. Verify required RPCs still execute only for intended roles; specifically test anonymous denial and authenticated role checks.
7. Run Supabase security advisors and application smoke tests.
8. Record results and rollback if any required workflow regresses.

## Release gates
- No production migration before written authorization.
- No real BMN data in staging test fixtures.
- No role assignment to real users as part of this test.
- Do not merge or apply this migration to production as part of QA preparation.
- Production rollout requires backup/restore readiness, approved maintenance window, reviewed object-by-object grants, and post-deployment verification.

## Existing-object follow-up
Prepare a separate inventory of current grants on tables, sequences, and functions. Avoid blanket revokes against existing objects until the frontend, RPC, Storage and integration dependencies are mapped.
