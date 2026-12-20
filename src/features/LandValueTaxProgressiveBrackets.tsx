import {
  type LandValueTaxPeriodCategory,
  type Language,
  type LandValueTaxProgressiveBracketRecord,
  type LandValueTaxProgressiveBracketSummary,
} from '../models';
import { useState, useEffect } from 'react';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { formatNtd, formatPermille } from './presentation';
import {
  ResponsiveContainer,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Line,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { copy } from '../i18n';
import { loadRows, loadSummary } from './resources';
import { withData } from './withData';
const taxPeriodCategoryLabel = (category: LandValueTaxPeriodCategory, language: Language) =>
  ({
    annual: { zh: '全年', en: 'Annual' },
    full_period: { zh: '全期', en: 'Full period' },
    first_half: { zh: '上半年', en: 'First half' },
    second_half: { zh: '下半年', en: 'Second half' },
    first_period: { zh: '上期', en: 'First period' },
    second_period: { zh: '下期', en: 'Second period' },
    other: { zh: '其他', en: 'Other' },
    unknown: { zh: '未知', en: 'Unknown' },
  })[category][language];

function LandValueTaxProgressiveBrackets({
  records,
  summary,
  language,
}: {
  records: LandValueTaxProgressiveBracketRecord[];
  summary: LandValueTaxProgressiveBracketSummary;
  language: Language;
}) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const [year, setYear] = useState('');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const latest = records.find((record) => record.isLatestRecord) ?? records.at(-1);
  const selected =
    records.find((record) => record.gregorianYear === Number(year) || record.rocYear === Number(year)) ?? latest;
  const filtered = records.filter(
    (record) =>
      (!year || record.gregorianYear === Number(year) || record.rocYear === Number(year)) &&
      (!category || record.taxPeriodCategory === category) &&
      (!search ||
        `${record.rocYear} ${record.gregorianYear} ${record.taxPeriod} ${record.paymentPeriodStartDate} ${record.paymentPeriodEndDate} ${record.generalLandTaxFormulaRaw} ${record.selfUseResidentialLandTaxFormulaRaw} ${record.industrialLandTaxFormulaRaw} ${record.publicFacilityReservedLandTaxFormulaRaw}`
          .toLowerCase()
          .includes(search.toLowerCase())),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 25));
  const visible = filtered.slice((Math.min(page, pages) - 1) * 25, Math.min(page, pages) * 25);
  const periodCategories = [...new Set(records.map((record) => record.taxPeriodCategory))];
  const formulaRows = selected
    ? [
        {
          type: label('自用住宅用地', 'Self-use residential land'),
          formula: selected.selfUseResidentialLandTaxFormulaRaw,
          rate: selected.selfUseResidentialLandTaxRatePermille,
          half: selected.selfUseResidentialFormulaHasHalfYearMultiplier,
        },
        {
          type: label('工業用地', 'Industrial land'),
          formula: selected.industrialLandTaxFormulaRaw,
          rate: selected.industrialLandTaxRatePermille,
          half: selected.industrialFormulaHasHalfYearMultiplier,
        },
        {
          type: label('公共設施保留地', 'Public facility reserved land'),
          formula: selected.publicFacilityReservedLandTaxFormulaRaw,
          rate: selected.publicFacilityReservedLandTaxRatePermille,
          half: selected.publicFacilityReservedFormulaHasHalfYearMultiplier,
        },
      ]
    : [];
  useEffect(() => setPage(1), [year, category, search]);
  return (
    <>
      <section className="section-intro">
        <h2>{label('地價稅累進起點地價及課稅級距', 'Land Value Tax Progressive Starting Point and Brackets')}</h2>
        <p>
          {label(
            '查詢臺北市歷年地價稅累進起點地價、課稅級距、繳納期間與不同土地使用類型公式，作為不動產持有成本、地價政策與財稅資料探索參考。',
            'Explore Taipei historical land value tax progressive starting points, tax brackets, payment periods, and formulas for different land-use categories as real-estate holding cost, land value policy, and public finance reference data.',
          )}
        </p>
        <p className="notice">
          {label(
            '地價稅累進起點地價及課稅級距資料為臺北市年度稅制與課稅公式資料，未提供地址、行政區、地段、地號或經緯度。本模組以年度趨勢、課稅級距、公式解析與資料表呈現，不建立地圖點位、行政區分布或個別土地分析。',
            'Land value tax progressive starting point and bracket data is annual Taipei tax schedule and formula data and does not provide address, district, land section, parcel number, or coordinates. This module is shown through annual trends, tax brackets, formula parsing, and data tables, without creating map points, district distributions, or individual land-parcel analysis.',
          )}
        </p>
        <p className="notice">
          {label(
            '本資料不代表個別土地、所有權人或案件之正式應納稅額，不構成稅務建議、法律意見、投資建議、估價報告、節稅規劃、申報指引或官方計算結果。',
            'This data does not represent the official payable tax amount for any specific land parcel, owner, or case, and does not constitute tax advice, legal advice, investment advice, appraisal report, tax planning, filing guidance, or official calculation result.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('最新年度', 'Latest year'), value: summary.latestRecord?.gregorianYear ?? '—' },
          { label: label('最新年期', 'Latest tax period'), value: summary.latestRecord?.taxPeriod ?? '—' },
          {
            label: label('最新繳納期間', 'Latest payment period'),
            value:
              summary.latestRecord?.paymentPeriodStartDate && summary.latestRecord?.paymentPeriodEndDate
                ? `${summary.latestRecord.paymentPeriodStartDate}–${summary.latestRecord.paymentPeriodEndDate}`
                : '—',
          },
          {
            label: label('最新累進起點地價', 'Latest progressive starting-point land value'),
            value: formatNtd(summary.latestRecord?.generalLandProgressiveStartingPointLandValue, language),
          },
          {
            label: label('最新一般土地級距數', 'Latest general land bracket count'),
            value: summary.latestRecord?.generalLandTaxBracketCount ?? '—',
          },
          {
            label: label('最新一般土地最低稅率', 'Latest general land lowest tax rate'),
            value: formatPermille(summary.latestRecord?.generalLandLowestRatePermille),
          },
          {
            label: label('最新一般土地最高稅率', 'Latest general land highest tax rate'),
            value: formatPermille(summary.latestRecord?.generalLandHighestRatePermille),
          },
          {
            label: label('最新自用住宅用地稅率', 'Latest self-use residential land tax rate'),
            value: formatPermille(summary.latestRecord?.selfUseResidentialLandTaxRatePermille),
          },
          { label: label('年度範圍', 'Year range'), value: `${summary.minGregorianYear}–${summary.maxGregorianYear}` },
          { label: label('紀錄數', 'Record count'), value: summary.totalRecords },
          {
            label: label('長期累進起點變化', 'Long-term progressive starting-point change'),
            value: formatNtd(summary.totalProgressiveStartingPointChange, language),
          },
          {
            label: label('最新年度累進起點變化', 'Latest YoY progressive starting-point change'),
            value: formatNtd(summary.latestRecord?.yearOverYearProgressiveStartingPointChange, language),
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection
          title={label('各西元年累進起點地價', 'Progressive Starting Point by Gregorian Year')}
          note={label(
            '此圖僅整理年度、年期、繳納期間與課稅公式等來源欄位，不代表個別土地、所有權人或案件之正式應納稅額。',
            'This chart only organizes source fields such as year, period, payment period, and tax formulas; it does not represent official payable tax for a specific parcel, owner, or case.',
          )}
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis tickFormatter={(value) => `${Math.round(Number(value) / 1_000_000)}M`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line
                dataKey="generalLandProgressiveStartingPointLandValue"
                name={label('累進起點地價', 'Progressive starting point')}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('一般土地級距數', 'General Land Bracket Count')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="generalLandTaxBracketCount" name={label('級距數', 'Bracket count')} fill="#356f9d" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('一般土地最低與最高稅率', 'General Land Lowest and Highest Tax Rates')}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="generalLandLowestRatePermille"
                name={label('最低稅率‰', 'Lowest rate ‰')}
                stroke="#737d68"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="generalLandHighestRatePermille"
                name={label('最高稅率‰', 'Highest rate ‰')}
                stroke="#c58a43"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('不同用地稅率', 'Land-Use Tax Rates')}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="selfUseResidentialLandTaxRatePermille"
                name={label('自用住宅‰', 'Self-use residential ‰')}
                stroke="#775f86"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="industrialLandTaxRatePermille"
                name={label('工業用地‰', 'Industrial ‰')}
                stroke="#408579"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="publicFacilityReservedLandTaxRatePermille"
                name={label('公共設施保留地‰', 'Public facility reserved ‰')}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('繳納期間天數', 'Payment Period Duration')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="paymentPeriodDayCount" name={label('天數', 'Days')} fill="#775f86" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('累進起點年度變化', 'Progressive Starting Point YoY Change')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.annualSeries}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="gregorianYear" />
              <YAxis tickFormatter={(value) => `${Math.round(Number(value) / 1_000_000)}M`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar
                dataKey="yearOverYearProgressiveStartingPointChange"
                name={label('年度變化', 'YoY change')}
                fill="#408579"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        {latest && (
          <ChartSection title={label('最新一般土地級距圖', 'Latest General Land Brackets')}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={latest.generalLandTaxBrackets}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="bracketNumber" />
                <YAxis />
                <Tooltip content={<ChartTooltip language={language} />} />
                <Bar dataKey="ratePermille" name={label('稅率‰', 'Tax rate ‰')} fill="#c58a43" />
              </BarChart>
            </ResponsiveContainer>
          </ChartSection>
        )}
      </div>
      {selected && (
        <section className="analysis-list land-tax-formulas">
          <h2>{label('一般土地級距與不同用地公式', 'General Land Brackets and Land-Use Formula Comparison')}</h2>
          <p className="notice">
            {label(
              '公式解析僅供資料視覺化與來源欄位整理，實際應納稅額需依課稅地價、土地使用情形、適用稅率、減免資格與主管機關核定資料計算。',
              'Formula parsing is only for data visualization and source-field organization. Actual payable tax must be calculated based on taxable land value, land-use status, applicable rate, exemption or reduction eligibility, and authority-confirmed records.',
            )}
          </p>
          <details open>
            <summary>{label('一般土地來源公式', 'General land source formula')}</summary>
            <pre>{selected.generalLandTaxFormulaRaw}</pre>
          </details>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {[
                    label('級距', 'Bracket'),
                    label('課稅地價下限', 'Taxable land value lower bound'),
                    label('課稅地價上限', 'Taxable land value upper bound'),
                    label('稅率', 'Tax rate'),
                    label('累進差額', 'Progressive difference'),
                    label('來源公式行', 'Source formula line'),
                  ].map((item) => (
                    <th key={item}>{item}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selected.generalLandTaxBrackets.map((bracket) => (
                  <tr key={bracket.bracketNumber}>
                    <td>{bracket.bracketNumber}</td>
                    <td>{formatNtd(bracket.lowerBoundLandValue, language)}</td>
                    <td>
                      {bracket.isOpenEnded
                        ? label('以上', 'Open-ended')
                        : formatNtd(bracket.upperBoundLandValue, language)}
                    </td>
                    <td>{formatPermille(bracket.ratePermille)}</td>
                    <td>{formatNtd(bracket.progressiveDifferenceAmount, language)}</td>
                    <td>{bracket.rawLine}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {[
                    label('用地類型', 'Land-use category'),
                    label('來源公式', 'Source formula'),
                    label('解析稅率', 'Parsed tax rate'),
                    label('是否含半期乘數', 'Has half-period multiplier'),
                  ].map((item) => (
                    <th key={item}>{item}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {formulaRows.map((row) => (
                  <tr key={row.type}>
                    <th>{row.type}</th>
                    <td>{row.formula}</td>
                    <td>{formatPermille(row.rate)}</td>
                    <td>{row.half ? label('是', 'Yes') : label('否', 'No')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <section className="analysis-list">
        <h2>{label('地價稅級距資料表', 'Land Value Tax Bracket Data Table')}</h2>
        <details className="filters" open>
          <summary>{copy[language].filters}</summary>
          <div className="filter-grid">
            <label>
              <span>{label('年度', 'Year')}</span>
              <select value={year} onChange={(event) => setYear(event.target.value)}>
                <option value="">{label('全部年度', 'All years')}</option>
                {records.map((record) => (
                  <option key={record.id} value={record.gregorianYear}>
                    {record.gregorianYear} / {record.taxPeriod}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('年期類別', 'Tax period category')}</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">{label('全部', 'All')}</option>
                {periodCategories.map((item) => (
                  <option key={item} value={item}>
                    {taxPeriodCategoryLabel(item, language)}
                  </option>
                ))}
              </select>
            </label>
            <label className="search-field">
              <span>{label('搜尋', 'Search')}</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={label('搜尋年度、年期、繳納期間或公式', 'Search year, period, payment period, or formula')}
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
                  label('年期', 'Tax period'),
                  label('繳納期間起日', 'Payment start date'),
                  label('繳納期間迄日', 'Payment end date'),
                  label('一般土地累進起點地價', 'General land progressive starting point'),
                  label('一般土地級距數', 'General land bracket count'),
                  label('一般土地最低稅率', 'General land lowest tax rate'),
                  label('一般土地最高稅率', 'General land highest tax rate'),
                  label('自用住宅用地稅率', 'Self-use residential land tax rate'),
                  label('工業用地稅率', 'Industrial land tax rate'),
                  label('公共設施保留地稅率', 'Public facility reserved land tax rate'),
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
                  <td>{record.taxPeriod}</td>
                  <td>{record.paymentPeriodStartDate ?? '—'}</td>
                  <td>{record.paymentPeriodEndDate ?? '—'}</td>
                  <td>{formatNtd(record.generalLandProgressiveStartingPointLandValue, language)}</td>
                  <td>{record.generalLandTaxBracketCount}</td>
                  <td>{formatPermille(record.generalLandLowestRatePermille)}</td>
                  <td>{formatPermille(record.generalLandHighestRatePermille)}</td>
                  <td>{formatPermille(record.selfUseResidentialLandTaxRatePermille)}</td>
                  <td>{formatPermille(record.industrialLandTaxRatePermille)}</td>
                  <td>{formatPermille(record.publicFacilityReservedLandTaxRatePermille)}</td>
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
  const [landValueTaxRecords, landValueTaxSummary] = await Promise.all([
    loadRows<LandValueTaxProgressiveBracketRecord[]>('land-value-tax-progressive-brackets.json', signal),
    loadSummary<LandValueTaxProgressiveBracketSummary>('land-value-tax-progressive-bracket-summary.json', signal),
  ]);
  return { landValueTaxRecords, landValueTaxSummary };
}
export default withData(loadData, (data, language) => (
  <LandValueTaxProgressiveBrackets
    records={data.landValueTaxRecords}
    summary={data.landValueTaxSummary}
    language={language}
  />
));
