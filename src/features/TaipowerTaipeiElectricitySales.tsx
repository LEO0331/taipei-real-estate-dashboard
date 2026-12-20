import {
  type TaipowerTaipeiElectricitySalesRecord,
  type TaipowerTaipeiElectricitySalesSummary,
  type Language,
} from '../models';
import { useState, useEffect } from 'react';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { formatThousandKwh, formatKwh, formatPercent, colors } from './presentation';
import {
  ResponsiveContainer,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Line,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import { copy } from '../i18n';
import { loadRows, loadSummary } from './resources';
import { withData } from './withData';
function TaipowerTaipeiElectricitySales({
  records,
  summary,
  language,
}: {
  records: TaipowerTaipeiElectricitySalesRecord[];
  summary: TaipowerTaipeiElectricitySalesSummary;
  language: Language;
}) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const [year, setYear] = useState('');
  const [trend, setTrend] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const filtered = records.filter(
    (record) =>
      (!year || record.gregorianYear === Number(year) || record.rocYear === Number(year)) &&
      (!trend || record.totalElectricitySalesTrendDirection === trend) &&
      (!search ||
        `${record.periodRaw} ${record.rocYear} ${record.gregorianYear}`.toLowerCase().includes(search.toLowerCase())),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 25));
  const visible = filtered.slice((Math.min(page, pages) - 1) * 25, Math.min(page, pages) * 25);
  const latest = summary.latestRecord;
  const categoryBreakdown = latest
    ? [
        { name: label('電燈用電量', 'Lighting sales'), value: latest.lightingElectricitySalesThousandKwh },
        { name: label('電力用電量', 'Power sales'), value: latest.powerElectricitySalesThousandKwh },
      ]
    : [];
  useEffect(() => setPage(1), [year, trend, search]);
  return (
    <>
      <section className="section-intro">
        <h2>{label('台灣電力公司臺北市售電量', 'Taipower Taipei Electricity Sales')}</h2>
        <p>
          {label(
            '查詢臺北市年度售電量、用戶數與每用戶用電量，作為城市用電、住宅人口、公共設施需求與經濟活動長期趨勢參考。',
            'Explore annual Taipei electricity sales, customer counts, and per-user electricity use as long-term context for city electricity demand, housing and population, public infrastructure demand, and economic activity.',
          )}
        </p>
        <p className="notice">
          {label(
            '台灣電力公司臺北市售電量資料為臺北市年度統計資料，未提供地址、行政區或經緯度。本模組以時間序列、類別拆解、年度變化與資料表呈現，不建立地圖點位或行政區分布。資料不代表即時用電、個別用戶或建物用電、電價、停電風險、電網可靠度、碳排放量或能源效率評估。',
            'Taipower Taipei electricity sales data is annual citywide Taipei statistics and does not provide address, district, or coordinates. This module uses time series, category breakdowns, year-over-year changes, and tables without map points or district distributions. It does not represent realtime demand, individual or building-level use, prices, outage risk, grid reliability, emissions, or energy-efficiency assessment.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('最新年度', 'Latest year'), value: latest?.gregorianYear ?? '—' },
          { label: label('年度範圍', 'Year range'), value: `${summary.minGregorianYear}–${summary.maxGregorianYear}` },
          { label: label('紀錄數', 'Record count'), value: summary.totalRecords },
          {
            label: label('最新總用戶數', 'Latest total customers'),
            value: latest?.totalCustomerCount?.toLocaleString() ?? '—',
          },
          {
            label: label('最新總用電量', 'Latest total electricity sales'),
            value: formatThousandKwh(latest?.totalElectricitySalesThousandKwh, language),
          },
          {
            label: label('最新每用戶用電量', 'Latest per-customer use'),
            value: formatKwh(latest?.totalElectricityUsePerCustomerKwh, language),
          },
          {
            label: label('電燈用電占比', 'Lighting share'),
            value: formatPercent(summary.latestLightingShareOfTotalSales),
          },
          { label: label('電力用電占比', 'Power share'), value: formatPercent(summary.latestPowerShareOfTotalSales) },
          {
            label: label('平均總用電量', 'Average total sales'),
            value: formatThousandKwh(summary.averageTotalElectricitySalesThousandKwh, language),
          },
          {
            label: label('最新年度總用電量變化率', 'Latest YoY total sales change'),
            value: formatPercent(latest?.totalElectricitySalesYearOverYearPercentChange),
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection
          title={label('各西元年總用電量', 'Total Electricity Sales by Year')}
          note={label(
            '此圖僅整理年度售電量，不代表即時用電、電價、停電風險或碳排放。',
            'This chart organizes annual electricity sales only; it is not realtime demand, prices, outage risk, or emissions.',
          )}
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line
                dataKey="totalElectricitySalesThousandKwh"
                name={label('總用電量[千度]', 'Total sales [thousand kWh]')}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('各年度總用戶數', 'Total Customer Count by Year')}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line
                dataKey="totalCustomerCount"
                name={label('總用戶數', 'Total customers')}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('電燈與電力用電量', 'Lighting vs Power Sales')}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="lightingElectricitySalesThousandKwh"
                name={label('電燈用電量', 'Lighting sales')}
                stroke="#737d68"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="powerElectricitySalesThousandKwh"
                name={label('電力用電量', 'Power sales')}
                stroke="#c58a43"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('最新年度分類拆解', 'Latest Year Category Breakdown')}>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryBreakdown}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={105}
                label={({ name }) => name}
              >
                {categoryBreakdown.map((_, index) => (
                  <Cell key={index} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('每用戶用電量', 'Per-Customer Use')}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line
                dataKey="totalElectricityUsePerCustomerKwh"
                name={label('每用戶用電量[度]', 'Per-customer use [kWh]')}
                stroke="#775f86"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('總用電量年度變化', 'Electricity Sales YoY Change')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar
                dataKey="totalElectricitySalesYearOverYearChange"
                name={label('年度變化[千度]', 'YoY change [thousand kWh]')}
                fill="#408579"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{label('臺北市售電量資料表', 'Taipei Electricity Sales Data Table')}</h2>
        <details className="filters" open>
          <summary>{copy[language].filters}</summary>
          <div className="filter-grid">
            <label>
              <span>{label('年度', 'Year')}</span>
              <select value={year} onChange={(event) => setYear(event.target.value)}>
                <option value="">{label('全部年度', 'All years')}</option>
                {records.map((record) => (
                  <option key={record.id} value={record.gregorianYear}>
                    {record.gregorianYear}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('年度趨勢方向', 'YoY trend direction')}</span>
              <select value={trend} onChange={(event) => setTrend(event.target.value)}>
                <option value="">{label('全部', 'All')}</option>
                <option value="increase">{label('上升', 'Increase')}</option>
                <option value="decrease">{label('下降', 'Decrease')}</option>
                <option value="no_change">{label('持平', 'No change')}</option>
                <option value="first_record">{label('第一筆資料', 'First record')}</option>
              </select>
            </label>
            <label className="search-field">
              <span>{label('搜尋', 'Search')}</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={label('搜尋年度或統計期', 'Search year or period')}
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
                  label('民國年', 'ROC year'),
                  label('西元年', 'Gregorian year'),
                  label('總用戶數', 'Total customers'),
                  label('總用電量', 'Total electricity sales'),
                  label('每用戶用電量', 'Per-customer use'),
                  label('電燈用電量', 'Lighting sales'),
                  label('電力用電量', 'Power sales'),
                  label('電燈占比', 'Lighting share'),
                  label('電力占比', 'Power share'),
                  label('年度用電量變化', 'YoY sales change'),
                ].map((item) => (
                  <th key={item}>{item}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{record.rocYear}</td>
                  <td>{record.gregorianYear}</td>
                  <td>{record.totalCustomerCount?.toLocaleString() ?? '—'}</td>
                  <td>{formatThousandKwh(record.totalElectricitySalesThousandKwh, language)}</td>
                  <td>{formatKwh(record.totalElectricityUsePerCustomerKwh, language)}</td>
                  <td>{formatThousandKwh(record.lightingElectricitySalesThousandKwh, language)}</td>
                  <td>{formatThousandKwh(record.powerElectricitySalesThousandKwh, language)}</td>
                  <td>{formatPercent(record.lightingShareOfTotalSales)}</td>
                  <td>{formatPercent(record.powerShareOfTotalSales)}</td>
                  <td>{formatThousandKwh(record.totalElectricitySalesYearOverYearChange, language)}</td>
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
  const [electricityRecords, electricitySummary] = await Promise.all([
    loadRows<TaipowerTaipeiElectricitySalesRecord[]>('taipower-taipei-electricity-sales.json', signal),
    loadSummary<TaipowerTaipeiElectricitySalesSummary>('taipower-taipei-electricity-sales-summary.json', signal),
  ]);
  return { electricityRecords, electricitySummary };
}
export default withData(loadData, (data, language) => (
  <TaipowerTaipeiElectricitySales
    records={data.electricityRecords}
    summary={data.electricitySummary}
    language={language}
  />
));
