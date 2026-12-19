import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validateUsePermitChunks } from './validateBuildingUsePermitChunks.ts';
import { convertBuildingUsePermits, publishUsePermits, normalize, parseDistrictFromAddresses, parseFloorRecord, parseNumberWithUnit, parseParkingRecord, parseRocDate, parseRocYear } from './convertBuildingUsePermits.ts';
import { parsePublicUseStatus } from '../src/models.ts';

test('normalizes ROC permit fields and source units', () => {
  assert.deepEqual(parseRocYear('090'), { rocYear: 90, gregorianYear: 2001 });
  assert.equal(parseRocDate('1141231').isoDate, '2025-12-31');
  assert.equal(parseNumberWithUnit('1,234.5㎡'), 1234.5);
});
test('extracts permit context without confusing non-public status', () => {
  assert.equal(parseDistrictFromAddresses(['臺北市松山區南京東路']), '松山區');
  assert.equal(parsePublicUseStatus('RC造(非供公眾使用建築物)'), 'non_public_use');
  assert.equal(parseFloorRecord('地下1樓,面積:199.45㎡,高度:3.15M,用途:停車空間').useCategory, 'parking');
  assert.equal(parseParkingRecord('設置類別:平面,車位分類:汽車,檢討類別:法定,室外,地上,輛數:1,面積:15㎡').spaceCount, 1);
});

test('preserves 115 use-permit law and change arrays', () => {
  const record = normalize(`
    <Data>
      <執照年度>115</執照年度>
      <執照號碼>115使字第0001號</執照號碼>
      <發照日期>1150102</發照日期>
      <建築地點><地址>臺北市信義區市府路1號</地址><地址>臺北市信義區市府路2號</地址></建築地點>
      <適用法令概要><法令>都市計畫法</法令><法令>建築法</法令></適用法令概要>
      <變更概要>第一次變更</變更概要>
    </Data>
  `);

  assert.equal(record.permitYearGregorian, 2026);
  assert.equal(record.district, '信義區');
  assert.deepEqual(record.allAddresses, ['臺北市信義區市府路1號', '臺北市信義區市府路2號']);
  assert.deepEqual(record.applicableLawItems, ['都市計畫法', '建築法']);
  assert.deepEqual(record.changeSummaryItems, ['第一次變更']);
  assert.equal(record.hasChangeSummary, true);
});

const permit = (year: number) =>
  `<Data><執照年度>${year}</執照年度><執照號碼>${year}使字第0001號</執照號碼></Data>`;

test('use permit conversion stages both outputs and preserves the last good edition after invalid input', async t => {
  const root = await mkdtemp(join(tmpdir(), 'use-permits-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const raw = join(root, 'data/raw/building-use-permits');
  const data = join(root, 'public/data');
  const output = join(data, 'building-use-permits');
  const file = join(raw, 'source.xml');
  const report = join(data, 'conversion-report.json');
  await mkdir(raw, { recursive: true });
  await mkdir(data, { recursive: true });
  await writeFile(report, JSON.stringify({ sources: [{ dataset: 'other' }], warnings: ['keep me'] }));
  await writeFile(file, `<Datas>${permit(114)}${permit(115)}</Datas>`);
  await convertBuildingUsePermits(root);
  const snapshot = async () => {
    const names = (await readdir(data, { recursive: true, withFileTypes: true }))
      .filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name)).sort();
    return Promise.all(names.map(async name => [name, await readFile(name, 'utf8')]));
  };
  const before = await snapshot();
  const firstReport = JSON.parse(await readFile(report, 'utf8'));
  assert.equal(firstReport.sources[0].dataset, 'other');
  assert.deepEqual(firstReport.warnings, ['keep me']);
  for (const invalid of ['', '<Datas/>', `<Datas>${permit(115)}<Data>`,
    `<Datas>${permit(115)}<Data><壞></Data></Datas>`,
    `<Datas>${permit(114)}<Data/></Datas>`, `<Datas>${permit(114)}</Datas>`]) {
    await writeFile(file, invalid);
    await assert.rejects(convertBuildingUsePermits(root));
    assert.deepEqual(await snapshot(), before);
  }
  await rm(file);
  await assert.rejects(convertBuildingUsePermits(root), /No use permit XML/);
  assert.deepEqual(await snapshot(), before);
  await writeFile(file, `<Datas>${permit(114)}${permit(115)}${permit(116)}</Datas>`);
  await convertBuildingUsePermits(root);
  assert.equal(JSON.parse(await readFile(join(output, 'summary.json'), 'utf8')).totalRecords, 3);
  await writeFile(join(output, 'detail-index.json'), '{}');
  await assert.rejects(validateUsePermitChunks(output));
});

test('a failed report swap restores the previous use permit directory and report', async t => {
  const data = await mkdtemp(join(tmpdir(), 'permit-rollback-'));
  t.after(() => rm(data, { recursive: true, force: true }));
  const stage = join(data, 'stage');
  const live = join(data, 'building-use-permits');
  await mkdir(live);
  await mkdir(join(stage, 'next'), { recursive: true });
  await writeFile(join(live, 'version'), 'previous');
  await writeFile(join(stage, 'next/version'), 'next');
  await writeFile(join(data, 'conversion-report.json'), 'previous report');
  // Deliberately omit stage/report.json so the last rename fails.
  await assert.rejects(publishUsePermits(data, stage), { code: 'ENOENT' });
  assert.equal(await readFile(join(live, 'version'), 'utf8'), 'previous');
  assert.equal(await readFile(join(data, 'conversion-report.json'), 'utf8'), 'previous report');
  assert.equal(await readFile(join(stage, 'next/version'), 'utf8'), 'next');
});
