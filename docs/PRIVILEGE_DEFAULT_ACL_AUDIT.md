# Privilege and default ACL audit — read-only findings

Project: mhzprrrqyxrqkluiwhyw
Captured: 2027-01-01
Method: PostgreSQL catalog inspection and has_*_privilege checks. No writes.

## 1. Critical interpretation

Current application tables are owned by postgres. The catalog also contains default ACL entries for objects created by supabase_admin in public. These are distinct facts and must not be conflated.

The supabase_admin default ACL entries observed:
- Tables (object type r): anon, authenticated, and service_role receive arwdDxtm by default.
- Sequences (object type S): anon, authenticated, and service_role receive rwU by default.
- Functions (object type f): anon, authenticated, and service_role receive EXECUTE by default.

These entries affect future objects created by supabase_admin in public, not automatically all existing objects, and not objects created by a different owner. Existing object ACLs require separate review. Do not assume the proposed migration's owner targeting is effective until the actual migration execution role is verified.

## 2. Existing object privilege observations

For public tables owned by postgres, anon generally lacks SELECT/INSERT/UPDATE/DELETE, but has TRUNCATE, REFERENCES, and TRIGGER on many tables. Authenticated generally has CRUD and also TRUNCATE/REFERENCES/TRIGGER on many tables. RLS does not protect against TRUNCATE or REFERENCES; TRIGGER is a privileged table-level capability and should not be available to ordinary application users.

Notable exceptions:
- land_audit_logs: authenticated has SELECT and INSERT only; no UPDATE/DELETE/TRUNCATE reported.
- campus_boundary_drafts: anon does not have the broad non-DML ACL observed on most other public tables, but authenticated has CRUD and non-DML privileges.
- bkd_answer_keys and bkd_cases: authenticated SELECT only at ACL level, with RLS expected to further restrict rows.
- bkd_documents and bkd_reviews: authenticated CRUD at ACL level, with RLS expected to restrict rows.

The service_role effective table privilege output was unexpectedly false for CRUD on the listed postgres-owned tables. This should be independently validated against actual API access paths and role inheritance before drawing conclusions. Do not change grants based solely on this catalog snapshot.

## 3. Function execution

Observed SECURITY DEFINER functions:
- app_private.capture_land_audit(): postgres owner; no anon/authenticated/service_role EXECUTE.
- app_private.has_land_role(text[], uuid): postgres owner; authenticated EXECUTE only; search_path fixed to pg_catalog, public.
- public.rls_auto_enable(): postgres owner; no anon/authenticated/service_role EXECUTE.

Potential issue:
- app_private.prevent_land_parcel_hard_delete() is SECURITY INVOKER (not SECURITY DEFINER) and has default PUBLIC EXECUTE. It is a trigger function; direct invocation by ordinary clients should not be a supported API. Review EXECUTE exposure and dependencies, but do not revoke until confirming trigger execution behavior and ownership.

Other public RPCs have explicit authenticated EXECUTE grants and fixed search_path configurations shown in catalog. Their internal role checks still require source-level review and runtime testing.

## 4. Schema privileges

- app_private: authenticated has USAGE; anon does not.
- public: anon, authenticated, and service_role have USAGE.
- storage: anon, authenticated, and service_role have USAGE; access to objects remains governed by Storage policies and object privileges.

## 5. Role attributes

- anon/authenticated: no superuser, no BYPASSRLS, no CREATE ROLE/DB, no login.
- service_role: BYPASSRLS=true; expected for Supabase service role, but its key must never be exposed to browser code.
- postgres and supabase_admin have elevated administrative attributes; keep credentials restricted.

## 6. Buckets

Both buckets are private:
- land-legal-documents: 20 MiB; PDF/JPEG/PNG.
- bkd-assessor-documents: 25 MiB; PDF/DOCX/DOC.

## 7. Remediation priorities

Critical:
1. Review and, after owner/creator validation, narrow supabase_admin default ACL for future public tables, sequences, and functions.
2. Remove unnecessary TRUNCATE/TRIGGER/REFERENCES privileges from anon/authenticated on existing application tables, after dependency and migration workflow review.
3. Confirm no service-role key is embedded in frontend, repository, or client bundle.

High:
4. Review PUBLIC EXECUTE on trigger-only function prevent_land_parcel_hard_delete.
5. Validate all SECURITY DEFINER owner, search_path, and EXECUTE grants.
6. Test RLS and Storage policies with real isolated local synthetic roles.

Medium:
7. Explain service_role effective privilege results and verify inheritance/ownership semantics.
8. Document intended CRUD ACL versus RLS role matrix per table.

## 8. Safety and limits

This report is a read-only snapshot, not a remediation execution. It does not revoke privileges, alter default ACLs, change policies, or create roles. A privilege change must be separately reviewed and approved. The proposed default-ACL migration should be reconciled against the actual object creator/owner before any staging or production application.
