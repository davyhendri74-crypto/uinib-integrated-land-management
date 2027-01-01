# Production catalog fingerprint — read-only reference

Project: mhzprrrqyxrqkluiwhyw
Captured: 2027-01-01
Method: PostgreSQL catalog metadata aggregation and MD5 fingerprints. Read-only query; no production writes.

## Fingerprints

| Catalog group | Items | Fingerprint |
|---|---:|---|
| columns | 110 | d2d5880aed37a2d49038cd180c1c6bc6 |
| constraints | 53 | cf6e265a4097e3794286b0c0c5e201f7 |
| extensions | 6 | ba580ffe02e8dbf8ac2a9d5ee62e4847 |
| functions | 11 | 9cc3350b88af840e900f5dd42f63f3d5 |
| indexes | 31 | e3a90cf6a3cc2cfbbda9f7933058aaa5 |
| policies | 36 | 448a71118ed82397c23d9d22e4244e22 |
| tables | 12 | 19b1a589a8931b9ea0d392aa7c27bd4b |
| triggers | 18 | cc7acd5437e64059c6ee0b529843927f |
| types | 24 | b2911ac7e3190bf6d5fc7a7b8161ea51 |

## Interpretation and limitations

These values are reference fingerprints for comparing a future isolated local candidate baseline. They are not a cryptographic export of complete DDL and do not prove semantic equivalence on their own. MD5 is used only as a compact drift indicator, not as a security control. Comparison must use the same query, PostgreSQL major version, schema filters, object ownership normalization, and platform version.

The inventory covers application schemas public/app_private for tables, columns, constraints, indexes, functions, triggers, and types, and public/storage for policies. It does not include all grants/default ACLs, sequences, views/materialized views outside the selected relkind set, extension-owned objects, Auth schema, or full Storage bucket configuration. Those require separate comparisons.

## Next verification gate

1. Create an isolated local Supabase candidate from authoritative migrations or a clearly labeled reconstructed baseline.
2. Run the same fingerprint query locally.
3. Compare item counts and fingerprints by category.
4. Investigate every mismatch; do not normalize away RLS, policy, function security, or trigger differences.
5. Only after catalog parity is understood, execute synthetic Storage lifecycle and cross-role tests.

No production schema, policies, privileges, data, Auth users, or Storage objects were changed by this inventory.
