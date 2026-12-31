#!/usr/bin/env node
/**
 * UINIB-ILMS synthetic Storage lifecycle harness.
 * SAFETY: refuses non-local Supabase endpoints. Never point this at production.
 * Requires a disposable local Supabase project and a synthetic parcel fixture.
 */
import { createClient } from '@supabase/supabase-js';
import { createHash, randomUUID } from 'node:crypto';

const url = process.env.SUPABASE_URL ?? '';
const anonKey = process.env.SUPABASE_ANON_KEY ?? '';
const email = process.env.QA_USER_EMAIL ?? '';
const password = process.env.QA_USER_PASSWORD ?? '';
const parcelId = process.env.QA_PARCEL_ID ?? '';
const bucket = 'land-legal-documents';

function fail(message) { console.error('FAIL:', message); process.exitCode = 1; throw new Error(message); }
if (!url || !anonKey || !email || !password || !parcelId) {
  console.error('Required: SUPABASE_URL, SUPABASE_ANON_KEY, QA_USER_EMAIL, QA_USER_PASSWORD, QA_PARCEL_ID');
  process.exit(2);
}
let host;
try { host = new URL(url); } catch { fail('SUPABASE_URL is not a valid URL'); }
const localHosts = new Set(['127.0.0.1', 'localhost', '::1', 'host.docker.internal']);
if (!localHosts.has(host.hostname)) fail('Safety stop: only localhost/127.0.0.1/::1/host.docker.internal endpoints are allowed.');
if (host.protocol !== 'http:' && host.protocol !== 'https:') fail('Unsupported URL protocol.');
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(parcelId)) fail('QA_PARCEL_ID must be a UUID for a synthetic local parcel.');

const supabase = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
const runId = randomUUID();
const objectPath = `${parcelId}/_qa/${runId}/synthetic-proof.txt`;
const body = Buffer.from(`UINIB-ILMS QA synthetic fixture ${runId}\n`, 'utf8');
const checksum = createHash('sha256').update(body).digest('hex');
let uploaded = false;
let metadataId = null;
let signedUrl = null;
const results = [];
const record = (name, ok, detail = '') => { results.push({ test: name, status: ok ? 'PASS' : 'FAIL', detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
try {
  const auth = await supabase.auth.signInWithPassword({ email, password });
  if (auth.error) fail(`Login failed: ${auth.error.message}`);
  const user = auth.data.user;
  record('local synthetic user login', !!user, user?.id ?? '');

  const upload = await supabase.storage.from(bucket).upload(objectPath, body, {
    contentType: 'text/plain', upsert: false,
    metadata: { qa_run_id: runId, synthetic: true, sha256: checksum }
  });
  if (upload.error) fail(`Storage upload failed: ${upload.error.message}`);
  uploaded = true;
  record('upload synthetic object', true, objectPath);

  const listed = await supabase.storage.from(bucket).list(`${parcelId}/_qa/${runId}`);
  if (listed.error) fail(`Storage list failed: ${listed.error.message}`);
  record('object visible in Storage', (listed.data ?? []).some(x => x.name === 'synthetic-proof.txt'));

  const meta = await supabase.from('legal_documents').insert({
    parcel_id: parcelId,
    document_type: 'qa_synthetic',
    storage_path: objectPath,
    checksum_sha256: checksum,
    classification: 'internal'
  }).select('id,parcel_id,storage_path,checksum_sha256').single();
  if (meta.error) fail(`Metadata insert failed: ${meta.error.message}`);
  metadataId = meta.data.id;
  record('metadata insert', meta.data.storage_path === objectPath && meta.data.parcel_id === parcelId, metadataId);

  const signed = await supabase.storage.from(bucket).createSignedUrl(objectPath, 60);
  if (signed.error) fail(`Signed URL failed: ${signed.error.message}`);
  signedUrl = signed.data.signedUrl;
  const fetched = await fetch(signedUrl);
  const downloaded = Buffer.from(await fetched.arrayBuffer());
  record('signed URL download', fetched.ok && downloaded.equals(body), `HTTP ${fetched.status}`);
  if (!fetched.ok || !downloaded.equals(body)) fail('Downloaded bytes do not match synthetic upload.');

  const readBack = await supabase.from('legal_documents').select('id,storage_path,checksum_sha256').eq('id', metadataId).single();
  if (readBack.error) fail(`Metadata read-back failed: ${readBack.error.message}`);
  record('metadata read-back and checksum', readBack.data.storage_path === objectPath && readBack.data.checksum_sha256 === checksum);

} catch (error) {
  console.error(error.message);
} finally {
  // Cleanup only the unique QA object and metadata row created by this run.
  if (metadataId) {
    const delMeta = await supabase.from('legal_documents').delete().eq('id', metadataId);
    record('cleanup metadata row', !delMeta.error, delMeta.error?.message ?? '');
  }
  if (uploaded) {
    const delObject = await supabase.storage.from(bucket).remove([objectPath]);
    record('cleanup synthetic Storage object', !delObject.error, delObject.error?.message ?? '');
  }
  await supabase.auth.signOut();
  console.log(JSON.stringify({ runId, objectPath, results }, null, 2));
  if (results.some(x => x.status === 'FAIL')) process.exitCode = 1;
}
