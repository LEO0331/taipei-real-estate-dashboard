import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function validateUsePermitChunks(root: string) {
  const read = async (path: string) => JSON.parse(await readFile(join(root, path), 'utf8'));
  const manifest = await read('manifest.json');
  const index = await read('detail-index.json');
  const summary = await read('summary.json');
  const compact = new Set<string>();
  const details = new Set<string>();
  assert.ok(manifest.totalRecords > 0, 'No use permits');
  assert.equal(summary.totalRecords, manifest.totalRecords);
  for (const chunk of manifest.chunks) {
    const rows = await read(chunk.path);
    assert.ok(Array.isArray(rows) && rows.length === chunk.recordCount, `Wrong count for ${chunk.path}`);
    const isDetail = chunk.chunkType === 'detail';
    const ids = isDetail ? details : compact;
    for (const row of rows) {
      assert.ok(row.id && !ids.has(row.id), `Missing or duplicated id in ${chunk.path}`);
      assert.ok(chunk.key.startsWith(`${row.permitYearGregorian}-`), 'Wrong permit year');
      if (isDetail) assert.equal(index[row.id], chunk.path);
      ids.add(row.id);
    }
  }
  assert.equal(compact.size, manifest.totalRecords);
  assert.equal(Object.keys(index).length, compact.size);
  assert.deepEqual(details, compact);
  console.log(`Validated ${compact.size} use permits and corresponding details.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await validateUsePermitChunks(join(process.cwd(), 'public/data/building-use-permits'));
}
