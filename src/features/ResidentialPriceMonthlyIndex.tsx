import {
  type Language,
  type ResidentialPriceMonthlyIndexRecord,
  type ResidentialPriceMonthlyIndexSummary,
} from '../models';
import { copy } from '../i18n';
import { useState, useMemo, useEffect } from 'react';
import { filterPriceIndexRecords } from '../dashboard';
import { priceCategoryLabel, formatSourcePercent, formatWan } from './presentation';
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
function ResidentialPriceMonthlyIndex({
  data,
  language,
}: {
  data: Awaited<ReturnType<typeof loadData>>;
  language: Language;
}) {
  const t = copy[language];
  const [category, setCategory] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const records = data.priceIndexRecords;
  const filtered = useMemo(
    () => filterPriceIndexRecords(records, { category, year, month, search }),
    [records, category, year, month, search],
  );
  useEffect(() => setPage(1), [filtered]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
  const latest = data.priceIndexSummary.latestByCategory;
  const citywide = latest.find((item) => item.category === 'citywide');
  const highestIndex = [...latest].sort((a, b) => (b.monthlyIndex ?? 0) - (a.monthlyIndex ?? 0))[0];
  const highestUnitPrice = [...latest].sort(
    (a, b) => (b.standardUnitPriceTenThousandNtdPerPing ?? 0) - (a.standardUnitPriceTenThousandNtdPerPing ?? 0),
  )[0];
  const years = [...new Set(records.map((record) => record.year))].sort();
  const categories = [...new Set(records.map((record) => record.category))];
  const lineData = data.priceIndexSummary.byPeriod;
  const citywideTrend = records.filter((record) => record.category === 'citywide');
  const latestChart = latest.map((item) => ({ ...item, categoryLabel: priceCategoryLabel(item.category, language) }));

  return (
    <>
      <section className="section-intro">
        <h2>{t.residentialPriceMonthlyIndex}</h2>
        <p>{t.priceIndexSubtitle}</p>
        <p className="notice">{t.priceIndexDisclaimer}</p>
      </section>
      <MetricStrip
        items={[
          { label: t.latestPeriod, value: data.priceIndexSummary.latestPeriod ?? '—' },
          { label: t.indexCategoryCount, value: data.priceIndexSummary.categoryCount },
          { label: t.citywideLatestMonthlyIndex, value: citywide?.monthlyIndex?.toFixed(2) ?? '—' },
          { label: t.citywideMonthlyIndexChange, value: formatSourcePercent(citywide?.monthlyIndexChangePercent) },
          {
            label: t.citywideYoyIndexChange,
            value: formatSourcePercent(citywide?.yearOverYearMonthlyIndexChangePercent),
          },
          {
            label: t.citywideStandardTotalPrice,
            value: formatWan(
              citywide?.standardTotalPriceTenThousandNtd,
              language,
              language === 'zh' ? '萬元' : 'NTD 10k',
            ),
          },
          {
            label: t.citywideStandardUnitPrice,
            value: formatWan(
              citywide?.standardUnitPriceTenThousandNtdPerPing,
              language,
              language === 'zh' ? '萬元/坪' : 'NTD 10k / ping',
            ),
          },
          {
            label: t.highestMonthlyIndexCategory,
            value: highestIndex ? priceCategoryLabel(highestIndex.category, language) : '—',
          },
          {
            label: t.highestStandardUnitPriceCategory,
            value: highestUnitPrice ? priceCategoryLabel(highestUnitPrice.category, language) : '—',
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={t.monthlyIndexByCategory} note={t.residentialPriceIndexChartNotice}>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="citywideMonthlyIndex"
                name={priceCategoryLabel('citywide', language)}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="citywideApartmentMonthlyIndex"
                name={priceCategoryLabel('citywide_apartment', language)}
                stroke="#737d68"
                strokeWidth={2}
                dot={false}
              />
              <Line
                dataKey="citywideBuildingMonthlyIndex"
                name={priceCategoryLabel('citywide_building', language)}
                stroke="#356f9d"
                strokeWidth={2}
                dot={false}
              />
              <Line
                dataKey="citywideSmallUnitMonthlyIndex"
                name={priceCategoryLabel('citywide_small_unit', language)}
                stroke="#c58a43"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.monthlyIndexMovingAverages} note={t.residentialPriceIndexChartNotice}>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={citywideTrend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line dataKey="monthlyIndex" name={t.monthlyIndex} stroke="#b24738" strokeWidth={3} dot={false} />
              <Line
                dataKey="threeMonthMovingAverageIndex"
                name={t.threeMonthMovingAverageIndex}
                stroke="#356f9d"
                strokeWidth={2}
                dot={false}
              />
              <Line
                dataKey="sixMonthMovingAverageIndex"
                name={t.sixMonthMovingAverageIndex}
                stroke="#737d68"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.citywideMonthlyIndexChangeRate} note={t.residentialPriceIndexChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={citywideTrend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" />
              <YAxis unit="%" />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line
                dataKey="monthlyIndexChangePercent"
                name={t.monthlyIndexChangePercent}
                stroke="#775f86"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.latestCategoryComparison} note={t.residentialPriceIndexChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={latestChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="categoryLabel" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="monthlyIndex" name={t.monthlyIndex} fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.standardTotalPriceByCategory} note={t.residentialPriceIndexChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={latestChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="categoryLabel" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar
                dataKey="standardTotalPriceTenThousandNtd"
                name={t.standardTotalPriceTenThousandNtd}
                fill="#356f9d"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.standardUnitPriceByCategory} note={t.residentialPriceIndexChartNotice}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={latestChart}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="categoryLabel" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar
                dataKey="standardUnitPriceTenThousandNtdPerPing"
                name={t.standardUnitPriceTenThousandNtdPerPing}
                fill="#737d68"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{t.priceIndexTable}</h2>
        <details className="filters" open>
          <summary>{t.tableFilters}</summary>
          <div className="filter-grid">
            <label>
              <span>{t.category}</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">{t.allTypes}</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {priceCategoryLabel(item, language)}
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
              <span>{language === 'zh' ? '月份' : 'Month'}</span>
              <select value={month} onChange={(event) => setMonth(event.target.value)}>
                <option value="">{language === 'zh' ? '全部月份' : 'All months'}</option>
                {Array.from({ length: 12 }, (_, index) => index + 1).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="search-field">
              <span>{language === 'zh' ? '搜尋' : 'Search'}</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.residentialPriceIndexSearchPlaceholder}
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
                  t.monthlyIndex,
                  t.threeMonthMovingAverageIndex,
                  t.sixMonthMovingAverageIndex,
                  t.monthlyIndexChangePercent,
                  t.standardTotalPriceTenThousandNtd,
                  t.standardUnitPriceTenThousandNtdPerPing,
                ].map((label) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{record.period}</td>
                  <td>{priceCategoryLabel(record.category, language)}</td>
                  <td>{record.monthlyIndex?.toFixed(2) ?? '—'}</td>
                  <td>{record.threeMonthMovingAverageIndex?.toFixed(2) ?? '—'}</td>
                  <td>{record.sixMonthMovingAverageIndex?.toFixed(2) ?? '—'}</td>
                  <td>{formatSourcePercent(record.monthlyIndexChangePercent)}</td>
                  <td>
                    {formatWan(
                      record.standardTotalPriceTenThousandNtd,
                      language,
                      language === 'zh' ? '萬元' : 'NTD 10k',
                    )}
                  </td>
                  <td>
                    {formatWan(
                      record.standardUnitPriceTenThousandNtdPerPing,
                      language,
                      language === 'zh' ? '萬元/坪' : 'NTD 10k / ping',
                    )}
                  </td>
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
  const [priceIndexRecords, priceIndexSummary] = await Promise.all([
    loadRows<ResidentialPriceMonthlyIndexRecord[]>('residential-price-monthly-index-records.json', signal),
    loadSummary<ResidentialPriceMonthlyIndexSummary>('residential-price-monthly-index-summary.json', signal),
  ]);
  return { priceIndexRecords, priceIndexSummary };
}
export default withData(loadData, (data, language) => <ResidentialPriceMonthlyIndex data={data} language={language} />);
