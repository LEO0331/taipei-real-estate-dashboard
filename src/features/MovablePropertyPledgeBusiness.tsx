import {
  type MovablePropertyPledgeItemCategory,
  type Language,
  type MovablePropertyPledgeBusinessRecord,
  type MovablePropertyPledgeBusinessSummary,
} from '../models';
import { useState, useEffect } from 'react';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { formatNtd, formatSourcePercent } from './presentation';
import { ResponsiveContainer, LineChart, CartesianGrid, XAxis, YAxis, Tooltip, Line, BarChart, Bar } from 'recharts';
import { loadRows, loadSummary } from './resources';
import { withData } from './withData';
const pledgeItemLabel = (category: MovablePropertyPledgeItemCategory, language: Language) =>
  ({
    total: { zh: '合計', en: 'Total' },
    gold_jewelry: { zh: '黃金珠寶', en: 'Gold and jewelry' },
    watches: { zh: '鐘錶', en: 'Watches' },
    motorcycle: { zh: '機車', en: 'Motorcycle' },
    other: { zh: '其他', en: 'Other' },
    unknown: { zh: '未分類', en: 'Unknown' },
  })[category][language];

function MovablePropertyPledgeBusiness({
  records,
  summary,
  language,
}: {
  records: MovablePropertyPledgeBusinessRecord[];
  summary: MovablePropertyPledgeBusinessSummary;
  language: Language;
}) {
  const zh = language === 'zh';
  const label = (zhText: string, enText: string) => (zh ? zhText : enText);
  const [year, setYear] = useState(String(summary.latestYear ?? ''));
  const [branch, setBranch] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [search, setSearch] = useState('');
  const [minCases, setMinCases] = useState('');
  const [maxCases, setMaxCases] = useState('');
  const [minPrincipal, setMinPrincipal] = useState('');
  const [maxPrincipal, setMaxPrincipal] = useState('');
  const [minInterest, setMinInterest] = useState('');
  const [maxInterest, setMaxInterest] = useState('');
  const [minSale, setMinSale] = useState('');
  const [maxSale, setMaxSale] = useState('');
  const [page, setPage] = useState(1);
  const years = summary.byYear.map((item) => item.dataYear);
  const branches = [
    ...new Set(records.map((record) => record.branchName).filter((value): value is string => !!value)),
  ].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
  const categories = [...new Set(records.map((record) => record.itemCategory))];
  const inRange = (value: number | undefined, min: string, max: string) =>
    (!min || (value ?? -Infinity) >= Number(min)) && (!max || (value ?? Infinity) <= Number(max));
  const filtered = records.filter(
    (record) =>
      (!year || record.dataYear === Number(year)) &&
      (!branch || record.branchName === branch) &&
      (!itemCategory || record.itemCategory === itemCategory) &&
      inRange(record.annualPledgeCaseCount, minCases, maxCases) &&
      inRange(record.annualPledgePrincipalNtd, minPrincipal, maxPrincipal) &&
      inRange(record.cashInterestIncomeNtd, minInterest, maxInterest) &&
      inRange(record.annualSaleTotalNtd, minSale, maxSale) &&
      (!search ||
        [record.dataYear, record.branchName, record.itemRaw, record.sourceResourceName].some((value) =>
          String(value ?? '')
            .toLocaleLowerCase()
            .includes(search.toLocaleLowerCase()),
        )),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 20));
  const visible = filtered.slice((page - 1) * 20, page * 20);
  useEffect(
    () => setPage(1),
    [
      year,
      branch,
      itemCategory,
      search,
      minCases,
      maxCases,
      minPrincipal,
      maxPrincipal,
      minInterest,
      maxInterest,
      minSale,
      maxSale,
    ],
  );
  const latest = summary.latestAnnualSummary;
  return (
    <>
      <section className="section-intro">
        <h2>{label('動產質借處營業概況', 'Movable Property Pledge Business Statistics')}</h2>
        <p>
          {label(
            '整理臺北市動產質借處年度營運統計，依年度、分處別與項目觀察質借件數、本金、利息收入與變賣金額等社會經濟背景指標。',
            'Explore annual Taipei movable-property pledge office operating statistics by year, branch, and item category, including pledge-loan case counts, principal amounts, interest income, and sale amounts as socioeconomic background indicators.',
          )}
        </p>
        <p className="notice">
          {label(
            '本資料僅供社會經濟背景觀察，不代表不動產價格、租金、房貸壓力、個人信用狀況、貧窮程度、投資訊號、政策成效或未來市場預測，也不應作為估價、交易、投資、借貸或財務決策依據。',
            'This data is socioeconomic background context only. It does not represent real-estate prices, rents, mortgage stress, credit status, poverty level, investment signals, policy effectiveness, forecasts, appraisal, transaction advice, lending advice, or financial decisions.',
          )}
        </p>
        <p className="notice">
          {label(
            '動產質借處營業概況為年度營運統計資料，未提供分處地址或經緯度。本模組以趨勢圖與資料表呈現，不顯示地圖點位。',
            'Movable-property pledge business statistics are annual operating statistics and do not provide branch addresses or coordinates. This module is presented through trend charts and tables, not map markers.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('最新年度', 'Latest year'), value: summary.latestYear ?? '—' },
          { label: label('紀錄數', 'Record count'), value: summary.totalRecords.toLocaleString() },
          { label: label('分處數', 'Branch count'), value: summary.branchCount },
          { label: label('項目數', 'Item category count'), value: summary.itemCategoryCount },
          {
            label: label('最新年度質借件數', 'Latest-year pledge cases'),
            value: latest?.totalPledgeCaseCount?.toLocaleString() ?? '—',
          },
          {
            label: label('最新年度質借本金', 'Latest-year pledge principal'),
            value: formatNtd(latest?.totalPledgePrincipalNtd, language),
          },
          {
            label: label('最新年度現金利息收入', 'Latest-year cash interest income'),
            value: formatNtd(latest?.totalCashInterestIncomeNtd, language),
          },
          {
            label: label('平均每件質借本金', 'Average principal per case'),
            value: formatNtd(latest?.averagePrincipalPerCaseNtd, language),
          },
          {
            label: label('質借件數最多分處', 'Top branch by pledge cases'),
            value: latest?.topBranchByPledgeCaseCount ?? '—',
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection
          title={label('年度質借件數', 'Annual pledge case count')}
          note={label(
            '此圖僅整理動產質借處年度營業統計，不代表不動產價格、租金、房貸壓力、個人信用狀況、貧窮程度、投資訊號、政策成效或未來市場預測。',
            'This chart only organizes annual movable-property pledge office operating statistics and does not represent real-estate prices, rents, mortgage stress, individual credit status, poverty level, investment signals, policy effectiveness, or forecasts.',
          )}
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.byYear}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="dataYear" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line
                dataKey="totalPledgeCaseCount"
                name={label('質借件數', 'Pledge cases')}
                stroke="#356f9d"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('年度質借本金', 'Annual pledge principal')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.byYear}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="dataYear" />
              <YAxis tickFormatter={(value) => `${Math.round(value / 1e6)}M`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalPledgePrincipalNtd" name={label('質借本金', 'Pledge principal')} fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('各分處質借件數', 'Pledge cases by branch')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.latestYearBranchBreakdown}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="branchName" angle={-35} textAnchor="end" height={72} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="pledgeCaseCount" name={label('質借件數', 'Pledge cases')} fill="#737d68" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('各項目質借本金', 'Pledge principal by item category')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={summary.byItemCategory.map((item) => ({
                ...item,
                label: zh ? item.itemLabelZh : item.itemLabelEn,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" angle={-35} textAnchor="end" height={72} />
              <YAxis tickFormatter={(value) => `${Math.round(value / 1e6)}M`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalPledgePrincipalNtd" name={label('質借本金', 'Pledge principal')} fill="#c58a43" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{label('動產質借資料表', 'Pledge Business Table')}</h2>
        <details className="filters" open>
          <summary>{label('篩選條件', 'Filters')}</summary>
          <div className="filter-grid">
            <label>
              <span>{label('年度', 'Year')}</span>
              <select value={year} onChange={(event) => setYear(event.target.value)}>
                <option value="">{label('全部年份', 'All years')}</option>
                {years.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('分處', 'Branch')}</span>
              <select value={branch} onChange={(event) => setBranch(event.target.value)}>
                <option value="">{label('全部分處', 'All branches')}</option>
                {branches.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('項目', 'Item category')}</span>
              <select value={itemCategory} onChange={(event) => setItemCategory(event.target.value)}>
                <option value="">{label('全部項目', 'All items')}</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {pledgeItemLabel(item, language)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('質借件數範圍', 'Pledge case range')}</span>
              <input
                type="number"
                value={minCases}
                onChange={(event) => setMinCases(event.target.value)}
                placeholder={label('最小', 'Min')}
              />
            </label>
            <label>
              <span>&nbsp;</span>
              <input
                type="number"
                value={maxCases}
                onChange={(event) => setMaxCases(event.target.value)}
                placeholder={label('最大', 'Max')}
              />
            </label>
            <label>
              <span>{label('質借本金範圍', 'Pledge principal range')}</span>
              <input
                type="number"
                value={minPrincipal}
                onChange={(event) => setMinPrincipal(event.target.value)}
                placeholder={label('最小', 'Min')}
              />
            </label>
            <label>
              <span>&nbsp;</span>
              <input
                type="number"
                value={maxPrincipal}
                onChange={(event) => setMaxPrincipal(event.target.value)}
                placeholder={label('最大', 'Max')}
              />
            </label>
            <label>
              <span>{label('現金利息收入範圍', 'Cash interest income range')}</span>
              <input
                type="number"
                value={minInterest}
                onChange={(event) => setMinInterest(event.target.value)}
                placeholder={label('最小', 'Min')}
              />
            </label>
            <label>
              <span>&nbsp;</span>
              <input
                type="number"
                value={maxInterest}
                onChange={(event) => setMaxInterest(event.target.value)}
                placeholder={label('最大', 'Max')}
              />
            </label>
            <label>
              <span>{label('變賣總計範圍', 'Sale total range')}</span>
              <input
                type="number"
                value={minSale}
                onChange={(event) => setMinSale(event.target.value)}
                placeholder={label('最小', 'Min')}
              />
            </label>
            <label>
              <span>&nbsp;</span>
              <input
                type="number"
                value={maxSale}
                onChange={(event) => setMaxSale(event.target.value)}
                placeholder={label('最大', 'Max')}
              />
            </label>
            <label className="search-field">
              <span>{label('搜尋', 'Search')}</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={label('搜尋年度、分處或項目', 'Search year, branch, or item')}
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
                  label('分處別', 'Branch'),
                  label('項目', 'Item'),
                  label('本年質借件數', 'Annual pledge cases'),
                  label('本年質借本金', 'Annual pledge principal'),
                  label('現金利息收入', 'Cash interest income'),
                  label('本年變賣總計', 'Annual sale total'),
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
                  <td>{record.branchName}</td>
                  <td>{record.itemRaw}</td>
                  <td>{record.annualPledgeCaseCount?.toLocaleString() ?? '—'}</td>
                  <td>{formatNtd(record.annualPledgePrincipalNtd, language)}</td>
                  <td>{formatNtd(record.cashInterestIncomeNtd, language)}</td>
                  <td>{formatNtd(record.annualSaleTotalNtd, language)}</td>
                  <td>{formatSourcePercent(record.yearOverYearPledgeCaseChangePercent)}</td>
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
            {label('頁', 'Page')} {page} / {pages}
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
  const [pledgeRecords, pledgeSummary] = await Promise.all([
    loadRows<MovablePropertyPledgeBusinessRecord[]>('movable-property-pledge-business-records.json', signal),
    loadSummary<MovablePropertyPledgeBusinessSummary>('movable-property-pledge-business-summary.json', signal),
  ]);
  return { pledgeRecords, pledgeSummary };
}
export default withData(loadData, (data, language) => (
  <MovablePropertyPledgeBusiness records={data.pledgeRecords} summary={data.pledgeSummary} language={language} />
));
