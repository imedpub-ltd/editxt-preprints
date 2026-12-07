#!/usr/bin/env node
/**
 * Protocolized Zenodo New-Version Deposition Script
 * Creates a new version under an existing Zenodo Concept DOI via:
 *   POST /api/deposit/depositions/:previous_id/actions/newversion
 * Replaces draft files, updates metadata, and optionally publishes (strict safety guard).
 */
import { existsSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const BASE_URL = 'https://zenodo.org/api';

function parseArgs(argv) {
  const opts = {
    files: [],
    mode: 'dry-run',
    confirm: '',
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--previous-id') opts.previousId = argv[++i];
    else if (a === '--version') opts.version = argv[++i];
    else if (a === '--date') opts.publicationDate = argv[++i];
    else if (a === '--metadata') opts.metadataPath = argv[++i];
    else if (a === '--description-file') opts.descriptionPath = argv[++i];
    else if (a === '--notes') opts.notes = argv[++i];
    else if (a === '--files') opts.files = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--dry-run') opts.mode = 'dry-run';
    else if (a === '--draft') opts.mode = 'draft';
    else if (a === '--publish') opts.mode = 'publish';
    else if (a === '--confirm') opts.confirm = argv[++i];
  }
  return opts;
}

async function zenodoFetch(url, options, token) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Zenodo API HTTP ${res.status} on ${options.method || 'GET'} ${url}: ${text}`);
  }
  return text ? JSON.parse(text) : null;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.previousId || !opts.version || !opts.metadataPath || opts.files.length === 0) {
    console.error(
      'Usage: node scripts/zenodo-newversion.mjs --previous-id <id> --version <ver> --date <YYYY-MM-DD> --metadata <json> [--description-file <html/txt>] [--notes <str>] --files <f1,f2> [--dry-run|--draft|--publish --confirm CONFIRM]'
    );
    process.exit(1);
  }

  const metaJson = JSON.parse(readFileSync(resolve(opts.metadataPath), 'utf8'));
  const resolvedFiles = opts.files.map((f) => {
    const p = resolve(f);
    if (!existsSync(p)) throw new Error(`Missing upload file: ${p}`);
    return p;
  });

  const description = opts.descriptionPath
    ? readFileSync(resolve(opts.descriptionPath), 'utf8').trim()
    : `<p>${metaJson.title}</p>`;

  const creators = (metaJson.authors || []).map((a) => {
    const parts = a.name.trim().split(/\s+/);
    const formattedName = a.name.includes(',')
      ? a.name.trim()
      : parts.length >= 2
        ? `${parts[parts.length - 1]}, ${parts.slice(0, -1).join(' ')}`
        : a.name.trim();
    const creator = { name: formattedName };
    if (a.affiliation) creator.affiliation = a.affiliation;
    if (a.orcid) creator.orcid = a.orcid.replace(/^https?:\/\/orcid\.org\//, '').trim();
    return creator;
  });

  const relatedIdentifiers = [];
  if (metaJson.public_dossier) {
    relatedIdentifiers.push({
      identifier: metaJson.public_dossier,
      relation: 'isSupplementedBy',
      scheme: 'url',
    });
  }
  if (metaJson.public_dossier_release) {
    relatedIdentifiers.push({
      identifier: metaJson.public_dossier_release,
      relation: 'isSupplementedBy',
      scheme: 'url',
    });
  }
  relatedIdentifiers.push({
    identifier: 'https://github.com/jimjamzola/RH-Alpoge-Reconstruction',
    relation: 'references',
    scheme: 'url',
  });

  const payload = {
    metadata: {
      title: metaJson.title,
      upload_type: 'publication',
      publication_type: 'preprint',
      publication_date: opts.publicationDate || new Date().toISOString().slice(0, 10),
      description,
      creators,
      access_right: 'open',
      license: 'cc-by-4.0',
      keywords: [
        'Riemann Hypothesis',
        'Generalized Riemann Hypothesis',
        'Lean 4',
        'formal verification',
        'epistemic audit',
        'computable preprint',
        'lean4lean',
        'Epistemia',
        'cognitive distillation',
        'transitive import closure',
      ],
      version: opts.version,
      related_identifiers: relatedIdentifiers,
      ...(opts.notes ? { notes: opts.notes } : {}),
    },
  };

  console.log('=== Zenodo New-Version Deposition Gateway ===');
  console.log(`Previous Deposition ID: ${opts.previousId}`);
  console.log(`Target Version:         ${opts.version}`);
  console.log(`Mode:                   ${opts.mode.toUpperCase()}`);
  console.log(`Files (${resolvedFiles.length}):              ${resolvedFiles.map((f) => basename(f)).join(', ')}`);

  if (opts.mode === 'dry-run') {
    console.log('\n[Dry-Run Payload]:');
    console.log(JSON.stringify(payload, null, 2));
    console.log('\nDry-run passed. No remote calls made.');
    return;
  }

  const token = process.env.ZENODO_TOKEN || process.env.ZENODO_API_TOKEN;
  if (!token) {
    throw new Error('ZENODO_TOKEN environment variable is required for draft/publish modes.');
  }

  if (opts.mode === 'publish' && opts.confirm !== 'CONFIRM') {
    throw new Error('Safety Guard: --publish requires --confirm CONFIRM.');
  }

  // 1. Trigger new version draft on Zenodo
  console.log(`\n[1/5] Creating new version draft from deposition ${opts.previousId}...`);
  const nv = await zenodoFetch(
    `${BASE_URL}/deposit/depositions/${opts.previousId}/actions/newversion`,
    { method: 'POST' },
    token
  );
  const latestDraftUrl = nv?.links?.latest_draft;
  if (!latestDraftUrl) {
    throw new Error('Zenodo newversion response did not include links.latest_draft');
  }

  // 2. Fetch the new draft details
  console.log(`[2/5] Fetching new draft: ${latestDraftUrl}`);
  const draft = await zenodoFetch(latestDraftUrl, { method: 'GET' }, token);
  const draftId = draft.id;
  const bucketUrl = draft.links?.bucket;
  if (!bucketUrl) {
    throw new Error(`Draft ${draftId} has no bucket URL.`);
  }

  // 3. Remove inherited files from previous version
  const oldFiles = draft.files || [];
  console.log(`[3/5] Removing ${oldFiles.length} inherited file(s) from draft ${draftId}...`);
  for (const f of oldFiles) {
    await zenodoFetch(
      `${BASE_URL}/deposit/depositions/${draftId}/files/${f.id}`,
      { method: 'DELETE' },
      token
    );
  }

  // 4. Upload new files to bucket
  console.log(`[4/5] Uploading ${resolvedFiles.length} new file(s) to draft ${draftId}...`);
  for (const filePath of resolvedFiles) {
    const fileName = basename(filePath);
    const buffer = readFileSync(filePath);
    const putRes = await fetch(`${bucketUrl}/${encodeURIComponent(fileName)}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/octet-stream',
      },
      body: buffer,
    });
    if (!putRes.ok) {
      throw new Error(`Failed uploading ${fileName} (HTTP ${putRes.status}): ${await putRes.text()}`);
    }
    console.log(`  Uploaded: ${fileName} (${buffer.length} bytes)`);
  }

  // 5. Update metadata
  console.log(`[5/5] Updating metadata on draft ${draftId}...`);
  const updated = await zenodoFetch(
    `${BASE_URL}/deposit/depositions/${draftId}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    token
  );

  if (opts.mode === 'draft') {
    console.log('\nDraft updated successfully (not published).');
    console.log(
      `ZENODO_DRAFT_RESULT=${JSON.stringify({
        id: updated.id,
        prereservedDoi: updated.metadata?.prereserve_doi?.doi || null,
        html: updated.links?.html || null,
      })}`
    );
    return;
  }

  console.log(`\nPublishing new version draft ${draftId} to Zenodo (irreversible)...`);
  const published = await zenodoFetch(
    `${BASE_URL}/deposit/depositions/${draftId}/actions/publish`,
    { method: 'POST' },
    token
  );

  const result = {
    id: published.id,
    doi: published.doi,
    conceptdoi: published.conceptdoi,
    version: published.metadata?.version || opts.version,
    html: published.links?.record_html || `https://zenodo.org/records/${published.id}`,
  };
  console.log('\nPREPRINT NEW VERSION PUBLISHED TO ZENODO!');
  console.log(`ZENODO_PUBLISHED_RESULT=${JSON.stringify(result)}`);
}

main().catch((err) => {
  console.error('\nZenodo New-Version Error:', err.message);
  process.exit(1);
});
