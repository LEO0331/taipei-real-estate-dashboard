type DataFile = `${string}.json`;
export type NavigationCategory = 'market' | 'land' | 'city' | 'services' | 'tools';
export type LocalizedText = { zh: string; en: string };
type ModuleDefinition = {
  tab: number;
  category: NavigationCategory;
  label: LocalizedText;
  keywords: readonly string[];
  precache: readonly DataFile[];
  runtime: readonly DataFile[];
};
export const navigationCategories: Record<NavigationCategory, LocalizedText & { description: LocalizedText }> = {
  market: {
    zh: '\u5e02\u5834\u89c0\u5bdf',
    en: 'Market insights',
    description: {
      zh: '\u623f\u50f9\u3001\u79df\u91d1\u8207\u4ea4\u6613\u8da8\u52e2',
      en: 'Prices, rents, and transaction trends',
    },
  },
  land: {
    zh: '\u571f\u5730\u8207\u958b\u767c',
    en: 'Land & development',
    description: {
      zh: '\u571f\u5730\u50f9\u503c\u3001\u7ba1\u5236\u8207\u958b\u767c\u7ba1\u7406',
      en: 'Land values, controls, and development administration',
    },
  },
  city: {
    zh: '\u5c45\u4f4f\u8207\u57ce\u5e02',
    en: 'Housing & city',
    description: {
      zh: '\u5c45\u4f4f\u3001\u4eba\u53e3\u8207\u57ce\u5e02\u751f\u6d3b\u8108\u7d61',
      en: 'Housing, population, and urban context',
    },
  },
  services: {
    zh: '\u670d\u52d9\u8207\u516c\u5171\u7d00\u9304',
    en: 'Services & public records',
    description: {
      zh: '\u5c08\u696d\u670d\u52d9\u3001\u516c\u5171\u8cc7\u7522\u8207\u5de5\u7a0b\u7d00\u9304',
      en: 'Professional services, public assets, and project records',
    },
  },
  tools: {
    zh: '\u8cc7\u6599\u5de5\u5177',
    en: 'Data tools',
    description: {
      zh: '\u8cc7\u6599\u67e5\u8a62\u3001\u65b9\u6cd5\u8207\u66f4\u65b0\u72c0\u614b',
      en: 'Tables, methodology, and data status',
    },
  },
};
// Each static input has one owner. Shared views can reuse another tab’s inputs.
export const dashboardModules = [
  {
    tab: 46,
    category: 'land',
    label: { zh: '老舊建築與都市更新決策分析', en: 'Aging Buildings & Urban Renewal Decision Support' },
    keywords: ['urban renewal', 'aging', 'evidence', 'review', '老屋', '都更', '查核'],
    precache: ['urban-renewal-decision/snapshot.json'],
    runtime: [],
  },
  {
    tab: 0,
    category: 'market',
    label: { zh: '\u5e02\u5834\u7e3d\u89bd', en: 'Market Overview' },
    keywords: ['overview', 'market'],
    precache: ['real-price-summary.json', 'real-price-records.json'],
    runtime: [],
  },
  {
    tab: 1,
    category: 'market',
    label: { zh: '\u623f\u50f9\u6708\u6307\u6578', en: 'Monthly Price' },
    keywords: ['price', 'monthly'],
    precache: [
      'residential-price-monthly-index-records.json',
      'residential-price-monthly-index-summary.json',
      'residential-price-monthly-index-category-series.json',
    ],
    runtime: [],
  },
  {
    tab: 2,
    category: 'market',
    label: { zh: '\u623f\u50f9\u5b63\u6307\u6578', en: 'Quarterly Price' },
    keywords: ['price', 'quarterly'],
    precache: [
      'residential-price-quarterly-index-records.json',
      'residential-price-quarterly-index-summary.json',
      'residential-price-quarterly-index-latest.json',
    ],
    runtime: [],
  },
  {
    tab: 3,
    category: 'market',
    label: { zh: '\u4f4f\u5b85\u79df\u91d1', en: 'Residential Rent' },
    keywords: ['rent', 'housing'],
    precache: ['residential-rent-index-records.json', 'residential-rent-index-summary.json'],
    runtime: [],
  },
  {
    tab: 4,
    category: 'market',
    label: { zh: '\u5546\u8fa6\u79df\u91d1', en: 'Office Rent' },
    keywords: ['office', 'rent'],
    precache: [
      'commercial-office-rent-index-records.json',
      'commercial-office-rent-index-summary.json',
      'commercial-office-rent-index-category-series.json',
    ],
    runtime: [],
  },
  {
    tab: 5,
    category: 'market',
    label: { zh: '\u884c\u653f\u5340\u6bd4\u8f03', en: 'District Comparison' },
    keywords: ['district', 'comparison'],
    precache: ['district-comparison-summary.json'],
    runtime: [],
  },
  {
    tab: 6,
    category: 'market',
    label: { zh: '\u6bcf\u5b63\u52d5\u614b', en: 'Quarterly Analysis' },
    keywords: ['transactions', 'quarterly'],
    precache: ['quarterly-market-analysis.json', 'quarterly-market-summary.json'],
    runtime: [],
  },
  {
    tab: 7,
    category: 'land',
    label: { zh: '\u4f7f\u7528\u57f7\u7167', en: 'Use Permits' },
    keywords: ['building', 'permit'],
    precache: [
      'building-use-permits/manifest.json',
      'building-use-permits/summary.json',
      'building-use-permits/yearly-summary.json',
      'building-use-permits/district-summary.json',
      'building-use-permits/construction-type-summary.json',
      'building-use-permits/structure-type-summary.json',
      'building-use-permits/zoning-summary.json',
      'building-use-permits/parking-summary.json',
    ],
    runtime: ['building-use-permits/detail-index.json'],
  },
  {
    tab: 47,
    category: 'land',
    label: { zh: '建造執照', en: 'Construction Permits' },
    keywords: ['construction', 'building permit', 'development activity', '建造執照', '建照'],
    precache: [
      'construction-permits/metadata.json',
      'construction-permits/summary.json',
      'construction-permits/records.json',
    ],
    runtime: [],
  },
  {
    tab: 8,
    category: 'land',
    label: { zh: '\u571f\u5730\u73fe\u503c', en: 'Land Value' },
    keywords: ['land', 'assessed value'],
    precache: [
      'land-parcel-assessed-value-records.json',
      'land-parcel-assessed-value-summary.json',
      'land-parcel-assessed-value-district-year-summary.json',
    ],
    runtime: [],
  },
  {
    tab: 9,
    category: 'land',
    label: { zh: '\u571f\u5730\u4f7f\u7528\u7ba1\u5236', en: 'Land Use Control' },
    keywords: ['zoning', 'control'],
    precache: ['land-use-zoning-control-summary.json', 'land-use-zoning-control-summary-stats.json'],
    runtime: [],
  },
  {
    tab: 10,
    category: 'land',
    label: { zh: '\u5730\u50f9\u7a05\u7d1a\u8ddd', en: 'Land Value Tax' },
    keywords: ['tax', 'bracket'],
    precache: ['land-value-tax-progressive-brackets.json', 'land-value-tax-progressive-bracket-summary.json'],
    runtime: [],
  },
  {
    tab: 30,
    category: 'land',
    label: { zh: '\u516c\u544a\u5fb5\u6536\u6e05\u518a', en: 'Land Expropriation Registry' },
    keywords: ['expropriation', 'registry'],
    precache: [
      'announced-land-expropriation-registry/records.json',
      'announced-land-expropriation-registry/summary.json',
    ],
    runtime: [],
  },
  {
    tab: 31,
    category: 'land',
    label: { zh: '\u5e02\u5730\u91cd\u5283\u6a19\u552e\u6210\u679c', en: 'Land Readjustment Sale Results' },
    keywords: ['readjustment', 'sale'],
    precache: ['land-readjustment-sale-results/records.json'],
    runtime: [],
  },
  {
    tab: 32,
    category: 'land',
    label: { zh: '\u7533\u5831\u5730\u50f9', en: 'Declared Land Values' },
    keywords: ['declared', 'land value'],
    precache: ['declared-land-value-records/records.json'],
    runtime: [],
  },
  {
    tab: 33,
    category: 'land',
    label: { zh: '\u5f81\u6536\u88dc\u511f\u8cbb\u4fdd\u7ba1', en: 'Expropriation Compensation Custody' },
    keywords: ['expropriation', 'custody'],
    precache: ['general-expropriation-compensation-custody/records.json'],
    runtime: [],
  },
  {
    tab: 40,
    category: 'land',
    label: { zh: '\u90fd\u5e02\u66f4\u65b0\u76f8\u95dc\u6cd5\u898f', en: 'Urban Renewal Regulations' },
    keywords: ['urban renewal', 'regulations', 'legal reference'],
    precache: [
      'urban-renewal-regulations/records.json',
      'urban-renewal-regulations/summary.json',
      'urban-renewal-regulations/metadata.json',
    ],
    runtime: [],
  },
  {
    tab: 41,
    category: 'services',
    label: {
      zh: '\u81fa\u5317\u5e02\u5e02\u6709\u8ca1\u7522\u7e3d\u76ee\u9304',
      en: 'Taipei Municipal Property Portfolio',
    },
    keywords: ['municipal property', 'public assets', 'portfolio'],
    precache: [
      'municipal-property-portfolio/records.json',
      'municipal-property-portfolio/summary.json',
      'municipal-property-portfolio/metadata.json',
    ],
    runtime: [],
  },
  {
    tab: 42,
    category: 'market',
    label: {
      zh: '\u81fa\u5317\u5e02\u571f\u6728\u5de5\u7a0b\u7269\u50f9\u6307\u6578',
      en: 'Taipei Civil Engineering Price Index',
    },
    keywords: ['construction costs', 'civil engineering', 'price index'],
    precache: [
      'civil-engineering-price-index/records.json',
      'civil-engineering-price-index/summary.json',
      'civil-engineering-price-index/metadata.json',
    ],
    runtime: [],
  },
  {
    tab: 43,
    category: 'city',
    label: { zh: '\u4f4e\u6536\u5165\u6236\u751f\u6d3b\u6276\u52a9', en: 'Low-Income Household Living Assistance' },
    keywords: ['low income', 'living assistance', 'social welfare'],
    precache: [
      'low-income-household-living-assistance/records.json',
      'low-income-household-living-assistance/summary.json',
      'low-income-household-living-assistance/metadata.json',
    ],
    runtime: [],
  },
  {
    tab: 44,
    category: 'market',
    label: { zh: '\u6377\u904b\u806f\u958b\u6a19\u552e', en: 'MRT Joint Development Auctions' },
    keywords: ['mrt', 'joint development', 'auction', 'reserve price'],
    precache: [
      'mrt-joint-development-auction-properties/records.json',
      'mrt-joint-development-auction-properties/summary.json',
      'mrt-joint-development-auction-properties/metadata.json',
    ],
    runtime: [],
  },
  {
    tab: 45,
    category: 'land',
    label: { zh: '\u6377\u904b\u571f\u5730\u958b\u767c', en: 'MRT Land Development' },
    keywords: ['mrt', 'metro', 'land development', 'development status', '捷運', '土地開發'],
    precache: [
      'mrt-land-development/records.json',
      'mrt-land-development/summary.json',
      'mrt-land-development/metadata.json',
    ],
    runtime: [],
  },
  {
    tab: 36,
    category: 'land',
    label: { zh: '\u5730\u7c4d\u6e05\u7406\u50f9\u91d1\u4fdd\u7ba1', en: 'Cadastral Clearing Sale Proceeds' },
    keywords: ['cadastral', 'clearing'],
    precache: [
      'cadastral-clearing-sale-proceeds-custody/records.public.json',
      'cadastral-clearing-sale-proceeds-custody/metadata.json',
    ],
    runtime: [],
  },
  {
    tab: 38,
    category: 'land',
    label: { zh: '\u5730\u7c4d\u6e05\u7406\u958b\u6a19\u7d50\u679c', en: 'Cadastral Cleanup Auction Results' },
    keywords: ['cadastral', 'auction'],
    precache: [
      'cadastral-cleanup-land-auction-results/records.json',
      'cadastral-cleanup-land-auction-results/metadata.json',
    ],
    runtime: [],
  },
  {
    tab: 11,
    category: 'city',
    label: { zh: '\u6240\u5f97\u6536\u5165', en: 'Income' },
    keywords: ['income', 'earnings'],
    precache: [
      'income-per-earner-by-district-year-records.json',
      'income-per-earner-by-district-year-summary.json',
      'income-per-earner-by-district-year-latest.json',
    ],
    runtime: [],
  },
  {
    tab: 12,
    category: 'city',
    label: { zh: '\u6d88\u8cbb\u8005\u7269\u50f9', en: 'Consumer Prices' },
    keywords: ['consumer', 'cpi'],
    precache: [
      'consumer-price-basic-annual-index.json',
      'consumer-price-basic-annual-index-summary.json',
      'consumer-price-basic-annual-index-latest.json',
    ],
    runtime: [],
  },
  {
    tab: 13,
    category: 'city',
    label: { zh: '\u7528\u96fb\u91cf', en: 'Electricity Sales' },
    keywords: ['electricity', 'power'],
    precache: ['taipower-taipei-electricity-sales.json', 'taipower-taipei-electricity-sales-summary.json'],
    runtime: [],
  },
  {
    tab: 17,
    category: 'city',
    label: { zh: '\u793e\u6703\u4f4f\u5b85\u5de5\u7a0b\u9032\u5ea6', en: 'Social Housing Progress' },
    keywords: ['social housing', 'construction'],
    precache: [],
    runtime: ['social-housing-construction-progress/records.json', 'social-housing-construction-progress/summary.json'],
  },
  {
    tab: 20,
    category: 'city',
    label: { zh: '\u4eba\u53e3\u5e74\u9f61\u8cc7\u6599', en: 'Demographic Context' },
    keywords: ['population', 'demographic'],
    precache: ['population-district-summary.json'],
    runtime: [],
  },
  {
    tab: 24,
    category: 'city',
    label: { zh: '\u79df\u8cc3\u4f4f\u5b85\u670d\u52d9\u696d\u8005', en: 'Rental Housing Service Businesses' },
    keywords: ['rental', 'housing service'],
    precache: [
      'rental-housing-service-businesses/records.json',
      'rental-housing-service-businesses/summary.json',
      'rental-housing-service-businesses/metadata.json',
    ],
    runtime: [],
  },
  {
    tab: 35,
    category: 'city',
    label: {
      zh: '\u57f7\u696d\u79df\u8cc3\u4f4f\u5b85\u670d\u52d9\u696d\u8005',
      en: 'Active Rental Housing Service Providers',
    },
    keywords: ['active', 'rental'],
    precache: ['active-rental-housing-service-providers/records.json'],
    runtime: [],
  },
  {
    tab: 14,
    category: 'services',
    label: { zh: '\u52d5\u7522\u8cea\u501f', en: 'Pledge Loans' },
    keywords: ['pledge', 'loan'],
    precache: [
      'movable-property-pledge-business-records.json',
      'movable-property-pledge-business-summary.json',
      'movable-property-pledge-business-annual-summary.json',
    ],
    runtime: [],
  },
  {
    tab: 15,
    category: 'services',
    label: { zh: '\u52d5\u7522\u64d4\u4fdd', en: 'Movable Collateral' },
    keywords: ['collateral', 'secured transaction'],
    precache: [
      'movable-property-secured-transaction-records.json',
      'movable-property-secured-transaction-summary.json',
      'movable-property-secured-transaction-latest.json',
    ],
    runtime: [],
  },
  {
    tab: 16,
    category: 'services',
    label: { zh: '\u4e0d\u52d5\u7522\u7d93\u7d00\u696d\u88c1\u7f70', en: 'Broker Penalties' },
    keywords: ['broker', 'penalty'],
    precache: ['real-estate-broker-penalties/records.json', 'real-estate-broker-penalties/summary.json'],
    runtime: [],
  },
  {
    tab: 18,
    category: 'services',
    label: {
      zh: '\u5e02\u6709\u9592\u7f6e\u623f\u5730\u51fa\u79df\u62db\u6a19',
      en: 'Municipal Idle Property Lease Tenders',
    },
    keywords: ['municipal', 'lease'],
    precache: [
      'municipal-idle-property-lease-tenders/records.json',
      'municipal-idle-property-lease-tenders/summary.json',
    ],
    runtime: [],
  },
  {
    tab: 19,
    category: 'services',
    label: { zh: '\u4fc3\u53c3\u6848\u4ef6\u7c3d\u7d04\u6982\u6cc1', en: 'Public-Private Partnership Contracts' },
    keywords: ['ppp', 'contract'],
    precache: [
      'public-private-partnership-contracts/records.json',
      'public-private-partnership-contracts/summary.json',
    ],
    runtime: [],
  },
  {
    tab: 23,
    category: 'services',
    label: { zh: '市有公用土地清冊', en: 'Municipal Public-Use Land Inventory' },
    keywords: ['municipal', 'public land'],
    precache: ['municipal-public-land-inventory/summary.json'],
    runtime: ['municipal-public-land-inventory/records.json'],
  },
  {
    tab: 25,
    category: 'services',
    label: {
      zh: '\u516c\u5171\u5de5\u7a0b\u5353\u8d8a\u734e\u5f97\u734e\u5de5\u7a0b',
      en: 'Public Works Excellence Award Projects',
    },
    keywords: ['public works', 'award'],
    precache: ['public-works-excellence-award-projects/records.json'],
    runtime: [],
  },
  {
    tab: 26,
    category: 'services',
    label: { zh: '\u6377\u904b\u806f\u5408\u958b\u767c\u79df\u91d1', en: 'MRT Joint Development Rents' },
    keywords: ['mrt', 'joint development'],
    precache: ['mrt-joint-development-rents/records.json', 'mrt-joint-development-rents/summary.json'],
    runtime: [],
  },
  {
    tab: 27,
    category: 'services',
    label: { zh: '\u4e0d\u52d5\u7522\u7d93\u7d00\u696d\u540d\u518a', en: 'Brokerage Business Directory' },
    keywords: ['brokerage', 'directory'],
    precache: [
      'real-estate-brokerage-business-directory/records.json',
      'real-estate-brokerage-business-directory/summary.json',
    ],
    runtime: [],
  },
  {
    tab: 28,
    category: 'services',
    label: { zh: '\u4e0d\u52d5\u7522\u6d88\u8cbb\u722d\u8b70', en: 'Consumer Disputes' },
    keywords: ['consumer', 'dispute'],
    precache: ['real-estate-consumer-disputes/records.json', 'real-estate-consumer-disputes/summary.json'],
    runtime: [],
  },
  {
    tab: 29,
    category: 'services',
    label: { zh: '\u4e0d\u52d5\u7522\u4f30\u50f9\u5e2b\u540d\u518a', en: 'Real Estate Appraisers' },
    keywords: ['appraiser', 'directory'],
    precache: ['real-estate-appraiser-directory/records.json', 'real-estate-appraiser-directory/summary.json'],
    runtime: [],
  },
  {
    tab: 37,
    category: 'services',
    label: { zh: '\u6377\u904b\u5de5\u7a0b\u5927\u4e8b\u8a18', en: 'Metro Engineering Milestones' },
    keywords: ['metro', 'milestone'],
    precache: ['metro-engineering-milestones/records.json', 'metro-engineering-milestones/metadata.json'],
    runtime: [],
  },
  {
    tab: 21,
    category: 'tools',
    label: { zh: '\u8cc7\u6599\u8868', en: 'Data Table' },
    keywords: ['table', 'records'],
    precache: [],
    runtime: [],
  },
  {
    tab: 22,
    category: 'tools',
    label: { zh: '\u8cc7\u6599\u8207\u65b9\u6cd5', en: 'Data Notes' },
    keywords: ['method', 'source'],
    precache: [],
    runtime: [],
  },
  {
    tab: 34,
    category: 'tools',
    label: { zh: '\u53f0\u5317\u5e02\u6d88\u8cbb\u8005\u7269\u50f9\u8da8\u52e2', en: 'Taipei Consumer Price Trends' },
    keywords: ['consumer', 'prices'],
    precache: ['consumer-price-nature-monthly-index/records.json', 'consumer-price-nature-monthly-index/metadata.json'],
    runtime: [],
  },
  {
    tab: 39,
    category: 'tools',
    label: { zh: '\u8cc7\u6599\u72c0\u614b\u8207\u66f4\u65b0', en: 'Data Status & Coverage' },
    keywords: ['freshness', 'coverage', 'update'],
    precache: ['conversion-report.json'],
    runtime: [],
  },
] as const satisfies readonly ModuleDefinition[];
export type DashboardModule = (typeof dashboardModules)[number];
export type TabId = DashboardModule['tab'];
export function isTabId(value: unknown): value is TabId {
  return dashboardModules.some((entry) => entry.tab === value);
}
export type DatasetPath = DashboardModule['precache'][number] | DashboardModule['runtime'][number];
export const precachePaths = dashboardModules.flatMap((entry): readonly DatasetPath[] => entry.precache);
export const requiredPaths = [
  ...precachePaths,
  ...dashboardModules.flatMap((entry): readonly DatasetPath[] => entry.runtime),
].sort();
