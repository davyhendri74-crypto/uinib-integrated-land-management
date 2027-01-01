# Reconstructed database baseline inventory — evidence snapshot

Status: read-only catalog inventory, not an executable migration baseline.
Source project: mhzprrrqyxrqkluiwhyw
Captured: 2027-01-01
Production changes: none.

## Critical provenance note

The production migration history contains 19 entries from 20261216063848 through 20261228163252. The repository main tree at commit 582c0e93c6b633d0370062a317ce463e3ecde44a does not contain a `supabase/migrations/` directory; `database/schema.sql` is an architecture/schema overview and is not a complete executable migration history. This document records observed catalog state only. It must not be represented as the original SQL source of those migrations.

## Observed public tables

The catalog inventory returned these public tables, all with RLS enabled and FORCE RLS disabled:
- bkd_answer_keys
- bkd_cases
- bkd_documents
- bkd_reviews
- campus_boundary_drafts
- campuses
- land_audit_logs
- land_parcels
- land_verifications
- legal_documents
- parcel_geometries
- user_roles

Storage schema includes the Supabase-managed tables such as buckets and objects. These are platform-managed and must not be reconstructed by copying their internal DDL into an application migration.

## Observed land audit triggers

- campuses: audit_campuses -> app_private.capture_land_audit()
- land_parcels: audit_land_parcels -> app_private.capture_land_audit()
- land_parcels: prevent_land_parcel_hard_delete -> app_private.prevent_land_parcel_hard_delete()
- land_verifications: audit_land_verifications -> app_private.capture_land_audit()
- legal_documents: audit_legal_documents -> app_private.capture_land_audit()
- parcel_geometries: audit_parcel_geometries -> app_private.capture_land_audit()
- user_roles: audit_user_roles -> app_private.capture_land_audit()

No matching audit trigger was observed on campus_boundary_drafts in this trigger inventory. Treat as a coverage question for review, not proof of a defect: audit coverage may be implemented elsewhere.

## Important function observations

The catalog exposes functions including:
- app_private.has_land_role(...)
- app_private.capture_land_audit()
- app_private.prevent_land_parcel_hard_delete()
- public.rls_auto_enable()
- public.save_campus_boundary_draft(...)
- public.validate_campus_boundary_draft(...)
- land inventory staging, validation, review, listing, and commit RPCs.

The helper `app_private.has_land_role` and audit capture are SECURITY DEFINER functions. Reconstructed QA must preserve owners, fixed search_path, EXECUTE grants, and policy dependencies. Do not recreate function definitions from partial output or change their security mode.

## Storage observations

The application buckets are private:
- land-legal-documents
- bkd-assessor-documents

The legal document policy depends on app_private.has_land_role and the parcel UUID encoded in the first path segment. The frontend generates short-lived signed URLs through Storage API. The project Edge Function deployment inventory returned an empty list at the time inspected.

## Required evidence before a local baseline can be called reproducible

1. Obtain authoritative SQL migration source files for all 19 recorded versions, or reconstruct full DDL and policy definitions from catalog metadata and label them explicitly as reconstructed.
2. Capture complete constraints, indexes, sequences, enum/domain types, extensions, grants/default ACLs, functions, triggers, RLS policies, and Storage bucket configuration.
3. Separate Supabase platform-managed schema objects from application-owned objects.
4. Build disposable local Supabase from the candidate baseline.
5. Compare local catalog fingerprints against a fresh read-only production fingerprint.
6. Run synthetic Storage positive and negative role tests locally.

## Safety constraints

- Do not run migrations or DDL against production.
- Do not export or copy real BMN/land records, Auth users, secrets, or Storage objects.
- Do not recreate production user IDs or JWT secrets in local fixtures.
- Do not include service-role keys, JWTs, passwords, signed URLs, or private document paths in repository artifacts.
- Do not call this snapshot a verified backup or original migration history.
- Keep PR #14 draft; no merge or production deployment is implied.
