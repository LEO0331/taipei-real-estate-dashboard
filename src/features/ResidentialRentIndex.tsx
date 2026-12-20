import { type Language, type ResidentialRentIndexRecord, type ResidentialRentIndexSummary } from '../models';
import { copy } from '../i18n';
import { useState, useMemo, useEffect } from 'react';
import { filterRentIndexRecords } from '../dashboard';
import { rentCategoryLabel, formatSourcePercent, formatRentUnit } from './presentation';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import {
  ResponsiveContainer,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Line,
  BarChart,
  Bar,
} from 'recharts';
import { loadRows, loadSummary } from './resources';
import { withData } from './withData';
function ResidentialRentIndex({ data, language }: { data: Awaited<ReturnType<typeof loadData>>; language: Language }) {
  const t = copy[language];
  const [category, setCategory] = useState('');
  const [year, setYear] = useState('');
  const [quarter, setQuarter] = useState('');
  const [hasChange, setHasChange] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const records = data.rentIndexRecords;
  const filtered = useMemo(
    () => filterRentIndexRecords(records, { category, year, quarter, hasQuarterlyChangeRate: hasChange, search }),
    [records, category, year, quarter, hasChange, search],
  );
  useEffect(() => setPage(1), [filtered]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const latest = data.rentIndexSummary.latestByCategory;
  const citywide = latest.find((item) => item.rentIndexCategory === 'citywide');
  const elevator = latest.find((item) => item.rentIndexCategory === 'elevator_building');
  const apartment = latest.find((item) => item.rentIndexCategory === 'apartment');
  const latestByPrice = [...latest]
    .filter((item) => item.standardRentUnitPriceNtdPerPingMonthly !== undefined)
    .sort((a, b) => (b.standardRentUnitPriceNtdPerPingMonthly ?? 0) - (a.standardRentUnitPriceNtdPerPingMonthly ?? 0));
  const lineData = data.rentIndexSummary.byQuarter.map((row) => ({
    ...row,
    elevatorBuildingSpread:
      row.elevatorBuildingStandardRentUnitPrice !== undefined && row.apartmentStandardRentUnitPrice !== undefined
        ? row.elevatorBuildingStandardRentUnitPrice - row.apartmentStandardRentUnitPrice
        : undefined,
    rentIndexSpread:
      row.elevatorBuildingRentIndex !== undefined && row.apartmentRentIndex !== undefined
        ? row.elevatorBuildingRentIndex - row.apartmentRentIndex
        : undefined,
  }));
  const changeData = [
    ...new Set(records.map((record) => record.quarterKey).filter((value): value is string => !!value)),
  ]
    .sort()
    .map((quarterKey) => {
      const items = records.filter((record) => record.quarterKey === quarterKey);
      const byType = new Map(items.map((record) => [record.rentIndexCategory, record]));
      return {
        quarterKey,
        citywideChange: byType.get('citywide')?.quarterlyChangeRatePercent,
        elevatorBuildingChange: byType.get('elevator_building')?.quarterlyChangeRatePercent,
        apartmentChange: byType.get('apartment')?.quarterlyChangeRatePercent,
      };
    });
  const latestChart = latest.map((item) => ({
    ...item,
    categoryLabel: rentCategoryLabel(item.rentIndexCategory, language),
  }));
  return (
    <>
      <section className="section-intro">
        <h2>{t.residentialRentIndex}</h2>
        <p>{t.rentIndexSubtitle}</p>
        <p className="notice">{t.rentIndexDisclaimer}</p>
      </section>
      <MetricStrip
        items={[
          { label: t.latestQuarterRent, value: data.rentIndexSummary.latestQuarterKey ?? '—' },
          { label: t.citywideRentIndex, value: citywide?.quarterlyRentIndex?.toFixed(2) ?? '—' },
          { label: t.citywideQuarterlyChange, value: formatSourcePercent(citywide?.quarterlyChangeRatePercent) },
          {
            label: t.citywideStandardRentUnitPrice,
            value: formatRentUnit(citywide?.standardRentUnitPriceNtdPerPingMonthly, language),
          },
          {
            label: t.elevatorBuildingStandardRentUnitPrice,
            value: formatRentUnit(elevator?.standardRentUnitPriceNtdPerPingMonthly, language),
          },
          {
            label: t.apartmentStandardRentUnitPrice,
            value: formatRentUnit(apartment?.standardRentUnitPriceNtdPerPingMonthly, language),
          },
          {
            label: t.highestStandardRentCategory,
            value: latestByPrice[0] ? rentCategoryLabel(latestByPrice[0].rentIndexCategory, language) : '—',
          },
          {
            label: t.lowestStandardRentCategory,
            value: latestByPrice.at(-1) ? rentCategoryLabel(latestByPrice.at(-1)!.rentIndexCategory, language) : '—',
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={t.rentIndexOverTimeByCategory}>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="quarterKey" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="citywideRentIndex"
                name={rentCategoryLabel('citywide', language)}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="elevatorBuildingRentIndex"
                name={rentCategoryLabel('elevator_building', language)}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="apartmentRentIndex"
                name={rentCategoryLabel('apartment', language)}
                stroke="#737d68"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.standardRentUnitPriceOverTimeByCategory}>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="quarterKey" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="citywideStandardRentUnitPrice"
                name={rentCategoryLabel('citywide', language)}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="elevatorBuildingStandardRentUnitPrice"
                name={rentCategoryLabel('elevator_building', language)}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="apartmentStandardRentUnitPrice"
                name={rentCategoryLabel('apartment', language)}
                stroke="#737d68"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.quarterlyChangeRateOverTimeByCategory}>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={changeData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="quarterKey" />
              <YAxis unit="%" />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="citywideChange"
                name={rentCategoryLabel('citywide', language)}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="elevatorBuildingChange"
                name={rentCategoryLabel('elevator_building', language)}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="apartmentChange"
                name={rentCategoryLabel('apartment', language)}
                stroke="#737d68"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.latestRentIndexByCategory}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={latestChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="categoryLabel" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="quarterlyRentIndex" name={t.quarterlyRentIndex} fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.latestStandardRentUnitPriceByCategory}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={latestChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="categoryLabel" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar
                dataKey="standardRentUnitPriceNtdPerPingMonthly"
                name={t.standardRentUnitPriceNtdPerPingMonthly}
                fill="#356f9d"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.yoyRentIndexChangeByCategory}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={latestChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="categoryLabel" />
              <YAxis unit="%" />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar
                dataKey="yearOverYearRentIndexChangePercent"
                name={t.yearOverYearRentIndexChangePercent}
                fill="#737d68"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.yoyStandardRentUnitPriceChangeByCategory}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={latestChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="categoryLabel" />
              <YAxis unit="%" />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar
                dataKey="yearOverYearStandardRentUnitPriceChangePercent"
                name={t.yearOverYearStandardRentUnitPriceChangePercent}
                fill="#775f86"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection
          title={t.categorySpreadOverTime}
          note={
            language === 'zh'
              ? '左右軸分別顯示標準租金單價差與租金指數差。'
              : 'Left and right axes separate standard rent unit-price spread and rent-index spread.'
          }
        >
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="quarterKey" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                yAxisId="left"
                dataKey="elevatorBuildingSpread"
                name={`${rentCategoryLabel('elevator_building', language)} - ${rentCategoryLabel('apartment', language)} ${t.standardRentUnitPriceUnit}`}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
              <Line
                yAxisId="right"
                dataKey="rentIndexSpread"
                name={`${rentCategoryLabel('elevator_building', language)} - ${rentCategoryLabel('apartment', language)} ${t.quarterlyRentIndex}`}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{t.rentIndexTable}</h2>
        <RentIndexFilters
          language={language}
          records={records}
          category={category}
          setCategory={setCategory}
          year={year}
          setYear={setYear}
          quarter={quarter}
          setQuarter={setQuarter}
          hasChange={hasChange}
          setHasChange={setHasChange}
          search={search}
          setSearch={setSearch}
        />
        <p className="table-count">
          {filtered.length.toLocaleString()} {language === 'zh' ? '筆紀錄' : 'records'}
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  t.rentIndexCategory,
                  t.periodRaw,
                  t.year,
                  t.quarter,
                  t.quarterlyRentIndex,
                  t.quarterlyChangeRatePercent,
                  t.standardRentUnitPriceNtdPerPingMonthly,
                  t.yearOverYearRentIndexChangePercent,
                ].map((label) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{rentCategoryLabel(record.rentIndexCategory, language)}</td>
                  <td>{record.periodRaw}</td>
                  <td>{record.year ?? '—'}</td>
                  <td>{record.quarter ? `Q${record.quarter}` : '—'}</td>
                  <td>{record.quarterlyRentIndex?.toFixed(2) ?? '—'}</td>
                  <td>{formatSourcePercent(record.quarterlyChangeRatePercent)}</td>
                  <td>{formatRentUnit(record.standardRentUnitPriceNtdPerPingMonthly, language)}</td>
                  <td>{formatSourcePercent(record.yearOverYearRentIndexChangePercent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <nav className="pagination" aria-label="Pagination">
          <button disabled={page === 1} onClick={() => setPage((value) => value - 1)}>
            {t.previous}
          </button>
          <span>
            {t.page} {page} / {pages}
          </span>
          <button disabled={page === pages} onClick={() => setPage((value) => value + 1)}>
            {t.next}
          </button>
        </nav>
      </section>
    </>
  );
}

function RentIndexFilters({
  language,
  records,
  category,
  setCategory,
  year,
  setYear,
  quarter,
  setQuarter,
  hasChange,
  setHasChange,
  search,
  setSearch,
}: {
  language: Language;
  records: ResidentialRentIndexRecord[];
  category: string;
  setCategory: (value: string) => void;
  year: string;
  setYear: (value: string) => void;
  quarter: string;
  setQuarter: (value: string) => void;
  hasChange: boolean;
  setHasChange: (value: boolean) => void;
  search: string;
  setSearch: (value: string) => void;
}) {
  const t = copy[language];
  const years = [...new Set(records.map((record) => record.year).filter((value): value is number => !!value))].sort();
  const categories = [...new Set(records.map((record) => record.rentIndexCategory))];
  return (
    <details className="filters" open>
      <summary>{t.tableFilters}</summary>
      <div className="filter-grid rent-filter-grid">
        <label>
          <span>{t.rentIndexCategory}</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">{t.allTypes}</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {rentCategoryLabel(item, language)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{t.year}</span>
          <select value={year} onChange={(event) => setYear(event.target.value)}>
            <option value="">{language === 'zh' ? '全部年份' : 'All years'}</option>
            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{t.quarter}</span>
          <select value={quarter} onChange={(event) => setQuarter(event.target.value)}>
            <option value="">{language === 'zh' ? '全部季度' : 'All quarters'}</option>
            {[1, 2, 3, 4].map((item) => (
              <option key={item} value={item}>
                Q{item}
              </option>
            ))}
          </select>
        </label>
        <label className="checkbox-field">
          <input type="checkbox" checked={hasChange} onChange={(event) => setHasChange(event.target.checked)} />{' '}
          <span>{t.hasQuarterlyChangeRate}</span>
        </label>
        <label className="search-field">
          <span>{language === 'zh' ? '搜尋' : 'Search'}</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.rentIndexSearchPlaceholder}
            type="search"
          />
        </label>
      </div>
    </details>
  );
}
async function loadData(signal: AbortSignal) {
  const [rentIndexRecords, rentIndexSummary] = await Promise.all([
    loadRows<ResidentialRentIndexRecord[]>('residential-rent-index-records.json', signal),
    loadSummary<ResidentialRentIndexSummary>('residential-rent-index-summary.json', signal),
  ]);
  return { rentIndexRecords, rentIndexSummary };
}
export default withData(loadData, (data, language) => <ResidentialRentIndex data={data} language={language} />);
