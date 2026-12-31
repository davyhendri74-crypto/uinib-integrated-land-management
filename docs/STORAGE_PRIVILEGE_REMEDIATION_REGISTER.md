# UINIB-ILMS Storage and privilege remediation register

Status: audit proposal only. No production changes authorized or performed.

## Scope and evidence boundary

This register consolidates the repository review and read-only Supabase inventory for project `mhzprrrqyxrqkluiwhyw`. The repository review found browser-side Storage upload, remove, and 60-second signed URL creation in `index.html`. The Supabase deployment inventory returned no deployed Edge Functions at the time checked. The private buckets observed were `land-legal-documents` and `bkd-assessor-documents`.

The read-only consistency query returned zero `legal_documents` rows and zero objects in `land-legal-documents`. Therefore, no mismatches were observed, but no populated lifecycle was validated. Empty tables are not evidence that the upload/download workflow works.

## Remediation classification

| ID | Finding / concern | Classification | Priority | Proposed action |
|---|---|---|---|---|
| ST-01 | Signed URL generated in browser after a client-side role check | Frontend + policy; Edge Function only if central server workflow is required | High | Keep client role checks for UX only. Confirm Storage SELECT policy is the actual authorization gate. Do not introduce service-role credentials into browser code. |
| ST-02 | Browser uploads directly to private bucket | Frontend + Storage policy | High | Retain direct upload only if INSERT policy strictly validates authenticated identity, role, parcel prefix, and allowed path. Validate file type/size server-side where feasible. |
| ST-03 | Metadata and Storage object must agree on parcel and path | Database policy/constraints + test | Critical | Enforce path convention and validate that path prefix matches `parcel_id`. Review trigger/RPC design before adding constraints. |
| ST-04 | Compensating Storage remove after metadata insert failure | Frontend + operational documentation | Medium | Check and surface remove errors; record cleanup failure with run ID/path; provide safe reconciliation process. |
| ST-05 | Signed URL lifetime is 60 seconds | Test/documentation | Medium | Retain short expiry unless requirements justify change. Never persist signed URLs in metadata, local storage, or logs. |
| ST-06 | No deployed Edge Functions observed | Architecture/documentation | Medium | Do not create an Edge Function solely to proxy signed URL generation. Consider one only for centralized authorization, atomic workflow orchestration, or reliable audit/cleanup. |
| ST-07 | SECURITY DEFINER role helper | Database privilege + test | High | Review owner, fixed search_path, EXECUTE grants, and every policy dependency. Do not remove or rewrite until dependency map is complete. |
| ST-08 | Audit capture function and trigger coverage | Database + test | High | Inventory triggers on sensitive tables and verify append-only audit behavior for insert/update/delete and relevant Storage events. |
| ST-09 | Cross-role access not yet demonstrated | Test + documentation | Critical | Use isolated synthetic accounts for each role and verify allowed/denied cases; do not assign production roles for testing. |
| ST-10 | Leaked Password Protection disabled in Auth advisor | Auth configuration | Medium | Evaluate and enable through a separately approved Auth configuration change; not part of this Storage test branch. |

## Test acceptance matrix

| Test | Expected result | Current status |
|---|---|---|
| Synthetic authenticated user login | Success | Not run against local Supabase |
| Upload synthetic object | Allowed for authorized test role | Not run |
| Insert matching metadata | Allowed; parcel/path/checksum match | Not run |
| Generate signed URL | Allowed for authorized user | Not run |
| Download and compare SHA-256 | Exact byte match | Not run |
| Unauthorized role requests signed URL | Denied by Storage policy | Not implemented in current harness |
| Cross-parcel path substitution | Denied | Not implemented in current harness |
| Metadata insert failure | Object cleanup succeeds or residue is reported | Harness contains compensating cleanup; not run |
| Delete metadata and object | Both removed; no residue | Not run |
| Audit event coverage | Required events visible to authorized auditor | Not run |

## Current harness CI result

GitHub Actions run `52971527083` completed successfully for commit `590f8d2087f1abb16f9ef08dd45e8238cceed5e`. It passed JavaScript syntax and static fail-closed endpoint guard checks only. It did not run Supabase, Storage, RLS, or role transactions.

## Release gates

1. Bootstrap an isolated local Supabase environment with the actual schema and Storage policies.
2. Run positive lifecycle tests using synthetic fixtures only.
3. Add separate synthetic accounts and negative cross-role / cross-parcel tests.
4. Verify cleanup and audit events.
5. Review and approve any frontend, policy, Auth, or Edge Function changes independently.
6. Keep all production migrations/deployments blocked until explicit institutional authorization.

## Non-goals

- No production data or BMN documents.
- No production role assignment.
- No production policy or ACL change.
- No Edge Function deployment.
- No paid Supabase staging branch.
- No PR merge authorization implied by this document.
