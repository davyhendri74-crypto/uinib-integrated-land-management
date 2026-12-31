# Storage cross-role negative test plan

Status: test specification only. No accounts, roles, policies, or production records are created or modified.

## Objective
Prove that private legal-document objects cannot be accessed by anonymous users, unrelated roles, or users outside the authorized campus/parcel scope. Tests must run only against a disposable local Supabase instance with synthetic fixtures.

## Fixture design
Create synthetic-only fixtures in the local database:
- Campus A and Campus B.
- Parcel A assigned to Campus A.
- Parcel B assigned to Campus B.
- One legal document object for each parcel, with object path beginning with the matching parcel UUID.
- Separate local Auth users: qa_super_admin, qa_asset_manager_a, qa_legal_verifier_a, qa_auditor_a, qa_gis_editor_a, qa_executive_viewer_a, and qa_asset_manager_b.
- Do not reuse production identities or production role assignments.

The test accounts must be provisioned locally through the intended schema/role mechanism. Do not bypass the application's role model by fabricating JWT claims in tests.

## Expected access matrix

| Actor | Parcel A object read | Parcel A upload | Parcel A update | Parcel A delete |
|---|---:|---:|---:|---:|
| Anonymous | Deny | Deny | Deny | Deny |
| Super admin | Allow | Allow | Allow | Allow |
| Asset manager A | Allow | Allow | Deny | Deny |
| Legal verifier A | Allow | Allow | Allow | Deny |
| Auditor A | Allow | Deny | Deny | Deny |
| GIS editor A | Deny | Deny | Deny | Deny |
| Executive viewer A | Deny | Deny | Deny | Deny |
| Asset manager B (different campus) | Deny | Deny | Deny | Deny |

This is a proposed expected matrix based on the intended policy model and must be reconciled against the actual deployed policy definitions before being treated as authoritative. If current policy differs, report the discrepancy; do not weaken policy just to match this matrix.

## Negative test cases
1. Anonymous user attempts list, download, and signed URL creation for Parcel A object: all must be denied.
2. GIS editor and executive viewer attempt to read Parcel A object: denied.
3. Asset manager B attempts to read or upload under Parcel A prefix: denied.
4. Asset manager A changes the object path to Parcel B prefix: denied.
5. User attempts to insert metadata whose parcel_id is Parcel A but whose storage_path begins with Parcel B UUID: denied.
6. User attempts to insert metadata for a nonexistent parcel: denied by FK and/or policy.
7. User attempts to delete another user's object or metadata: denied unless explicitly authorized by policy.
8. Expired signed URL is rejected after its expiry window.
9. Signed URL copied from an authorized session is treated as a bearer URL until expiry; never log or persist it. Confirm expiry and avoid assuming role revocation instantly invalidates an already issued URL.

## Execution and evidence
For every test capture:
- test ID, synthetic actor, operation, object path (no signed URL), expected result, actual HTTP/API result, timestamp, and pass/fail.
- Never store password, JWT, anon key, service-role key, or signed URL in logs/artifacts.
- Compute SHA-256 only for synthetic payloads.
- Run cleanup in finally and verify no synthetic objects or metadata remain.

## Stop conditions
Stop immediately if:
- endpoint is not localhost;
- bucket is not the local disposable bucket;
- fixture UUIDs do not belong to the test run;
- any query resolves to production project identifiers;
- cleanup cannot establish ownership of the object being removed.

## Acceptance
The negative suite passes only when every denied operation is rejected by server-side Storage/RLS policy, not merely hidden or disabled in the frontend. The positive suite and negative suite must both pass. A local pass is not production certification.
