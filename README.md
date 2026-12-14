# UINIB-ILMS 2.2 — Preview Package

Includes responsive browser prototype, proposed PostGIS schema, and architecture/security guidance.

## Run and publish
Open `index.html` in a modern browser with internet access. For GitHub Pages, upload the contents of this folder to the repository root and publish `main` / root.

## Important limitations
This is a client-side preview. Records, geometries, metadata and activity history are stored in this browser's localStorage only. No institutional authentication, central database, private document vault, server audit, sync, or production backup is connected. Do not put confidential documents, credentials or sensitive notes in this public preview. Basemap is not cadastral evidence; boundaries and legal status must be checked against authoritative records and licensed surveys.

## CSV import
Required columns: `id,name,location`. Optional: `acquisition,area,status,documentref,source,notes`. Matching IDs are updated; new IDs are inserted. Use GeoJSON for geometries.


## UINIB-ILMS 2.2 — Data Governance & Resilience
- Full local JSON backup and controlled restore with structural checks.
- CSV import is staged and summarized before confirmation; malformed rows and duplicate IDs in the import file are skipped.
- Existing records are updated by matching ID; existing geometries are preserved during CSV updates.
- Restore replaces local browser data only. It is not an institutional backup or synchronization service.
- All land facts must be sourced from official UINIB records, land certificates/deeds, and authorized survey evidence.


## UINIB-ILMS 2.3 — Institutional Intelligence & Assurance
- Added Data Assurance & Provenance panel for completeness indicators and missing metadata findings.
- The panel checks basic record completeness only; it does not validate legal ownership, title validity, cadastral boundaries, or survey accuracy.
- Provenance roadmap explicitly identifies source date, responsible unit, verifier identity/timestamp, survey method, CRS, and positional accuracy as production requirements.
- Existing browser-local persistence and prototype security limitations remain unchanged.
