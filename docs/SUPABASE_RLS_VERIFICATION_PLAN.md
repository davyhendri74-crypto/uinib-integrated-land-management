# Supabase RLS Verification — Read-only SQL

Run this script in the SQL editor of the authorized UINIB-ILMS Supabase project. It only inspects metadata; it does not change rows, policies, or schema.

```sql
-- UINIB-ILMS role-policy test plan (read-only inspection; no changes).
select c.relname as table_name, c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relkind='r'
order by c.relname;

select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname in ('public','migration_private')
order by schemaname, tablename, policyname;

select n.nspname as schema_name, p.proname as function_name,
       pg_get_function_identity_arguments(p.oid) as arguments,
       p.prosecdef as security_definer
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname in ('public','migration_private')
  and p.proname in ('save_campus_boundary_draft','validate_campus_boundary_draft','stage_land_inventory_batch')
order by n.nspname,p.proname;
```

## Required authenticated negative/positive tests
Use dedicated test accounts with exactly one role each; do not test by impersonating a role in the browser UI alone.

| Test | super_admin | gis_editor | auditor | anon |
|---|---|---|---|---|
| Read permitted campus boundary drafts | Allow | Allow | Allow | Deny |
| Insert/update draft boundary | Allow | Allow | Deny | Deny |
| Delete draft boundary | Only per approved admin policy | Deny unless explicit policy | Deny | Deny |
| Validate draft RPC | Allow | Allow | Read-only validation if granted | Deny |
| Read private legal document metadata | Per mandate | Deny unless assigned | Read-only if classified | Deny |
| Upload/replace legal document | Per mandate | Deny | Deny | Deny |
| Apply staged KIB A batch to official register | Explicit BMN-authorized workflow only | Deny | Deny | Deny |

Record actual result, account ID (non-public internal record), timestamp, SQL/API action, expected result, actual result, and evidence. Never place credentials, tokens, or service-role keys in this report.

**Important:** this matrix is a target test plan, not proof that current policies pass. Check policies, grants, function EXECUTE privileges, Storage policies, and server-side role lookup. A role label in frontend state is not an authorization control.
