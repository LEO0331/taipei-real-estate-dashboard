import {
  type Language,
  type MovablePropertySecuredTransactionRecord,
  type MovablePropertySecuredTransactionSummary,
  DISTRICTS,
} from '../models';
import { useState, useEffect } from 'react';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { formatNtd, districtLabel } from './presentation';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar } from 'recharts';
import { copy } from '../i18n';
import { loadRows, loadSummary } from './resources';
import { withData } from './withData';
const securedTypeLabel = (category: string, language: Language) =>
  ({
    movable_property_mortgage: language === 'zh' ? '動產抵押' : 'Movable property mortgage',
    conditional_sale: language === 'zh' ? '附條件買賣' : 'Conditional sale',
    other: language === 'zh' ? '其他' : 'Other',
    unknown: language === 'zh' ? '未知' : 'Unknown',
  })[category] ?? category;

const collateralTypeLabel = (category: string, language: Language) =>
  ({
    machinery_equipment_or_tools: language === 'zh' ? '機器設備或工具' : 'Machinery, equipment, or tools',
    vehicle_or_transport: language === 'zh' ? '車輛或運輸設備' : 'Vehicle or transport',
    inventory_or_goods: language === 'zh' ? '存貨或商品' : 'Inventory or goods',
    other: language === 'zh' ? '其他' : 'Other',
    unknown: language === 'zh' ? '未知' : 'Unknown',
  })[category] ?? category;

