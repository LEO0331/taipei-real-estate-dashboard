import {
  type ConsumerPriceBasicAnnualIndexRecord,
  type ConsumerPriceBasicAnnualIndexSummary,
  type Language,
  type ConsumerPriceClassificationGroup,
  type ConsumerPriceClassificationLevel,
} from '../models';
import { useState, useEffect } from 'react';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { formatSourcePercent } from './presentation';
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
function ConsumerPriceBasicAnnualIndex({
  records,
  summary,
  language,
}: {
  records: ConsumerPriceBasicAnnualIndexRecord[];
  summary: ConsumerPriceBasicAnnualIndexSummary;
  language: Language;
}) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const [year, setYear] = useState(String(summary.latestYear ?? ''));
  const [group, setGroup] = useState('');
  const [level, setLevel] = useState('');
  const [classification, setClassification] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const years = [...new Set(records.map((record) => record.year))].sort((a, b) => b - a);
  const groups = [...new Set(records.map((record) => record.classificationGroup))].sort();
  const levels = [...new Set(records.map((record) => record.classificationLevel))].sort();
  const classifications = [
    ...new Map(records.map((record) => [record.classificationKey, record.semanticClassificationLabel])).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1], 'zh-Hant'));
  const filtered = records.filter(
    (record) =>
      (!year || record.year === Number(year)) &&
      (!group || record.classificationGroup === group) &&
      (!level || record.classificationLevel === level) &&
      (!classification || record.classificationKey === classification) &&
      (!search ||
        `${record.year} ${record.basicClassificationLabel} ${record.semanticClassificationLabel} ${record.classificationKey}`
          .toLowerCase()
          .includes(search.toLowerCase())),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 25));
  const visible = filtered.slice((Math.min(page, pages) - 1) * 25, Math.min(page, pages) * 25);
  const housingTrend = records
    .filter((record) => ['housing', 'rent', 'utilities_energy'].includes(record.classificationKey))
    .sort((a, b) => a.year - b.year)
    .reduce<Array<{ year: number; housing?: number; rent?: number; utilitiesEnergy?: number }>>((items, record) => {
      let item = items.find((entry) => entry.year === record.year);
      if (!item) {
        item = { year: record.year };
        items.push(item);
      }
      if (record.classificationKey === 'housing') item.housing = record.indexValue;
      if (record.classificationKey === 'rent') item.rent = record.indexValue;
      if (record.classificationKey === 'utilities_energy') item.utilitiesEnergy = record.indexValue;
      return items;
    }, []);
  useEffect(() => setPage(1), [year, group, level, classification, search]);
  return (
    <>
      <section className="section-intro">
        <h2>{label('消費者物價指數基本分類年指數', 'Consumer Price Basic Classification Annual Index')}</h2>
        <p>
          {label(
            '整理臺北市年度消費者物價指數，按基本分類觀察食物、衣著、居住、交通通訊、醫藥保健、教養娛樂與雜項等物價背景。',
            'Explore Taipei annual CPI by basic classification for food, clothing, housing, transport and communication, healthcare, education and recreation, and miscellaneous price context.',
          )}
        </p>
        <p className="notice">
          {label(
            '本資料僅供查詢縣市別代碼、年別、基本分類、指數原始值與年增率等來源欄位，並作為物價、所得、租金與居住負擔背景分析使用。不代表個人或家庭實際通膨率、即時價格、房價預測、租金預測、購屋能力判斷、投資建議、房貸建議、政策成效判定、財務建議或官方背書。資料未提供行政區、地址或經緯度，本模組不顯示地圖點位。',
            'This data is for source fields such as city code, year, classification, index value, and year-over-year change, and for price, income, rent, and housing-affordability context. It is not individual or household inflation, realtime prices, housing/rent forecasts, home-purchasing ability determination, investment advice, mortgage advice, policy-effectiveness determination, financial advice, or official endorsement. The source has no district, address, or coordinate fields, so this module does not show map points.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('資料年度', 'Year range'), value: `${summary.minYear}–${summary.maxYear}` },
          { label: label('來源分類標籤', 'Source labels'), value: summary.classificationCount },
          { label: label('語意分類鍵', 'Semantic keys'), value: summary.semanticClassificationKeyCount },
          { label: label('最新總指數', 'Latest total index'), value: summary.latestTotalIndex?.toFixed(2) ?? '—' },
          {
            label: label('總指數年增率', 'Total YoY change'),
            value: formatSourcePercent(summary.latestTotalAnnualChangePercent),
          },
          { label: label('居住類指數', 'Housing index'), value: summary.latestHousingIndex?.toFixed(2) ?? '—' },
          {
            label: label('居住類年增率', 'Housing YoY change'),
            value: formatSourcePercent(summary.latestHousingAnnualChangePercent),
          },
          { label: label('基期線索', 'Base-year clue'), value: summary.baseYearCandidate ?? '—' },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={label('總指數與居住類趨勢', 'Total and Housing CPI Trend')}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.byYear}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line
                dataKey="totalIndex"
                name={label('總指數', 'Total index')}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
              <Line
                dataKey="housingIndex"
                name={label('居住類', 'Housing')}
                stroke="#356f9d"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('總指數年增率', 'Total CPI Year-over-Year Change')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.byYear}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" />
              <YAxis tickFormatter={(value) => `${value}%`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalAnnualChangePercent" name={label('年增率', 'YoY change')} fill="#737d68" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('最新年度大類指數', 'Latest Main Category Indexes')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={summary.latestMainCategories.map((item) => ({
                ...item,
                label: cpiGroupLabel(item.classificationGroup, language),
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" angle={-25} textAnchor="end" height={72} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="indexValue" name={label('指數', 'Index')} fill="#c58a43" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection
          title={label('居住相關細項趨勢', 'Housing-Related CPI Trend')}
          note={label(
            '房租、水電燃氣等為CPI分類中的物價指標，不是租金報價或住宅租金指數。',
            'Rent and utilities are CPI classification indicators, not rent quotes or the residential rent index.',
          )}
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={housingTrend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Line dataKey="housing" name={label('居住類', 'Housing')} stroke="#356f9d" strokeWidth={3} dot={false} />
              <Line dataKey="rent" name={label('房租', 'Rent')} stroke="#b24738" strokeWidth={3} dot={false} />
              <Line
                dataKey="utilitiesEnergy"
                name={label('水電燃氣', 'Utilities/energy')}
                stroke="#775f86"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{label('物價年指數資料表', 'Annual CPI Table')}</h2>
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
              <span>{label('分類群組', 'Group')}</span>
              <select value={group} onChange={(event) => setGroup(event.target.value)}>
                <option value="">{label('全部', 'All')}</option>
                {groups.map((item) => (
                  <option key={item} value={item}>
                    {cpiGroupLabel(item, language)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('分類層級', 'Level')}</span>
              <select value={level} onChange={(event) => setLevel(event.target.value)}>
                <option value="">{label('全部', 'All')}</option>
                {levels.map((item) => (
                  <option key={item} value={item}>
                    {cpiLevelLabel(item, language)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('基本分類', 'Classification')}</span>
              <select value={classification} onChange={(event) => setClassification(event.target.value)}>
                <option value="">{label('全部分類', 'All classifications')}</option>
                {classifications.map(([key, text]) => (
                  <option key={key} value={key}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
            <label className="search-field">
              <span>{label('搜尋', 'Search')}</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={label('搜尋年度、分類或語意鍵', 'Search year, classification, or semantic key')}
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
                  label('基本分類', 'Classification'),
                  label('群組', 'Group'),
                  label('層級', 'Level'),
                  label('指數原始值', 'Index value'),
                  label('年增率', 'YoY change'),
                  label('指數年差', 'Index delta'),
                  label('語意鍵', 'Semantic key'),
                ].map((item) => (
                  <th key={item}>{item}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{record.year}</td>
                  <th>{record.basicClassificationLabel}</th>
                  <td>{cpiGroupLabel(record.classificationGroup, language)}</td>
                  <td>{cpiLevelLabel(record.classificationLevel, language)}</td>
                  <td>{record.indexValue?.toFixed(2) ?? '—'}</td>
                  <td>{formatSourcePercent(record.annualChangePercent)}</td>
                  <td>{record.yearOverYearIndexDelta?.toFixed(2) ?? '—'}</td>
                  <td>{record.classificationKey}</td>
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

const cpiGroupLabel = (group: ConsumerPriceClassificationGroup, language: Language) =>
  ({
    total: { zh: '總指數', en: 'Total' },
    food: { zh: '食物', en: 'Food' },
    clothing: { zh: '衣著', en: 'Clothing' },
    housing: { zh: '居住', en: 'Housing' },
    transport_communication: { zh: '交通及通訊', en: 'Transport & communication' },
    healthcare: { zh: '醫藥保健', en: 'Healthcare' },
    education_recreation: { zh: '教養娛樂', en: 'Education & recreation' },
    miscellaneous: { zh: '雜項', en: 'Miscellaneous' },
    other: { zh: '其他', en: 'Other' },
    unknown: { zh: '未分類', en: 'Unknown' },
  })[group][language];

const cpiLevelLabel = (level: ConsumerPriceClassificationLevel, language: Language) =>
  ({
    total: { zh: '總指數', en: 'Total' },
    main_category: { zh: '大類', en: 'Main category' },
    sub_category: { zh: '細項', en: 'Subcategory' },
    unknown: { zh: '未分類', en: 'Unknown' },
  })[level][language];
async function loadData(signal: AbortSignal) {
  const [cpiRecords, cpiSummary] = await Promise.all([
    loadRows<ConsumerPriceBasicAnnualIndexRecord[]>('consumer-price-basic-annual-index.json', signal),
    loadSummary<ConsumerPriceBasicAnnualIndexSummary>('consumer-price-basic-annual-index-summary.json', signal),
  ]);
  return { cpiRecords, cpiSummary };
}
export default withData(loadData, (data, language) => (
  <ConsumerPriceBasicAnnualIndex records={data.cpiRecords} summary={data.cpiSummary} language={language} />
));
