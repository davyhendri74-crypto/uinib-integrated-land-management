UINIB-ILMS 2.9 — Evidence Graph & Spatial Risk Intelligence
Standalone/local-first release. No Supabase or GitHub integration.
New capabilities
Evidence Graph connecting parcel register entries with document metadata by parcel ID.
Parcel traceability view: geometry type, source reference, status, linked document metadata, detected completeness issues, and matching local activity entries.
Duplicate parcel ID and duplicate document reference screening.
Orphan-document detection and per-parcel metadata completeness checks.
Local human-review marker with timestamp; explicitly not a legal approval.
JSON and CSV exports of the evidence graph.
Carries forward v2.8 polygon topology engine.
Use
Open `index.html`, navigate to Topology & Evidence, run Build Evidence Graph, select a parcel, inspect its trace, and record human review if appropriate.
Data migration and storage
The local namespace is now `uinib_ilms_29_local`; on first load it migrates from `uinib_ilms_28_local`. Export a backup before upgrading. Records remain in browser localStorage.
Limits
Links are based on matching parcel IDs and document metadata only.
The application does not authenticate documents, inspect legal content, validate ownership, or make legal determinations.
Activity matching is a simple text match on the audit object field.
Local review markers are editable browser data, not tamper-proof audit records.
No multi-user access control, central backup, server-side audit, or multi-device synchronization.
Keep sensitive document files in approved private institutional storage; store only non-sensitive archive references here.
Spatial results remain screening findings requiring independent validation.
