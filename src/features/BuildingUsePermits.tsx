import { loadJson, useDatasetRequest, type DatasetRequest, type RequestState } from './resources';
import {
  type BuildingUsePermitSummary,
  type Language,
  type BuildingUsePermitRecord,
  type BuildingUsePermitDetailRecord,
  DISTRICTS,
} from '../models';
import { copy } from '../i18n';
import { useState, useMemo } from 'react';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, LineChart, Line } from 'recharts';
import { districtLabel, formatNtd } from './presentation';
type PermitYearSummary = {
  year: number;
  recordCount: number;
  totalHouseholdCount: number;
  totalBuildingAreaSqm: number;
  totalCarParkingSpaces: number;
  totalMotorcycleParkingSpaces: number;
  medianAboveGroundFloors?: number;
  medianBuildingHeightM?: number;
};

type PermitDistrictSummary = {
  district: string;
  recordCount: number;
  totalHouseholdCount: number;
  totalBuildingAreaSqm: number;
  medianAboveGroundFloors?: number;
  medianBuildingHeightM?: number;
};

type PermitManifest = {
  chunks: Array<{ chunkType: 'by_year_district' | 'detail'; key: string; path: string; recordCount: number }>;
};

async function loadPermitOverview(signal: AbortSignal) {
  const [summary, years, districts, manifest, detailIndex] = await Promise.all([
    loadJson<BuildingUsePermitSummary>('building-use-permits/summary.json', signal),
    loadJson<PermitYearSummary[]>('building-use-permits/yearly-summary.json', signal),
    loadJson<PermitDistrictSummary[]>('building-use-permits/district-summary.json', signal),
    loadJson<PermitManifest>('building-use-permits/manifest.json', signal),
    loadJson<Record<string, string>>('building-use-permits/detail-index.json', signal),
  ]);
  if (
    !Number.isInteger(summary?.totalRecords) ||
    !Array.isArray(years) ||
    !years.length ||
    !years.every((row) => Number.isInteger(row.year) && row.recordCount > 0) ||
    !Array.isArray(districts) ||
    !Array.isArray(manifest?.chunks) ||
    !detailIndex ||
    years.reduce((sum, row) => sum + row.recordCount, 0) !== summary.totalRecords
  ) {
    throw new Error('Inconsistent use permit overview');
  }
  return { summary, years, districts, manifest, detailIndex };
}

