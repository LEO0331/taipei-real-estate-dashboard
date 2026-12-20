import type { QuarterlyMarketRecord } from '../models';

export function latestMarketRows(records: QuarterlyMarketRecord[]) {
  // Only canonical labels sort chronologically. Missing dates must never win.
  let latest = '';
  for (const { quarterLabel } of records) {
    if (quarterLabel && /^\d{4}-Q[1-4]$/.test(quarterLabel) && quarterLabel > latest) latest = quarterLabel;
  }
  if (!latest) return [];
  return records.filter((r) => r.quarterLabel === latest);
}
export function marketSummary(records: QuarterlyMarketRecord[]) {
  const latest = latestMarketRows(records);
  return {
    latestQuarter: latest[0]?.quarterLabel,
    totalSaleCaseCount: latest.reduce((n, r) => n + (r.totalSaleCaseCount ?? 0), 0),
    residentialZoneCaseCount: latest.reduce((n, r) => n + (r.residentialZoneCaseCount ?? 0), 0),
    commercialZoneCaseCount: latest.reduce((n, r) => n + (r.commercialZoneCaseCount ?? 0), 0),
    industrialZoneCaseCount: latest.reduce((n, r) => n + (r.industrialZoneCaseCount ?? 0), 0),
    topDistrict: [...latest].sort((a, b) => (b.totalSaleCaseCount ?? 0) - (a.totalSaleCaseCount ?? 0))[0]?.district,
  };
}