function MovablePropertySecuredTransactions({
  records,
  summary,
  language,
}: {
  records: MovablePropertySecuredTransactionRecord[];
  summary: MovablePropertySecuredTransactionSummary;
  language: Language;
}) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const [year, setYear] = useState('');
  const [securedType, setSecuredType] = useState('');
  const [collateralType, setCollateralType] = useState('');
  const [district, setDistrict] = useState('');
  const [maximumLimit, setMaximumLimit] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 25;
  const years = [...new Set(records.map((record) => record.registrationYear).filter(Boolean))].sort();
  const filtered = records.filter(
    (record) =>
      (!year || record.registrationYear === Number(year)) &&
      (!securedType || record.securedTransactionCategory === securedType) &&
      (!collateralType || record.collateralTypeCategory === collateralType) &&
      (!district ||
        record.collateralDistrict === district ||
        record.debtorDistrict === district ||
        record.securedPartyDistrict === district) &&
      (!maximumLimit || record.maximumLimitFlag === maximumLimit) &&
      (!search ||
        `${record.registrationNumber} ${record.debtorName ?? ''} ${record.securedPartyName ?? ''} ${record.collateralLocation ?? ''} ${record.debtorBusinessNumber ?? ''} ${record.securedPartyBusinessNumber ?? ''} ${record.securedTransactionTypeRaw ?? ''}`
          .toLowerCase()
          .includes(search.toLowerCase())),
  );
  useEffect(() => setPage(1), [year, securedType, collateralType, district, maximumLimit, search]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((Math.min(page, pages) - 1) * pageSize, Math.min(page, pages) * pageSize);
  const latestYears = summary.byRegistrationYear.slice(-20);
  return (
    <>
      <section className="section-intro">
        <h2>{label('動產擔保登記資料', 'Movable Property Secured Transaction Records')}</h2>
        <p>
          {label(
            '整理臺北市動產擔保交易登記資料，觀察登記核准日期、擔保類別、契約期間、債務人、擔保權人、標的物種類、所在地、標的物總金額與擔保債權金額。',
            'Explore Taipei movable property secured transaction registrations by approval date, secured transaction type, contract period, debtor, secured party, collateral type, location, collateral value, and secured debt amount.',
          )}
        </p>
        <p className="notice">
          {label(
            '本資料不代表不動產抵押、房貸資料、土地或建物權利狀態、即時債權狀態、信用評等、違約風險、企業財務狀況、投資建議、法律意見、完整債務資料庫或官方背書。',
            'This data does not represent real-estate mortgages, housing loans, land or building title status, real-time claim status, credit rating, default risk, company financial condition, investment advice, legal advice, a complete debt registry, or official endorsement.',
          )}
        </p>
        <p className="notice">
          {label(
            '來源資料未提供官方座標；本模組僅解析地址文字中的行政區，不建立精確地圖點位或進行地理編碼。',
            'The source has no official coordinates; this module only parses districts from source text and does not create exact map points or geocode.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('登記筆數', 'Records'), value: summary.totalRecords.toLocaleString() },
          { label: label('最新登記月份', 'Latest registration month'), value: summary.latestRegistrationMonth ?? '—' },
          {
            label: label('登記日期範圍', 'Registration date range'),
            value: `${summary.minRegistrationApprovalDate ?? '—'} - ${summary.maxRegistrationApprovalDate ?? '—'}`,
          },
          {
            label: label('標的物總金額', 'Collateral amount'),
            value: formatNtd(summary.totalCollateralAmountNtd, language),
          },
          {
            label: label('擔保債權金額', 'Secured debt amount'),
            value: formatNtd(summary.totalSecuredDebtAmountNtd, language),
          },
          {
            label: label('最高限額筆數', 'Maximum-limit records'),
            value: summary.recordsWithMaximumLimitFlag.toLocaleString(),
          },
          {
            label: label('解析標的物行政區', 'Parsed collateral districts'),
            value: summary.dataQuality.parsedCollateralDistrictCount.toLocaleString(),
          },
          {
            label: label('遮罩債務人統編', 'Masked debtor IDs'),
            value: summary.dataQuality.maskedDebtorBusinessNumberCount.toLocaleString(),
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection
          title={label('近年登記筆數', 'Recent Registration Count')}
          note={label(
            '此圖僅整理登記資料，不代表即時權利狀態、信用風險或法律結論。',
            'This chart only organizes registration records and does not represent real-time rights status, credit risk, or legal conclusions.',
          )}
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={latestYears}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="recordCount" name={label('登記筆數', 'Records')} fill="#356f9d" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('擔保類別', 'Secured Transaction Types')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={summary.bySecuredTransactionCategory.map((item) => ({
                ...item,
                label: securedTypeLabel(item.securedTransactionCategory, language),
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="count" name={label('筆數', 'Count')} fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('標的物種類', 'Collateral Types')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={summary.byCollateralTypeCategory.map((item) => ({
                ...item,
                label: collateralTypeLabel(item.collateralTypeCategory, language),
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="count" name={label('筆數', 'Count')} fill="#737d68" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('標的物所在地行政區', 'Collateral District Distribution')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.byCollateralDistrict}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="district"
                angle={-35}
                textAnchor="end"
                height={72}
                tickFormatter={(value) => districtLabel(value, language)}
              />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="recordCount" name={label('筆數', 'Records')} fill="#c58a43" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{label('動產擔保登記目錄', 'Registration Directory')}</h2>
        <details className="filters" open>
          <summary>{copy[language].filters}</summary>
          <div className="filter-grid">
            <label>
              <span>{copy[language].year}</span>
              <select value={year} onChange={(event) => setYear(event.target.value)}>
                <option value="">{label('全部年份', 'All years')}</option>
                {years.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('擔保類別', 'Secured type')}</span>
              <select value={securedType} onChange={(event) => setSecuredType(event.target.value)}>
                <option value="">{label('全部', 'All')}</option>
                {summary.bySecuredTransactionCategory.map((item) => (
                  <option key={item.securedTransactionCategory} value={item.securedTransactionCategory}>
                    {securedTypeLabel(item.securedTransactionCategory, language)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('標的物種類', 'Collateral type')}</span>
              <select value={collateralType} onChange={(event) => setCollateralType(event.target.value)}>
                <option value="">{label('全部', 'All')}</option>
                {summary.byCollateralTypeCategory.map((item) => (
                  <option key={item.collateralTypeCategory} value={item.collateralTypeCategory}>
                    {collateralTypeLabel(item.collateralTypeCategory, language)}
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
            <label>
              <span>{label('最高限額', 'Maximum limit')}</span>
              <select value={maximumLimit} onChange={(event) => setMaximumLimit(event.target.value)}>
                <option value="">{label('全部', 'All')}</option>
                <option value="yes">Y</option>
                <option value="no">N</option>
                <option value="unknown">{label('未知', 'Unknown')}</option>
              </select>
            </label>
            <label className="search-field">
              <span>{label('搜尋', 'Search')}</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={label(
                  '搜尋登記編號、債務人、擔保權人、所在地、統編或擔保類別',
                  'Search registration number, debtor, secured party, location, business number, or secured type',
                )}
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
                  label('登記編號', 'Registration no.'),
                  label('核准日期', 'Approval date'),
                  label('擔保類別', 'Type'),
                  label('債務人', 'Debtor'),
                  label('擔保權人', 'Secured party'),
                  label('標的物所在地', 'Collateral location'),
                  label('標的物總金額', 'Collateral amount'),
                  label('擔保債權金額', 'Secured debt'),
                  label('最高限額', 'Max limit'),
                ].map((item) => (
                  <th key={item}>{item}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{record.registrationNumber}</td>
                  <td>{record.registrationApprovalDate ?? '—'}</td>
                  <td>{securedTypeLabel(record.securedTransactionCategory, language)}</td>
                  <td>{record.debtorName ?? '—'}</td>
                  <td>{record.securedPartyName ?? '—'}</td>
                  <td>{record.collateralLocation ?? '—'}</td>
                  <td>{formatNtd(record.collateralAmountNtd, language)}</td>
                  <td>{formatNtd(record.securedDebtAmountNtd, language)}</td>
                  <td>{record.maximumLimitFlag}</td>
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
  const [securedTransactionRecords, securedTransactionSummary] = await Promise.all([
    loadRows<MovablePropertySecuredTransactionRecord[]>('movable-property-secured-transaction-records.json', signal),
    loadSummary<MovablePropertySecuredTransactionSummary>('movable-property-secured-transaction-summary.json', signal),
  ]);
  return { securedTransactionRecords, securedTransactionSummary };
}
export default withData(loadData, (data, language) => (
  <MovablePropertySecuredTransactions
    records={data.securedTransactionRecords}
    summary={data.securedTransactionSummary}
    language={language}
  />
));