function BuildingUsePermits({ language }: { language: Language }) {
  const t = copy[language];
  const overview = useDatasetRequest(loadPermitOverview);
  const data = overview.state.status === 'ready' ? overview.state.value : undefined;
  const [selectedYear, setSelectedYear] = useState('');
  const year = selectedYear || String(data?.years.at(-1)?.year ?? '');
  const [district, setDistrict] = useState('');
  const [search, setSearch] = useState('');
  const [construction, setConstruction] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState('');

  const yearRequest = useMemo<DatasetRequest<BuildingUsePermitRecord[]> | null>(() => {
    if (!data || !year) return null;
    return async (signal) => {
      const chunks = data.manifest.chunks.filter(
        (chunk) => chunk.chunkType === 'by_year_district' && chunk.key.startsWith(`${year}-`),
      );
      const rows = (
        await Promise.all(
          chunks.map(async (chunk) => {
            const records = await loadJson<BuildingUsePermitRecord[]>(`building-use-permits/${chunk.path}`, signal);
            if (
              !Array.isArray(records) ||
              records.length !== chunk.recordCount ||
              !records.every((row) => row.id && row.permitYearGregorian === Number(year))
            ) {
              throw new Error('Inconsistent use permit chunk');
            }
            return records;
          }),
        )
      ).flat();
      if (rows.length !== data.years.find((row) => row.year === Number(year))?.recordCount) {
        throw new Error('Incomplete use permit year');
      }
      return rows;
    };
  }, [year, data]);
  const table = useDatasetRequest(yearRequest);
  const records = table.state.status === 'ready' ? table.state.value : [];
  const detailRequest = useMemo<DatasetRequest<BuildingUsePermitDetailRecord> | null>(() => {
    if (!selectedId || !data) return null;
    return async (signal) => {
      const path = data.detailIndex[selectedId];
      if (!path) throw new Error('Missing use permit detail path');
      const items = await loadJson<BuildingUsePermitDetailRecord[]>(`building-use-permits/${path}`, signal);
      const item = items.find((row) => row.id === selectedId && row.permitYearGregorian === Number(year));
      if (!item || !Array.isArray(item.allAddresses)) throw new Error('Missing use permit detail');
      return item;
    };
  }, [selectedId, data, year]);
  const details = useDatasetRequest(detailRequest);
  const detail = selectedId && details.state.status === 'ready' ? details.state.value : undefined;
  const pending = (state: RequestState<unknown>, retry: () => void) =>
    state.status === 'failed' ? (
      <div role="alert">
        {language === 'zh' ? '無法載入使用執照資料。' : 'Unable to load use permit data.'}
        <button type="button" onClick={retry}>
          {language === 'zh' ? '重試' : 'Retry'}
        </button>
      </div>
    ) : (
      <p className="status" role="status">
        {t.loading}
      </p>
    );
  const resetResults = () => {
    setPage(1);
    setSelectedId('');
  };
  if (!data) return pending(overview.state, overview.retry);
  const { summary, years, districts } = data;
  const filtered = records.filter(
    (record) =>
      (!district || record.district === district) &&
      (!construction || record.constructionType === construction) &&
      (!search ||
        [
          record.permitNumber,
          record.primaryAddress,
          record.district,
          record.constructionTypeRaw,
          record.structureTypePrimary,
        ].some((value) => value?.toLocaleLowerCase().includes(search.toLocaleLowerCase()))),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 25));
  const visible = filtered.slice((page - 1) * 25, page * 25);
  return (
    <>
      <section className="section-intro">
        <h2>{t.buildingUsePermits}</h2>
        <p>{t.buildingUsePermitSubtitle}</p>
        <p className="notice">{t.buildingUsePermitDisclaimer}</p>
      </section>
      <MetricStrip
        items={[
          { label: t.usePermitRecordCount, value: summary.totalRecords.toLocaleString() },
          { label: t.dataYearRange, value: `${summary.minPermitYearGregorian}–${summary.maxPermitYearGregorian}` },
          { label: t.latestIssueDate, value: summary.maxIssueDate ?? '—' },
          { label: t.permitDistrictsCovered, value: summary.districtCount },
          { label: t.totalHouseholdCount, value: summary.totalHouseholdCount.toLocaleString() },
          { label: t.totalBuildingArea, value: `${Math.round(summary.totalBuildingAreaSqm).toLocaleString()} sqm` },
          { label: t.medianAboveGroundFloors, value: summary.medianAboveGroundFloors ?? '—' },
          {
            label: t.medianBuildingHeight,
            value: summary.medianBuildingHeightM ? `${summary.medianBuildingHeightM} m` : '—',
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={t.usePermitRecordsByYear} note={t.buildingUsePermitChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={years}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="recordCount" name={t.recordCount} fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.householdCountByPermitYear} note={t.buildingUsePermitChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={years}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line
                dataKey="totalHouseholdCount"
                name={t.totalHouseholdCount}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.usePermitRecordsByDistrict} note={t.buildingUsePermitChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={districts}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="district" angle={-35} textAnchor="end" height={72} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="recordCount" name={t.recordCount} fill="#737d68" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.householdCountByDistrict} note={t.buildingUsePermitChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={districts}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="district" angle={-35} textAnchor="end" height={72} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalHouseholdCount" name={t.totalHouseholdCount} fill="#c58a43" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{t.permitTable}</h2>
        <details className="filters" open>
          <summary>{t.filters}</summary>
          <div className="filter-grid">
            <label>
              <span>{t.permitYear}</span>
              <select
                value={year}
                onChange={(event) => {
                  resetResults();
                  setSelectedYear(event.target.value);
                }}
              >
                {years.map((item) => (
                  <option key={item.year} value={item.year}>
                    {item.year}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{t.district}</span>
              <select
                value={district}
                onChange={(event) => {
                  resetResults();
                  setDistrict(event.target.value);
                }}
              >
                <option value="">{t.allDistricts}</option>
                {DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {districtLabel(item, language)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{t.constructionType}</span>
              <select
                value={construction}
                onChange={(event) => {
                  resetResults();
                  setConstruction(event.target.value);
                }}
              >
                <option value="">{t.allTypes}</option>
                <option value="new_construction">{t.newConstruction}</option>
                <option value="addition">{t.addition}</option>
                <option value="repair">{t.repair}</option>
                <option value="reconstruction">{t.reconstruction}</option>
              </select>
            </label>
            <label className="search-field">
              <span>{language === 'zh' ? '搜尋' : 'Search'}</span>
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  resetResults();
                  setSearch(event.target.value);
                }}
                placeholder={t.buildingUsePermitSearchPlaceholder}
              />
            </label>
          </div>
        </details>
        {table.state.status !== 'ready' ? (
          pending(table.state, table.retry)
        ) : (
          <>
            <p className="table-count">
              {filtered.length.toLocaleString()} {t.recordCount}
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    {[
                      t.permitYear,
                      t.permitNumber,
                      t.issueDate,
                      t.district,
                      t.primaryAddress,
                      t.constructionType,
                      t.structureType,
                      t.aboveGroundFloors,
                      t.householdCount,
                    ].map((label) => (
                      <th key={label}>{label}</th>
                    ))}
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {visible.map((record) => (
                    <tr key={record.id}>
                      <td>{record.permitYearGregorian}</td>
                      <td>{record.permitNumber}</td>
                      <td>{record.issueDate}</td>
                      <td>{districtLabel(record.district, language)}</td>
                      <td>{record.primaryAddress}</td>
                      <td>{record.constructionTypeRaw}</td>
                      <td>{record.structureTypePrimary}</td>
                      <td>{record.buildingInfo?.aboveGroundFloors}</td>
                      <td>{record.buildingInfo?.householdCount}</td>
                      <td>
                        <button className="link-button" onClick={() => setSelectedId(record.id)}>
                          {language === 'zh' ? '明細' : 'Details'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav className="pagination">
              <button
                disabled={page === 1}
                onClick={() => {
                  setSelectedId('');
                  setPage((value) => value - 1);
                }}
              >
                {t.previous}
              </button>
              <span>
                {t.page} {page} / {pages}
              </span>
              <button
                disabled={page === pages}
                onClick={() => {
                  setSelectedId('');
                  setPage((value) => value + 1);
                }}
              >
                {t.next}
              </button>
            </nav>
          </>
        )}
      </section>
      {selectedId && !detail && pending(details.state, details.retry)}
      {detail && (
        <section className="analysis-list">
          <h2>{detail.permitNumber}</h2>
          <p className="notice">{t.buildingUsePermitDetailNotice}</p>
          <dl className="detail-list">
            <div>
              <dt>{t.primaryAddress}</dt>
              <dd>{detail.allAddresses.join('；')}</dd>
            </div>
            <div>
              <dt>{t.structureType}</dt>
              <dd>{detail.structureTypeRaw}</dd>
            </div>
            <div>
              <dt>{t.projectCostNtd}</dt>
              <dd>{formatNtd(detail.projectCostNtd, language)}</dd>
            </div>
            <div>
              <dt>{t.remarksCount}</dt>
              <dd>{detail.remarksCount}</dd>
            </div>
          </dl>
        </section>
      )}
    </>
  );
}
export default BuildingUsePermits;
