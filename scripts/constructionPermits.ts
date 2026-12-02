import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DISTRICTS } from '../src/models.ts';
import type { ConstructionPermitMetadata, ConstructionPermitRecord, ConstructionPermitSummary } from '../src/types/constructionPermits.ts';

export const constructionSource = {
  title: '臺北市115年度建造執照摘要',
  datasetId: 'd8834353-ff8e-4a6c-9730-a4d3541f2669',
  resourceId: '43624c8e-c768-4b3c-93c4-595f5af7a9cb',
  sourceUrl: 'https://data.taipei/dataset/detail?id=d8834353-ff8e-4a6c-9730-a4d3541f2669',
  resourceUrl: 'https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=43624c8e-c768-4b3c-93c4-595f5af7a9cb',
  sourceAgency: '都發局建管處',
  resourceUpdatedAt: '2026-11-18 10:26:18',
  metadataUpdatedAt: '2026-11-18 10:26:55',
  sha256: '5e6c0282c03ddd6e0b2cdf526fdd074759a50b02a92802dffde437264af30068',
  catalogueSha256: 'fe49fff7e2775e0d287aad3ad9eddeb70dd9293ec114b3e633bc83d00213e90f',
  rawPath: 'data/raw/construction-permits/source.xml',
  rawBytes: 2_302_150,
  recordCount: 128,
  coverageStart: '2026-01-06',
  coverageEnd: '2026-10-27',
} as const;

const scalarTags = ['執照年度', '執照號碼', '發照日期', '建造類別', '構造種類', '使用分區', '幢數', '棟數', '地上層數', '地下層數', '戶數', '建築面積', '騎樓基地面積', '其他基地面積', '建築期限', '工程金額'] as const;
const arrayTags = ['地址', '地段號', '樓層'] as const;

export const constructionHash = (bytes: Uint8Array | string) => createHash('sha256').update(bytes).digest('hex');

function decodeXml(text: string) {
  return text.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, entity => {
    if (entity === '&amp;') return '&';
    if (entity === '&lt;') return '<';
    if (entity === '&gt;') return '>';
    if (entity === '&quot;') return '"';
    if (entity === '&apos;') return "'";
    const value = entity.startsWith('&#x') ? Number.parseInt(entity.slice(3, -1), 16) : Number(entity.slice(2, -1));
    if (!Number.isSafeInteger(value) || value < 0 || value > 0x10ffff || value >= 0xd800 && value <= 0xdfff) throw new Error('Invalid XML character reference');
    return String.fromCodePoint(value);
  });
}

