import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { ConversionReport } from './data.ts';
import { auditedConstructionSnapshot, constructionSource } from './constructionPermits.ts';

/** All source validation and serialization finish before any published path is written. */
export async function convertConstructionPermits(root = '.') {
  const snapshot = await auditedConstructionSnapshot(root);
  const reportPath = 'public/data/conversion-report.json';
  let report: ConversionReport;
  try { report = JSON.parse(await readFile(join(root, reportPath), 'utf8')); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    report = { generatedAt: snapshot.metadata.retrievedAt, sources: [], warnings: [] };
  }
  if (!Array.isArray(report.sources) || !Array.isArray(report.warnings)) throw new Error('Invalid existing conversion report');
  const nextReport: ConversionReport = {
    ...report, generatedAt: new Date().toISOString(),
    sources: [...report.sources.filter(source => source.dataset !== constructionSource.title), {
      dataset: constructionSource.title, file: 'source.xml', sourceUrl: constructionSource.sourceUrl, status: 'converted', bytes: constructionSource.rawBytes, downloadedAt: snapshot.metadata.retrievedAt,
      notes: [`${snapshot.records.length} unique construction permits; SHA256 ${constructionSource.sha256}.`, `Issue dates ${snapshot.summary.minIssueDate}–${snapshot.summary.maxIssueDate}; resource update ${constructionSource.resourceUpdatedAt}.`, 'Building area is source-reported footprint, not gross floor area. Households cover all source uses, not residential supply. Permit issuance establishes neither construction starts nor completion.', 'Numeric sums use known observations only; missing counts are reported separately. Source zero values remain zero. Districts come only from explicit addresses; ambiguous addresses remain unknown.', 'Full original XML is retained offline; browser records omit actors and free-form remarks. No geocoding, ownership, valuation or safety inference.'],
    }],
  };
  const outputs = new Map([
    ['public/data/construction-permits/records.json', JSON.stringify(snapshot.records) + '\n'],
    ['public/data/construction-permits/summary.json', JSON.stringify(snapshot.summary, null, 2) + '\n'],
    ['public/data/construction-permits/metadata.json', JSON.stringify(snapshot.metadata, null, 2) + '\n'],
    [reportPath, JSON.stringify(nextReport, null, 2) + '\n'],
  ]);
  const originals = new Map<string, Buffer | null>();
  for (const path of outputs.keys()) {
    try { originals.set(path, await readFile(join(root, path))); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; originals.set(path, null); }
  }
  const written: string[] = [];
  try {
    for (const [path, content] of outputs) {
      await mkdir(dirname(join(root, path)), { recursive: true });
      written.push(path);
      await writeFile(join(root, path), content);
    }
  } catch (error) {
    const failures: unknown[] = [error];
    for (const path of written.reverse()) try {
      const original = originals.get(path);
      if (original) await writeFile(join(root, path), original);
      else await rm(join(root, path), { force: true });
    } catch (restoreError) { failures.push(restoreError); }
    throw new AggregateError(failures, 'Construction conversion failed; rollback attempted for every touched path');
  }
  return snapshot;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) console.log(`Converted ${(await convertConstructionPermits()).records.length} construction permits`);
