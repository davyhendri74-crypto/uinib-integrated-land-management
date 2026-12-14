[ARCHITECTURE.md](https://github.com/user-attachments/files/36304574/ARCHITECTURE.md)

# UINIB-ILMS target architecture

## Platform layers
1. Public portal: approved, non-sensitive and aggregated information only.
2. Authenticated workspace: role-scoped registry, approvals and workflows.
3. Spatial platform: PostgreSQL/PostGIS system of record; QGIS for preparation and QA; controlled vector-tile delivery.
4. Evidence vault: private object storage, versioning, checksums, malware scanning, retention and access logs.
5. Intelligence services: private OCR/extraction pipeline; human review before extracted data becomes authoritative.
6. Observability: server audit events, monitoring, verified backups, restore drills and security alerts.

## Roles
Public viewer; leadership; asset manager; legal reviewer; GIS editor; auditor (read-only); system administrator. Administrative access must not imply authority to certify legal ownership.

## Security baseline
Default-deny and least privilege; RLS on every exposed table; test policies per role; private document buckets; short-lived signed URLs; never expose service-role/secret keys in browser code; append-only server audit; MFA and periodic access reviews; encrypted backups and tested restores; data classification and incident response. Public views must be separated from internal schemas and designed to respect row-level security.

## Deployment sequence
Confirm asset register and authoritative source hierarchy; provision PostGIS and private storage; review migrations and RLS in staging; import with provenance and reconciliation reports; validate CRS/topology/area against survey evidence; conduct UAT, security review, restore drill and performance/accessibility tests; publish only approved public views.


## 2.2 data governance additions
1. CSV ingestion must be staged, validated, previewed, and explicitly approved before mutation.
2. Local backup/restore is a convenience for prototype continuity only; institutional backups must be encrypted, automated, access-controlled, and tested through recovery drills.
3. Every production parcel record should include source-document references, source date, capture method, responsible unit, verification status, verifier, and verification timestamp.
4. Geometries must retain CRS/SRID, survey method, survey date, positional accuracy, and source provenance. Web basemaps and hand-digitized shapes are not cadastral evidence.
5. Production import jobs should be idempotent, transaction-wrapped, logged server-side, and report rejected rows with machine-readable reasons.


## 2.3 assurance and provenance controls
- Define a canonical parcel identifier policy and prohibit silent ID reuse.
- Store source references as structured records with document type, issuing authority, issue date, validity interval, storage object ID, checksum, and access classification.
- Store spatial provenance separately: geometry version, SRID, capture method, survey provider, survey date, positional accuracy, and reviewer.
- Treat completeness scores as operational quality signals, never as legal-validity scores.
- Add server-side validation, immutable audit events, and approval workflow before any official/public publication.
