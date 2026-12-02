import assert from 'node:assert/strict';
import test from 'node:test';
import { cp, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { auditedConstructionSnapshot, constructionHash, constructionIssueDate, constructionNumber, normalizeConstructionPermit, parseConstructionXml, summarizeConstructionPermits } from './constructionPermits.ts';
import { convertConstructionPermits } from './convertConstructionPermits.ts';

const scalar = (name: string, value: string) => `<${name}>${value}</${name}>`;
function fixtureXml(changes: Record<string, string> = {}, addresses = '<地址>臺北市中正區市府路1號</地址>') {
  const values = {
    執照年度: '115', 執照號碼: '115建字第0001號', 發照日期: '1150106', 建造類別: '新建', 構造種類: 'RC造', 使用分區: '住宅區',
    幢數: '0', 棟數: '1', 地上層數: '3', 地下層數: '0', 戶數: '2', 建築面積: '125.50', 騎樓基地面積: '0', 其他基地面積: '300', 建築期限: '自申報開工日起13個月內竣工', 工程金額: '5500000', ...changes,
  };
  return `<Data>${Object.entries(values).map(([key, value]) => scalar(key, value)).join('')}<建築地點>${addresses}</建築地點><地段地號><地段號>第一段1號</地段號><地段號>第一段2號</地段號></地段地號><建築概要><樓層>地上1樓,面積:125.5㎡,用途:住宅</樓層><樓層>地上2樓,用途:住宅</樓層></建築概要><起造人>source actor</起造人><注意事項><備註說明>free-form source remark</備註說明></注意事項></Data>`;
}
const document = (data: string) => `<?xml version="1.0" encoding="UTF-8"?><Datas>"${data}"</Datas>`;

test('construction normalization preserves selected source strings/repeated fields and separates missing numbers from zero', () => {
  const record = normalizeConstructionPermit(fixtureXml({ 建築面積: ' 125.50 ', 戶數: '' }));
  assert.equal(record.buildingAreaSqm, 125.5);
  assert.equal(record.sourceRaw['建築面積'], ' 125.50 ');
  assert.equal(record.householdCount, null);
  assert.equal(record.blockCount, 0);
  assert.equal(record.undergroundFloors, 0);
  assert.equal(record.issueDate, '2026-01-06');
  assert.equal(record.district, '中正區');
  assert.deepEqual(record.landSections, ['第一段1號', '第一段2號']);
  assert.equal(record.floorDescriptions.length, 2);
  assert.equal(record.sourceRaw['起造人'], undefined);
  assert.equal(record.sourceRaw['備註說明'], undefined);
  assert.deepEqual(summarizeConstructionPermits([record]).quality.missing_householdCount, 1);
  assert.equal(summarizeConstructionPermits([record]).totalHouseholds, 0);
});

test('construction dates, numbers, identifiers and ambiguous geography fail conservatively', () => {
  assert.equal(constructionIssueDate('1130229'), '2024-02-29');
  assert.throws(() => constructionIssueDate('1150229'), /issue date/);
  assert.throws(() => constructionIssueDate('1151301'), /issue date/);
  assert.throws(() => constructionNumber('12foo', 'area'), /number/);
  assert.throws(() => constructionNumber('-1', 'area'), /number/);
  assert.throws(() => constructionNumber('1.2', 'count', true), /number/);
  assert.throws(() => normalizeConstructionPermit(fixtureXml({ 執照號碼: '' })), /identifier/);
  assert.throws(() => normalizeConstructionPermit(fixtureXml({ 發照日期: '1140101' })), /identifier/);
  assert.equal(normalizeConstructionPermit(fixtureXml({}, '')).district, null);
  assert.equal(normalizeConstructionPermit(fixtureXml({}, '<地址>臺北市中正區一號</地址><地址>臺北市中山區二號</地址>')).district, null);
  // No district is borrowed from land sections or remarks when an address lacks one.
  assert.equal(normalizeConstructionPermit(fixtureXml({}, '<地址>市府路1號</地址>').replace('第一段1號', '臺北市中山區第一段1號')).district, null);
});

test('construction XML accepts audited quoted records but rejects truncation, drift, duplicates and external entities', () => {
  assert.equal(parseConstructionXml(document(fixtureXml())).length, 1);
  assert.throws(() => parseConstructionXml(document(fixtureXml() + fixtureXml())), /Duplicate/);
  assert.throws(() => parseConstructionXml(document(fixtureXml()).replace('</Data>', '')), /malformed/);
  assert.throws(() => parseConstructionXml(document(fixtureXml()).replace('<棟數>1</棟數>', '')), /schema/);
  assert.throws(() => parseConstructionXml(document(fixtureXml()).replace('<棟數>1</棟數>', '<棟數>1</棟數><棟數>2</棟數>')), /schema/);
  assert.throws(() => parseConstructionXml('<?xml version="1.0"?><!DOCTYPE Datas [<!ENTITY x SYSTEM "file:///secret">]><Datas/>'), /declaration/);
  assert.throws(() => parseConstructionXml('<?xml version="1.0"?><Datas></Datas>'), /Empty/);
  assert.throws(() => parseConstructionXml(document(fixtureXml()).replace('</Datas>', '<Data></Datas>')), /malformed/);
});

test('reviewed construction snapshot matches all 128 official permit IDs, raw fields and dated coverage', async () => {
  const { metadata, records, summary } = await auditedConstructionSnapshot();
  assert.equal(records.length, 128);
  assert.equal(new Set(records.map(record => record.permitNumber)).size, 128);
  assert.equal(summary.minIssueDate, '2026-01-06');
  assert.equal(summary.maxIssueDate, '2026-10-27');
  assert.equal(summary.totalHouseholds, 5872);
  assert.equal(summary.totalBuildingAreaSqm, 93086.71);
  assert.equal(summary.byDistrict.length, 12);
  assert.deepEqual(Object.fromEntries(summary.byConstructionType.map(row => [row.type, row.count])), { 修建: 2, 增建: 7, 新建: 119 });
  assert.ok(Object.values(summary.quality).every(count => count === 0));
  const original = await readFile(metadata.rawPath);
  assert.equal(constructionHash(original), metadata.sha256);
  const blocks = [...original.toString('utf8').matchAll(/<Data>([\s\S]*?)<\/Data>/g)];
  for (const block of blocks) {
    const permitNumber = block[1].match(/<執照號碼>(.*?)<\/執照號碼>/)![1];
    const row = records.find(record => record.permitNumber === permitNumber)!;
    assert.ok(row);
    assert.equal(row.sourceRaw['發照日期'], block[1].match(/<發照日期>(.*?)<\/發照日期>/)![1]);
    assert.equal(row.sourceRaw['建築面積'], block[1].match(/<建築面積>(.*?)<\/建築面積>/)![1]);
  }
});

test('construction conversion reproduces deterministic browser data and preserves every last-good file on invalid input', async t => {
  const root = await mkdtemp(join(tmpdir(), 'construction-permits-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'data/raw'), { recursive: true });
  await cp('data/raw/construction-permits', join(root, 'data/raw/construction-permits'), { recursive: true });
  await convertConstructionPermits(root);
  const outputs = ['construction-permits/records.json', 'construction-permits/summary.json', 'construction-permits/metadata.json'];
  const before = await Promise.all(outputs.map(path => readFile(join(root, 'public/data', path), 'utf8')));
  await convertConstructionPermits(root);
  assert.deepEqual(await Promise.all(outputs.map(path => readFile(join(root, 'public/data', path), 'utf8'))), before);
  const beforeReport = await readFile(join(root, 'public/data/conversion-report.json'), 'utf8');
  const rawPath = join(root, 'data/raw/construction-permits/source.xml');
  const original = await readFile(rawPath);
  for (const invalid of [Buffer.alloc(0), Buffer.from('bad XML'), Buffer.from(original.toString('utf8').replace('115建字第0001號', '115建字第0999號'))]) {
    await writeFile(rawPath, invalid);
    await assert.rejects(convertConstructionPermits(root), /re-audit/);
    assert.deepEqual(await Promise.all(outputs.map(path => readFile(join(root, 'public/data', path), 'utf8'))), before);
    assert.equal(await readFile(join(root, 'public/data/conversion-report.json'), 'utf8'), beforeReport);
  }
  await writeFile(rawPath, original);
  await rm(join(root, 'data/raw/construction-permits/provenance.json'));
  await assert.rejects(convertConstructionPermits(root), /ENOENT/);
  assert.deepEqual(await Promise.all(outputs.map(path => readFile(join(root, 'public/data', path), 'utf8'))), before);
});
