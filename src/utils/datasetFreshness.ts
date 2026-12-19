import type { DatasetPath } from './datasetRegistry';
export type Source = Record<string, unknown>;
type Entry = {
  key: string;
  zh: string;
  en: string;
  path: DatasetPath;
  coverage: (source: Source) => string | null;
  sourceUpdate: (source: Source) => string | null;
};

export const freshnessEntries: readonly Entry[] = [
  {
    key: 'construction-permits',
    zh: '建造執照（2026年）',
    en: 'Construction permits (2026)',
    path: 'construction-permits/metadata.json',
    coverage: (s) => string(s.coverageEnd),
    sourceUpdate: (s) => string(s.resourceUpdatedAt),
  },
  {
    key: 'rental-businesses',
    zh: '租賃住宅服務業業者名冊',
    en: 'Rental housing service businesses',
    path: 'rental-housing-service-businesses/metadata.json',
    coverage: (s) => string(s.coverageThrough),
    sourceUpdate: (s) => string(s.resourceUpdatedAt),
  },
  {
    key: 'urban-renewal-decision',
    zh: '都市更新查核快照（各來源期間不同）',
    en: 'Urban renewal evidence (mixed source periods)',
    path: 'urban-renewal-decision/snapshot.json',
    coverage: (s) => {
      const units = s.renewalUnits as Source | undefined;
      return units ? string(units.periodEnd) : null;
    },
    sourceUpdate: (s) => string(s.generatedAt),
  },
  {
    key: 'real-price',
    zh: '實價登錄摘要',
    en: 'Real-price registration summary',
    path: 'real-price-summary.json',
    coverage: (s) => string(s.latestDataPeriod),
    sourceUpdate: () => null,
  },
  {
    key: 'price-monthly',
    zh: '住宅價格月指數',
    en: 'Residential price monthly index',
    path: 'residential-price-monthly-index-summary.json',
    coverage: (s) => string(s.latestPeriod),
    sourceUpdate: () => null,
  },
  {
    key: 'price-quarterly',
    zh: '住宅價格季指數',
    en: 'Residential price quarterly index',
    path: 'residential-price-quarterly-index-summary.json',
    coverage: (s) => string(s.latestQuarterKey),
    sourceUpdate: () => null,
  },
  {
    key: 'quarterly-market',
    zh: '每季實價登錄動態分析',
    en: 'Quarterly market analysis',
    path: 'quarterly-market-summary.json',
    coverage: (s) => string(s.latestQuarter),
    sourceUpdate: () => null,
  },
  {
    key: 'rent',
    zh: '住宅租金指數',
    en: 'Residential rent index',
    path: 'residential-rent-index-summary.json',
    coverage: (s) => string(s.latestQuarterKey),
    sourceUpdate: () => null,
  },
  {
    key: 'office-rent',
    zh: '商辦租金指數',
    en: 'Commercial office rent index',
    path: 'commercial-office-rent-index-summary.json',
    coverage: (s) => string(s.latestPeriod),
    sourceUpdate: () => null,
  },
  {
    key: 'income',
    zh: '所得收入者每人所得',
    en: 'Income per earner',
    path: 'income-per-earner-by-district-year-summary.json',
    coverage: (s) => string(s.latestYear),
    sourceUpdate: () => null,
  },
  {
    key: 'annual-cpi',
    zh: '年度消費者物價指數',
    en: 'Annual consumer price index',
    path: 'consumer-price-basic-annual-index-summary.json',
    coverage: (s) => string(s.latestYear),
    sourceUpdate: () => null,
  },
  {
    key: 'monthly-cpi',
    zh: '消費者物價月指數',
    en: 'Consumer price monthly index',
    path: 'consumer-price-nature-monthly-index/metadata.json',
    coverage: (s) => string(s.latestPeriod),
    sourceUpdate: (s) => string(s.ingestedAt ?? s.metadataUpdatedAt),
  },
  {
    key: 'auction',
    zh: '地籍清理公告開標結果',
    en: 'Cadastral cleanup auction results',
    path: 'cadastral-cleanup-land-auction-results/metadata.json',
    coverage: (s) => string(s.resourceUpdatedAt),
    sourceUpdate: (s) => string(s.metadataUpdatedAt ?? s.ingestionTimestamp),
  },
  {
    key: 'mrt-land-development',
    zh: '臺北捷運土地開發作業',
    en: 'Taipei MRT land development',
    path: 'mrt-land-development/metadata.json',
    coverage: () => null,
    sourceUpdate: (s) => string(s.ingestionTimestamp),
  },
  {
    key: 'permits',
    zh: '建築使用執照',
    en: 'Building use permits',
    path: 'building-use-permits/summary.json',
    coverage: (s) => string(s.maxIssueDate),
    sourceUpdate: () => null,
  },
];

const string = (value: unknown) => (typeof value === 'string' || typeof value === 'number' ? String(value) : null);
