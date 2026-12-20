import { type Language, type CommercialOfficeRentIndexRecord, type CommercialOfficeRentIndexSummary } from '../models';
import { copy } from '../i18n';
import { useState, useMemo, useEffect } from 'react';
import { filterCommercialRentIndexRecords } from '../dashboard';
import { commercialRentCategoryLabel, formatSourcePercent, formatRentUnit } from './presentation';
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
function CommercialOfficeRentIndex({
  data,
  language,
}: {
  data: Awaited<ReturnType<typeof loadData>>;
  language: Language;
}) {
  const t = copy[language];
  const [category, setCategory] = useState('');
  const [year, setYear] = useState('');
  const [quarter, setQuarter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const records = data.commercialRentRecords;
  const filtered = useMemo(
    () => filterCommercialRentIndexRecords(records, { category, year, quarter, search }),
    [records, category, year, quarter, search],
  );
  useEffect(() => setPage(1), [filtered]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const latest = data.commercialRentSummary.latestByCategory;
  const citywide = latest.find((item) => item.category === 'citywide');
  const majorRoad = latest.find((item) => item.category === 'major_roads');
  const highestIndex = [...latest].sort((a, b) => (b.quarterlyIndex ?? 0) - (a.quarterlyIndex ?? 0))[0];
  const years = [...new Set(records.map((record) => record.year))].sort();
  const categories = [...new Set(records.map((record) => record.category))];
  const lineData = data.commercialRentSummary.byPeriod;
  const latestChart = latest.map((item) => ({
    ...item,
    categoryLabel: commercialRentCategoryLabel(item.category, language),
  }));
  const changeData = [...new Set(records.map((record) => record.period))].sort().map((period) => {
    const byType = new Map(
      records.filter((record) => record.period === period).map((record) => [record.category, record]),
    );
    return {
      period,
      citywideChange: byType.get('citywide')?.quarterlyChangePercent,
      majorRoadChange: byType.get('major_roads')?.quarterlyChangePercent,
    };
  });

  return (
    <>
      <section className="section-intro">
        <h2>{t.commercialOfficeRentIndex}</h2>
        <p>{t.commercialOfficeRentSubtitle}</p>
        <p className="notice">{t.commercialOfficeRentDisclaimer}</p>
        <p className="notice">{t.commercialOfficeRentLocationNotice}</p>
      </section>
      <MetricStrip
        items={[
          { label: t.latestPeriod, value: data.commercialRentSummary.latestPeriod ?? '—' },
          { label: t.indexCategoryCount, value: data.commercialRentSummary.categoryCount },
          { label: t.citywideLatestQuarterlyIndex, value: citywide?.quarterlyIndex?.toFixed(2) ?? '—' },
          { label: t.citywideQuarterlyChange, value: formatSourcePercent(citywide?.quarterlyChangePercent) },
          {
            label: t.citywideStandardRentUnitPrice,
            value: formatRentUnit(citywide?.standardRentNtdPerPingPerMonth, language),
          },
          { label: t.majorRoadLatestQuarterlyIndex, value: majorRoad?.quarterlyIndex?.toFixed(2) ?? '—' },
          { label: t.majorRoadQuarterlyChange, value: formatSourcePercent(majorRoad?.quarterlyChangePercent) },
          {
            label: t.majorRoadStandardRentUnitPrice,
            value: formatRentUnit(majorRoad?.standardRentNtdPerPingPerMonth, language),
          },
          {
            label: t.majorRoadRentPremium,
            value: `${formatRentUnit(data.commercialRentSummary.latestMajorRoadPremium?.rentGapNtdPerPingPerMonth, language)} / ${formatSourcePercent(data.commercialRentSummary.latestMajorRoadPremium?.rentGapPercent)}`,
          },
          {
            label: t.highestQuarterlyIndexCategory,
            value: highestIndex ? commercialRentCategoryLabel(highestIndex.category, language) : '—',
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={t.quarterlyRentIndexByCategory} note={t.commercialOfficeRentIndexChartNotice}>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="citywideQuarterlyIndex"
                name={commercialRentCategoryLabel('citywide', language)}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="majorRoadQuarterlyIndex"
                name={commercialRentCategoryLabel('major_roads', language)}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.quarterlyChangeRateByCategory} note={t.commercialOfficeRentIndexChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={changeData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" />
              <YAxis unit="%" />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="citywideChange"
                name={commercialRentCategoryLabel('citywide', language)}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="majorRoadChange"
                name={commercialRentCategoryLabel('major_roads', language)}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.standardRentUnitPriceByCategory} note={t.commercialOfficeRentIndexChartNotice}>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="citywideStandardRentNtdPerPingPerMonth"
                name={commercialRentCategoryLabel('citywide', language)}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="majorRoadStandardRentNtdPerPingPerMonth"
                name={commercialRentCategoryLabel('major_roads', language)}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.majorRoadPremiumOverCitywideRent} note={t.commercialOfficeRentIndexChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line
                dataKey="rentGapNtdPerPingPerMonth"
                name={t.majorRoadRentPremium}
                stroke="#775f86"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.latestCategoryComparison} note={t.commercialOfficeRentIndexChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={latestChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="categoryLabel" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="quarterlyIndex" name={t.quarterlyIndex} fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.standardRentUnitPriceByCategory} note={t.commercialOfficeRentIndexChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={latestChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="categoryLabel" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="standardRentNtdPerPingPerMonth" name={t.standardRentNtdPerPingPerMonth} fill="#356f9d" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{t.officeRentTable}</h2>
        <details className="filters" open>
          <summary>{t.tableFilters}</summary>
          <div className="filter-grid">
            <label>
              <span>{t.category}</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">{t.allTypes}</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {commercialRentCategoryLabel(item, language)}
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
            <label className="search-field">
              <span>{language === 'zh' ? '搜尋' : 'Search'}</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.commercialOfficeRentSearchPlaceholder}
                type="search"
              />
            </label>
          </div>
        </details>
        <p className="table-count">
          {filtered.length.toLocaleString()} {language === 'zh' ? '筆紀錄' : 'records'}
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  t.period,
                  t.category,
                  t.quarterlyIndex,
                  t.quarterlyChangePercent,
                  t.standardRentNtdPerPingPerMonth,
                  t.yearOverYearRentIndexChangePercent,
                  t.majorRoadRentPremium,
                ].map((label) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{record.period}</td>
                  <td>{commercialRentCategoryLabel(record.category, language)}</td>
                  <td>{record.quarterlyIndex?.toFixed(2) ?? '—'}</td>
                  <td>{formatSourcePercent(record.quarterlyChangePercent)}</td>
                  <td>{formatRentUnit(record.standardRentNtdPerPingPerMonth, language)}</td>
                  <td>{formatSourcePercent(record.yearOverYearQuarterlyIndexChangePercent)}</td>
                  <td>{formatRentUnit(record.rentGapNtdPerPingPerMonth, language)}</td>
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
async function loadData(signal: AbortSignal) {
  const [commercialRentRecords, commercialRentSummary] = await Promise.all([
    loadRows<CommercialOfficeRentIndexRecord[]>('commercial-office-rent-index-records.json', signal),
    loadSummary<CommercialOfficeRentIndexSummary>('commercial-office-rent-index-summary.json', signal),
  ]);
  return { commercialRentRecords, commercialRentSummary };
}
export default withData(loadData, (data, language) => <CommercialOfficeRentIndex data={data} language={language} />);
