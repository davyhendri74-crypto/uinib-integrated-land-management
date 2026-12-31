# Synthetic Storage lifecycle test harness

## Safety boundary
- Runs only against a local Supabase endpoint: localhost, 127.0.0.1, ::1, or host.docker.internal.
- Refuses hosted Supabase URLs, including the UINIB production project.
- Uses one synthetic local user and one synthetic local parcel fixture.
- Does not use service_role credentials.
- Creates one uniquely named synthetic object and one metadata row, then attempts cleanup of only those two records.
- No production data, bucket, policy, or migration is changed.

## Prerequisites
1. Start a disposable local Supabase stack with the repository's intended schema and Storage policies loaded.
2. Create a synthetic local Auth user and a synthetic parcel row. Assign only the test role needed for the intended scenario.
3. Ensure the local Storage bucket `land-legal-documents` exists and is private.
4. Install `@supabase/supabase-js` in the local harness environment.

## Run
Set these environment variables:
- `SUPABASE_URL` (must be local)
- `SUPABASE_ANON_KEY` (local publishable/anon key only)
- `QA_USER_EMAIL`
- `QA_USER_PASSWORD`
- `QA_PARCEL_ID` (UUID of the synthetic parcel)

Run:
```bash
node scripts/storage-lifecycle-harness.mjs
```

## Covered checks
1. Login with a synthetic user.
2. Upload a uniquely named synthetic text object.
3. Confirm object visibility.
4. Insert `legal_documents` metadata with path, parcel ID, and SHA-256.
5. Generate a 60-second signed URL and download the object.
6. Compare downloaded bytes with the original synthetic payload.
7. Read back metadata and checksum.
8. Delete only the metadata row and synthetic object created by this run.

## Important limitations
- The harness does not create a parcel or a user. Those fixtures must be created in the disposable local database.
- It does not test unauthorized cross-role denial yet. That requires separate synthetic accounts for each role and a second test runner/session.
- It cannot prove production policy behavior. Passing locally is necessary but not sufficient.
- If cleanup fails, the printed run ID and object path identify the synthetic residue for manual cleanup in the local environment only.
- Do not weaken production RLS or Storage policies to make this harness pass.
- Schema-specific required columns or constraints may require adapting the fixture insert after local schema bootstrap.
