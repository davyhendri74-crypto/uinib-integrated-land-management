# KIB A Two-Account UAT — Synthetic Data Only

## Safety boundary
This test uses only synthetic rows. Do not use real KIB A, certificates, private parcel locations, or personal data. Do not call the final import RPC until WR II authorizes the pilot and the test accounts are approved.

## Current database finding
At the time of inspection, `public.user_roles` returned zero rows. Therefore role-based two-account UAT cannot yet be executed. Do not grant roles to personal or production users without institutional authorization.

## Required account setup
An authorized Supabase administrator must create or designate two distinct authenticated users:
- Uploader: assigned `super_admin` for the bounded test only.
- Reviewer: assigned `asset_manager` or `legal_verifier`.
The account IDs and approval must be recorded in the institution's access register. Do not share passwords or tokens in GitHub.

## Synthetic CSV row
Use the header-only template in `templates/KIB_A_STAGING_TEMPLATE.csv` and add a clearly synthetic row:
- nup: DEMO-UAT-0001
- kode_barang: DEMO-KIB-A-0001
- nama_barang: DEMO TANAH UAT — BUKAN ASET UINIB
- lokasi: LOKASI SIMULASI
- luas_m2: 1250
- cara_perolehan: other
- referensi_dokumen: DEMO-REF-ONLY
- sumber_data: SYNTHETIC-UAT
- tanggal_sumber: 2026-12-28
- penanggung_jawab: TEST-OWNER

Create a second row with the same NUP or asset code to confirm duplicate rejection. Do not import this duplicate batch into the production register.

## UAT sequence
1. Sign in as uploader. Upload the synthetic CSV and submit the batch.
2. Run server validation. Confirm duplicate candidate is rejected and validation counts match.
3. Sign out. Sign in as the distinct reviewer. Read the batch and submit needs_revision or rejected; verify uploader cannot review their own batch.
4. Create a separate clean synthetic batch only if a safe isolated test schema/register exists. Reviewer approves it.
5. Sign in as a different authorized importer. Confirm commit is denied if importer is the reviewer, and denied if reviewer is uploader.
6. Only test commit in an isolated test project/schema with rollback/cleanup plan approved by database administrator. Never commit synthetic rows to the live institutional register.

## Evidence to record
Batch ID, synthetic file checksum, uploader role/account, validation JSON, reviewer ID/decision/time, importer ID, expected vs actual authorization results, audit-log entry, and cleanup confirmation. Mask personal account identifiers in any shared report.

## Exit criteria
- Uploader cannot insert a review decision.
- Reviewer cannot stage or commit.
- Reviewer cannot approve their own upload.
- Importer cannot be reviewer.
- Anonymous user cannot read any staging data.
- Audit records are created and cannot be modified/deleted by ordinary authenticated users.
- No synthetic rows remain in the production register.
