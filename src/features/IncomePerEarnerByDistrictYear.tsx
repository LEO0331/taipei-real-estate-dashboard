import {
  type IncomePerEarnerByDistrictYearRecord,
  type IncomePerEarnerByDistrictYearSummary,
  type Language,
  DISTRICTS,
} from '../models';
import { useState, useEffect } from 'react';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { formatNtd, districtLabel, colors, formatSourcePercent } from './presentation';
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
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { loadRows, loadSummary } from './resources';
import { withData } from './withData';
function IncomePerEarnerByDistrictYear({
  records,
  summary,
  latest,
  language,
}: {
  records: IncomePerEarnerByDistrictYearRecord[];
  summary: IncomePerEarnerByDistrictYearSummary;
  latest: IncomePerEarnerByDistrictYearRecord[];
  language: Language;
}) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const [year, setYear] = useState(String(summary.latestYear ?? ''));
  const [district, setDistrict] = useState('');
  const [includeAverage, setIncludeAverage] = useState(true);
  const [minTotal, setMinTotal] = useState('');
  const [maxTotal, setMaxTotal] = useState('');
  const [minDisposable, setMinDisposable] = useState('');
  const [maxDisposable, setMaxDisposable] = useState('');
  const [minEarners, setMinEarners] = useState('');
  const [maxEarners, setMaxEarners] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const years = [...new Set(records.map((record) => record.dataYear))].sort((a, b) => b - a);
  const inRange = (value: number | undefined, min: string, max: string) =>
    (min === '' || (value ?? -Infinity) >= Number(min)) && (max === '' || (value ?? Infinity) <= Number(max));
  const filtered = records.filter(
    (record) =>
      (!year || record.dataYear === Number(year)) &&
      (includeAverage || !record.isCityAverage) &&
      (!district || record.district === district) &&
      inRange(record.totalIncomeNtd, minTotal, maxTotal) &&
      inRange(record.disposableIncomeNtd, minDisposable, maxDisposable) &&
      inRange(record.incomeEarnerCount, minEarners, maxEarners) &&
      (!search ||
        `${record.dataYear} ${record.districtRaw} ${record.districtNormalized}`
          .toLowerCase()
          .includes(search.toLowerCase())),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 25));
  const visible = filtered.slice((Math.min(page, pages) - 1) * 25, Math.min(page, pages) * 25);
  const latestDistricts = latest
    .filter((record) => !record.isCityAverage)
    .sort((a, b) => (b.disposableIncomeNtd ?? 0) - (a.disposableIncomeNtd ?? 0));
  const cityTrend = summary.byYear.map((item) => ({ ...item, year: item.dataYear }));
  const top = summary.latestYearDistrictRanking[0];
  const low = summary.byYear.at(-1)?.lowestDistrictByDisposableIncome;
  useEffect(
    () => setPage(1),
    [year, district, includeAverage, minTotal, maxTotal, minDisposable, maxDisposable, minEarners, maxEarners, search],
  );
  return (
    <>
      <section className="section-intro">
        <h2>{label('所得收入者每人所得', 'Income per Earner by District and Year')}</h2>
        <p>
          {label(
            '整理臺北市主計處行政區別年度所得資料，觀察每位所得收入者所得收入總計、可支配所得、非消費支出與所得組成，作為負擔能力與社會經濟背景。',
            'Explore annual district-level income per earner, disposable income, non-consumption expenditure, and income composition as affordability and socioeconomic context.',
          )}
        </p>
        <p className="notice">
          {label(
            '本資料僅供社會經濟與負擔能力背景觀察，不代表個別所得、稅務判斷、購屋能力認定、房價估值、投資建議、貸款建議、財務建議或市場預測。資料未提供地址或經緯度，本模組不建立精確地圖點位。',
            'This data is socioeconomic and affordability context only. It does not represent individual income, tax judgment, purchase capacity, price appraisal, investment advice, lending advice, financial advice, or market prediction. The source has no addresses or coordinates, so this module does not create exact map points.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('最新年度', 'Latest year'), value: summary.latestYear ?? '—' },
          { label: label('涵蓋行政區', 'Districts covered'), value: summary.districtCount },
          {
            label: label('總平均所得收入', 'City average total income'),
            value: formatNtd(summary.latestCityAverage?.totalIncomeNtd, language),
          },
          {
            label: label('總平均可支配所得', 'City average disposable income'),
            value: formatNtd(summary.latestCityAverage?.disposableIncomeNtd, language),
          },
          { label: label('可支配所得最高', 'Top disposable income'), value: districtLabel(top?.district, language) },
          { label: label('可支配所得最低', 'Lowest disposable income'), value: districtLabel(low, language) },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={label('總平均所得與可支配所得趨勢', 'City Average Total and Disposable Income Trend')}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={cityTrend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" />
              <YAxis tickFormatter={(value) => `${Math.round(value / 10000)}萬`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="cityAverageTotalIncomeNtd"
                name={label('所得收入總計', 'Total income')}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="cityAverageDisposableIncomeNtd"
                name={label('可支配所得', 'Disposable income')}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('最新年度行政區可支配所得', 'Latest Disposable Income by District')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={latestDistricts}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="district"
                angle={-35}
                textAnchor="end"
                height={72}
                tickFormatter={(value) => districtLabel(value, language)}
              />
              <YAxis tickFormatter={(value) => `${Math.round(value / 10000)}萬`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="disposableIncomeNtd" name={label('可支配所得', 'Disposable income')} fill="#737d68" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('最新年度所得收入總計', 'Latest Total Income by District')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={latestDistricts}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="district"
                angle={-35}
                textAnchor="end"
                height={72}
                tickFormatter={(value) => districtLabel(value, language)}
              />
              <YAxis tickFormatter={(value) => `${Math.round(value / 10000)}萬`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalIncomeNtd" name={label('所得收入總計', 'Total income')} fill="#c58a43" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('總平均所得組成', 'City Average Income Composition')}>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Tooltip content={<ChartTooltip language={language} />} />
              <Pie
                data={summary.latestIncomeComposition.map((item) => ({
                  ...item,
                  name: label(item.labelZh, item.labelEn),
                }))}
                dataKey="valueNtd"
                nameKey="name"
                innerRadius={62}
                outerRadius={104}
              >
                {summary.latestIncomeComposition.map((item, index) => (
                  <Cell key={item.key} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{label('所得收入資料表', 'Income Table')}</h2>
        <details className="filters" open>
          <summary>{label('篩選條件', 'Filters')}</summary>
          <div className="filter-grid">
            <label>
              <span>{label('年度', 'Year')}</span>
              <select value={year} onChange={(event) => setYear(event.target.value)}>
                <option value="">{label('全部年度', 'All years')}</option>
                {years.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('行政區', 'District')}</span>
              <select value={district} onChange={(event) => setDistrict(event.target.value)}>
                <option value="">{label('全部行政區', 'All districts')}</option>
                {DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {districtLabel(item, language)}
                  </option>
                ))}
              </select>
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={includeAverage}
                onChange={(event) => setIncludeAverage(event.target.checked)}
              />{' '}
              <span>{label('包含總平均', 'Include city average')}</span>
            </label>
            <label>
              <span>{label('所得收入範圍', 'Total income range')}</span>
              <input
                type="number"
                value={minTotal}
                onChange={(event) => setMinTotal(event.target.value)}
                placeholder={label('最小', 'Min')}
              />
            </label>
            <label>
              <span>&nbsp;</span>
              <input
                type="number"
                value={maxTotal}
                onChange={(event) => setMaxTotal(event.target.value)}
                placeholder={label('最大', 'Max')}
              />
            </label>
            <label>
              <span>{label('可支配所得範圍', 'Disposable income range')}</span>
              <input
                type="number"
                value={minDisposable}
                onChange={(event) => setMinDisposable(event.target.value)}
                placeholder={label('最小', 'Min')}
              />
            </label>
            <label>
              <span>&nbsp;</span>
              <input
                type="number"
                value={maxDisposable}
                onChange={(event) => setMaxDisposable(event.target.value)}
                placeholder={label('最大', 'Max')}
              />
            </label>
            <label>
              <span>{label('所得收入者人數', 'Income earner count')}</span>
              <input
                type="number"
                value={minEarners}
                onChange={(event) => setMinEarners(event.target.value)}
                placeholder={label('最小', 'Min')}
              />
            </label>
            <label>
              <span>&nbsp;</span>
              <input
                type="number"
                value={maxEarners}
                onChange={(event) => setMaxEarners(event.target.value)}
                placeholder={label('最大', 'Max')}
              />
            </label>
            <label className="search-field">
              <span>{label('搜尋', 'Search')}</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={label('搜尋年度或行政區', 'Search year or district')}
                type="search"
              />
            </label>
          </div>
        </details>
        <p className="table-count">
          {filtered.length.toLocaleString()} {label('筆紀錄', 'records')}
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  label('年度', 'Year'),
                  label('行政區', 'District'),
                  label('所得收入者人數', 'Income earners'),
                  label('所得收入總計', 'Total income'),
                  label('可支配所得', 'Disposable income'),
                  label('非消費支出', 'Non-consumption expenditure'),
                  label('受僱報酬占比', 'Employee compensation share'),
                  label('可支配所得排名', 'Disposable rank'),
                  label('年變動率', 'YoY change'),
                ].map((item) => (
                  <th key={item}>{item}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{record.dataYear}</td>
                  <th>
                    {record.isCityAverage ? label('總平均', 'City average') : districtLabel(record.district, language)}
                  </th>
                  <td>{record.incomeEarnerCount?.toLocaleString() ?? '—'}</td>
                  <td>{formatNtd(record.totalIncomeNtd, language)}</td>
                  <td>{formatNtd(record.disposableIncomeNtd, language)}</td>
                  <td>{formatNtd(record.nonConsumptionExpenditureNtd, language)}</td>
                  <td>{formatSourcePercent(record.employeeCompensationSharePercent)}</td>
                  <td>{record.disposableIncomeRank ?? '—'}</td>
                  <td>{formatSourcePercent(record.yearOverYearDisposableIncomeChangePercent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <nav className="pagination">
          <button disabled={page === 1} onClick={() => setPage((value) => value - 1)}>
            {label('上一頁', 'Previous')}
          </button>
          <span>
            {label('頁', 'Page')} {Math.min(page, pages)} / {pages}
          </span>
          <button disabled={page === pages} onClick={() => setPage((value) => value + 1)}>
            {label('下一頁', 'Next')}
          </button>
        </nav>
      </section>
    </>
  );
}
async function loadData(signal: AbortSignal) {
  const [incomeRecords, incomeSummary, incomeLatest] = await Promise.all([
    loadRows<IncomePerEarnerByDistrictYearRecord[]>('income-per-earner-by-district-year-records.json', signal),
    loadSummary<IncomePerEarnerByDistrictYearSummary>('income-per-earner-by-district-year-summary.json', signal),
    loadRows<IncomePerEarnerByDistrictYearRecord[]>('income-per-earner-by-district-year-latest.json', signal),
  ]);
  return { incomeRecords, incomeSummary, incomeLatest };
}
export default withData(loadData, (data, language) => (
  <IncomePerEarnerByDistrictYear
    records={data.incomeRecords}
    summary={data.incomeSummary}
    latest={data.incomeLatest}
    language={language}
  />
));
