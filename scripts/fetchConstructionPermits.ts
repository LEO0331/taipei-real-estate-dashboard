import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { officialFetch } from './monitorQuarterlyData.ts';
import { auditedConstructionSnapshot, constructionHash, constructionSource, parseConstructionXml } from './constructionPermits.ts';

export async function fetchConstructionPermits(root = '.', download = false) {
  if (!download) {
    const snapshot = await auditedConstructionSnapshot(root);
    console.log(`Verified retained construction XML: ${snapshot.records.length} permits, SHA256 ${snapshot.metadata.sha256}`);
    return;
  }
  const catalogue = await officialFetch(constructionSource.sourceUrl);
  const html = catalogue.toString('utf8');
  if (![constructionSource.title, constructionSource.sourceAgency, constructionSource.resourceUrl].every(value => html.includes(value))) throw new Error('Construction catalogue/resource changed; review required');
  const bytes = await officialFetch(constructionSource.resourceUrl);
  const records = parseConstructionXml(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  const hash = constructionHash(bytes);
  const directory = resolve(root, '.cache/construction-permits-download');
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, `${hash}.xml`), bytes);
  await writeFile(resolve(directory, `${hash}.html`), catalogue);
  await writeFile(resolve(directory, `${hash}.json`), JSON.stringify({ sourceUrl: constructionSource.sourceUrl, resourceUrl: constructionSource.resourceUrl, retrievedAt: new Date().toISOString(), sha256: hash, catalogueSha256: constructionHash(catalogue), recordCount: records.length }, null, 2) + '\n');
  if (hash !== constructionSource.sha256) throw new Error(`Changed construction XML staged in ${directory}; re-audit required before replacing approved data`);
  console.log(`Downloaded matching audited construction XML into ${directory}; approved data unchanged`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await fetchConstructionPermits('.', process.argv.includes('--download'));
