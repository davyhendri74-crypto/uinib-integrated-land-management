# UINIB-ILMS — Implementation Roadmap & Acceptance Criteria

Purpose: controlled preparation for leadership demonstration and a governed institutional pilot. Scope: all UINIB land assets across campuses and other locations, including donated land, subject to institutional authority and source records. Data rule: no official asset values, parcel counts, areas, certificates, or legal statuses are inferred. Demonstration figures remain visibly synthetic.

## 1. Institutional visual identity
- Use the official UIN Imam Bonjol Padang logo consistently in sidebar, login, report headers, print views, and exported documents.
- Preserve aspect ratio and accessible alt text.
- Acceptance: logo loads in all target surfaces and print layout; no stale placeholder remains.

## 2. GIS & Digital Twin
- Verify touch digitizing on supported Android browsers: add at least three vertices, undo, cancel, close polygon, and restore map pan.
- Save digitized campus boundaries only to campus_boundary_drafts; require authenticated super_admin or gis_editor, metadata, and server-side validation.
- Validate geometry validity, area/perimeter in UTM 47S / EPSG:32747, and overlap against existing drafts.
- Do not report gaps unless an authoritative reference polygon exists.
- Keep draft geometry separate from official parcel geometry. Promotion requires documented review and authorized approval.
- Acceptance: device test evidence, successful Supabase save/read-back, PostGIS validation, and role-denial evidence.

## 3. BMN / KIB A staging
- Use the KIB A export/template approved by the BMN unit; preserve original identifiers and provenance.
- Stage raw rows separately from land_parcels; never write directly into the official register during upload.
- Validate required fields, duplicate NUP/asset codes, duplicate parcel identifiers, numeric area, dates, location, document references, and row-level errors.
- Produce preview and reconciliation report: accepted, rejected, duplicate, incomplete, and update candidates.
- Require explicit authorized approval before applying staged rows to the institutional register.
- Acceptance: idempotent import, transaction rollback, row-level errors, audit trail, reconciliation sign-off.

## 4. Security & governance
- Test least-privilege RLS separately for super_admin, gis_editor, and auditor; include anonymous/public negative tests.
- super_admin: administrative operations according to mandate; no implied legal authority.
- gis_editor: edit spatial drafts only; cannot certify title or change legal status.
- auditor: read-only access to permitted records and audit evidence.
- Verify private Storage buckets, short-lived signed URLs, no service-role key in browser, and server-side audit logs.
- Acceptance: positive/negative test matrix from authenticated test accounts; frontend button hiding is not proof of security.

## 5. Executive Dashboard for WR II
- Leadership view uses only approved aggregates and map layers.
- Display inventory coverage, legal-document completeness, spatial verification queue, reconciliation progress, and risk follow-up separately.
- Distinguish verified institutional records, pending review, synthetic demo values, and unavailable data.
- Every KPI needs a named source, as-of date, definition, owner, and classification.

## 6. Leadership demonstration
- Demo flow: overview; spatial workspace with synthetic draft; KIB A staging example; role/security model; executive decision support; 30-day roadmap.
- Decision request: principle approval, appoint BMN coordinator and legal liaison, establish cross-unit team, approve data classification/access, authorize bounded pilot.

## Indicative 30-day plan
| Days | Activities | Gate / output |
|---|---|---|
| 1–5 | Mandate, team, classification, source hierarchy, visual QA | Written mandate and role owners |
| 6–10 | Mobile GIS UAT, draft persistence, PostGIS validation | Device test and GIS QA report |
| 11–15 | KIB A staging, duplicate screening, reconciliation | Staging report; no production apply without approval |
| 16–20 | RLS positive/negative tests, Storage and audit review | Security test evidence |
| 21–25 | Executive indicators, approved map layers, KPI definitions | Leadership dashboard review |
| 26–30 | End-to-end UAT, restore/security checks, demo rehearsal | Pilot recommendation and decision log |

## Dependencies and blockers
- Authorized Supabase project access for database inspection and migration execution.
- Institutional appointment of BMN/legal/GIS role owners and authorized test accounts.
- Official KIB A export and document index through approved channels after authorization.
- Authoritative survey/cadastral geometry before legal or boundary assertions.
- Android device/browser test by authorized field tester; source review alone is not device UAT.

## Status vocabulary
- Implemented in code: source change committed.
- Database applied: migration/RPC confirmed in target project.
- Verified: successful read-back or test evidence exists.
- Deployed: target deployment reports successful build/publication.
- UAT passed: end-to-end user/device workflow tested.
Never treat these statuses as interchangeable.
