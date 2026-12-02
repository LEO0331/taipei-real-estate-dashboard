export type ConstructionPermitRecord = {
  id: string;
  permitNumber: string;
  permitYearRaw: string;
  issueDateRaw: string;
  issueDate: string;
  district: string | null;
  constructionTypeRaw: string;
  structureTypeRaw: string;
  zoningRaw: string;
  addresses: string[];
  landSections: string[];
  floorDescriptions: string[];
  constructionDeadlineRaw: string;
  buildingCount: number | null;
  blockCount: number | null;
  aboveGroundFloors: number | null;
  undergroundFloors: number | null;
  householdCount: number | null;
  buildingAreaSqm: number | null;
  arcadeSiteAreaSqm: number | null;
  otherSiteAreaSqm: number | null;
  projectCostNtd: number | null;
  sourceRaw: Record<string, string | string[]>;
};

export type ConstructionPermitMetadata = {
  title: string;
  datasetId: string;
  resourceId: string;
  sourceUrl: string;
  resourceUrl: string;
  sourceAgency: string;
  resourceUpdatedAt: string;
  metadataUpdatedAt: string;
  retrievedAt: string;
  sha256: string;
  catalogueSha256: string;
  rawPath: string;
  rawBytes: number;
  recordCount: number;
  coverageStart: string;
  coverageEnd: string;
};

export type ConstructionPermitSummary = {
  totalRecords: number;
  minIssueDate: string;
  maxIssueDate: string;
  totalHouseholds: number;
  totalBuildingAreaSqm: number;
  byMonth: { month: string; count: number }[];
  byDistrict: { district: string; count: number }[];
  byConstructionType: { type: string; count: number }[];
  quality: Record<string, number>;
};