function fieldValues(xml: string, tag: string): string[] {
  const values = [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map(match => {
    // The audited selected fields are leaf text, never arbitrary nested markup.
    if (/[<>]/.test(match[1])) throw new Error(`Unexpected nested XML in ${tag}`);
    return decodeXml(match[1]);
  });
  if ((xml.match(new RegExp(`<${tag}(?:>|\\s)`, 'g')) ?? []).length !== values.length) throw new Error(`Malformed construction field: ${tag}`);
  return values;
}

export function constructionNumber(raw: string, field: string, integer = false): number | null {
  const text = raw.trim();
  if (!text) return null;
  if (!/^\d+(?:\.\d+)?$/.test(text)) throw new Error(`Invalid nonnegative construction number: ${field}`);
  const value = Number(text);
  if (!Number.isFinite(value) || value > Number.MAX_SAFE_INTEGER || integer && !Number.isSafeInteger(value)) throw new Error(`Invalid construction number: ${field}`);
  return value;
}

export function constructionIssueDate(raw: string): string {
  const text = raw.trim();
  if (!/^\d{7}$/.test(text)) throw new Error('Invalid construction ROC issue date');
  const year = Number(text.slice(0, 3)) + 1911;
  const month = Number(text.slice(3, 5));
  const day = Number(text.slice(5, 7));
  const value = new Date(Date.UTC(year, month - 1, day));
  if (value.getUTCFullYear() !== year || value.getUTCMonth() + 1 !== month || value.getUTCDate() !== day) throw new Error('Invalid construction ROC issue date');
  return `${year}-${text.slice(3, 5)}-${text.slice(5, 7)}`;
}

export function normalizeConstructionPermit(xml: string): ConstructionPermitRecord {
  const sourceRaw: Record<string, string | string[]> = {};
  for (const tag of scalarTags) {
    const values = fieldValues(xml, tag);
    if (values.length !== 1) throw new Error(`Construction schema requires one ${tag}`);
    sourceRaw[tag] = values[0];
  }
  for (const tag of arrayTags) sourceRaw[tag] = fieldValues(xml, tag);
  const text = (tag: typeof scalarTags[number]) => (sourceRaw[tag] as string).trim();
  const number = (tag: typeof scalarTags[number], integer = false) => constructionNumber(text(tag), tag, integer);
  const permitYearRaw = text('執照年度');
  const permitNumber = text('執照號碼');
  const issueDateRaw = text('發照日期');
  const issueDate = constructionIssueDate(issueDateRaw);
  if (!/^\d{3}$/.test(permitYearRaw) || !new RegExp(`^${permitYearRaw}建字第\\d{4,6}號$`).test(permitNumber) || issueDate.slice(0, 4) !== String(Number(permitYearRaw) + 1911)) throw new Error('Invalid construction permit year/identifier');
  if (!text('建造類別') || !text('構造種類')) throw new Error('Missing construction type or structure');
  const array = (tag: typeof arrayTags[number]) => (sourceRaw[tag] as string[]).map(value => value.trim()).filter(Boolean);
  const addresses = array('地址');
  const districts = DISTRICTS.filter(district => addresses.some(address => address.includes(district)));
  return {
    id: `${permitYearRaw}|${permitNumber}`, permitNumber, permitYearRaw, issueDateRaw, issueDate,
    district: districts.length === 1 ? districts[0] : null,
    constructionTypeRaw: text('建造類別'), structureTypeRaw: text('構造種類'), zoningRaw: text('使用分區'),
    addresses, landSections: array('地段號'), floorDescriptions: array('樓層'), constructionDeadlineRaw: text('建築期限'),
    buildingCount: number('棟數', true), blockCount: number('幢數', true), aboveGroundFloors: number('地上層數', true), undergroundFloors: number('地下層數', true), householdCount: number('戶數', true),
    buildingAreaSqm: number('建築面積'), arcadeSiteAreaSqm: number('騎樓基地面積'), otherSiteAreaSqm: number('其他基地面積'), projectCostNtd: number('工程金額', true),
    sourceRaw,
  };
}

export function parseConstructionXml(xml: string): ConstructionPermitRecord[] {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml) || xml.includes('\ufffd')) throw new Error('Unsupported construction XML encoding or declaration');
  const body = xml.trim().replace(/^\uFEFF/, '').match(/^<\?xml[^?]*\?>\s*<Datas>([\s\S]*)<\/Datas>$/)?.[1];
  if (body === undefined) throw new Error('Incompatible construction XML root');
  const matches = [...body.matchAll(/<Data>([\s\S]*?)<\/Data>/g)];
  if (!matches.length || (body.match(/<Data(?:>|\s)/g) ?? []).length !== matches.length || /[^\s"]/.test(body.replace(/<Data>[\s\S]*?<\/Data>/g, ''))) throw new Error('Empty or malformed construction XML records');
  const records = matches.map(match => normalizeConstructionPermit(match[1]));
  if (new Set(records.map(record => record.id)).size !== records.length) throw new Error('Duplicate construction permit identifier');
  return records.sort((a, b) => a.issueDate.localeCompare(b.issueDate) || a.permitNumber.localeCompare(b.permitNumber));
}

export function summarizeConstructionPermits(records: ConstructionPermitRecord[]): ConstructionPermitSummary {
  if (!records.length) throw new Error('Construction permit snapshot is empty');
  const group = (key: (record: ConstructionPermitRecord) => string) => {
    const counts = new Map<string, number>();
    for (const record of records) counts.set(key(record), (counts.get(key(record)) ?? 0) + 1);
    return [...counts].sort(([a], [b]) => a.localeCompare(b, 'en'));
  };
  const dates = records.map(record => record.issueDate).sort();
  const numericKeys = ['buildingCount', 'blockCount', 'aboveGroundFloors', 'undergroundFloors', 'householdCount', 'buildingAreaSqm', 'arcadeSiteAreaSqm', 'otherSiteAreaSqm', 'projectCostNtd'] as const;
  return {
    totalRecords: records.length, minIssueDate: dates[0], maxIssueDate: dates.at(-1)!,
    totalHouseholds: records.reduce((sum, record) => sum + (record.householdCount ?? 0), 0),
    totalBuildingAreaSqm: Number(records.reduce((sum, record) => sum + (record.buildingAreaSqm ?? 0), 0).toFixed(2)),
    byMonth: group(record => record.issueDate.slice(0, 7)).map(([month, count]) => ({ month, count })),
    byDistrict: group(record => record.district ?? 'unknown').map(([district, count]) => ({ district, count })),
    byConstructionType: group(record => record.constructionTypeRaw).map(([type, count]) => ({ type, count })),
    quality: {
      unknownDistrictCount: records.filter(record => !record.district).length,
      missingAddressCount: records.filter(record => !record.addresses.length).length,
      missingZoningCount: records.filter(record => !record.zoningRaw).length,
      ...Object.fromEntries(numericKeys.map(key => [`missing_${key}`, records.filter(record => record[key] === null).length])),
    },
  };
}

export async function auditedConstructionSnapshot(root = '.') {
  const rawDirectory = join(root, 'data/raw/construction-permits');
  const [bytes, catalogue, metadataText] = await Promise.all([
    readFile(join(root, constructionSource.rawPath)), readFile(join(rawDirectory, 'catalogue.html')), readFile(join(rawDirectory, 'provenance.json'), 'utf8'),
  ]);
  const metadata = JSON.parse(metadataText) as ConstructionPermitMetadata;
  for (const [key, value] of Object.entries(constructionSource)) if (metadata[key as keyof ConstructionPermitMetadata] !== value) throw new Error(`Construction source ${key} requires re-audit`);
  if (constructionHash(bytes) !== constructionSource.sha256 || bytes.length !== constructionSource.rawBytes || constructionHash(catalogue) !== metadata.catalogueSha256) throw new Error('Construction source bytes/hash require re-audit');
  if (!Number.isFinite(Date.parse(metadata.retrievedAt)) || !/^[a-f0-9]{64}$/.test(metadata.catalogueSha256)) throw new Error('Invalid construction provenance');
  const html = catalogue.toString('utf8');
  if (![constructionSource.title, constructionSource.datasetId, constructionSource.resourceUrl, constructionSource.sourceAgency, constructionSource.resourceUpdatedAt].every(value => html.includes(value))) throw new Error('Construction catalogue identity requires re-audit');
  const records = parseConstructionXml(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  const summary = summarizeConstructionPermits(records);
  if (records.length !== metadata.recordCount || summary.minIssueDate !== metadata.coverageStart || summary.maxIssueDate !== metadata.coverageEnd) throw new Error('Construction count/coverage requires re-audit');
  return { metadata, records, summary };
}
