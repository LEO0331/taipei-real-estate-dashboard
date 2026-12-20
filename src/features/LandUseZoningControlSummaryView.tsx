import {
  type LandUseZoningCategory,
  type Language,
  type DevelopmentIntensityCategory,
  type LandUseZoningControlRecord,
  type LandUseZoningControlSummary,
  DISTRICTS,
} from '../models';
import { useState, useEffect } from 'react';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { formatArea, formatSourcePercent, districtLabel, formatPercent } from './presentation';
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  ScatterChart,
  Scatter,
} from 'recharts';
import { copy } from '../i18n';
import { loadRows, loadSummary } from './resources';
import { withData } from './withData';
const zoningCategoryLabel = (category: LandUseZoningCategory, language: Language) =>
  ({
    residential: { zh: '住宅', en: 'Residential' },
    commercial: { zh: '商業', en: 'Commercial' },
    industrial: { zh: '工業', en: 'Industrial' },
    administrative_public_institution: { zh: '機關', en: 'Public institution' },
    school_education: { zh: '文教', en: 'Education' },
    park_green_open_space: { zh: '公園綠地', en: 'Park / open space' },
    transportation: { zh: '交通', en: 'Transportation' },
    market: { zh: '市場', en: 'Market' },
    parking: { zh: '停車', en: 'Parking' },
    utility_infrastructure: { zh: '公用設備', en: 'Utility infrastructure' },
    river_water: { zh: '河川水域', en: 'River / water' },
    cultural_religious_social_welfare: { zh: '文化宗教社福', en: 'Culture / welfare' },
    medical: { zh: '醫療', en: 'Medical' },
    agriculture: { zh: '農業', en: 'Agriculture' },
    special_district: { zh: '特定專用', en: 'Special district' },
    public_facility: { zh: '公共設施', en: 'Public facility' },
    other: { zh: '其他', en: 'Other' },
    unknown: { zh: '未分類', en: 'Unknown' },
  })[category][language];

const developmentIntensityLabel = (category: DevelopmentIntensityCategory, language: Language) =>
  ({
    no_ratio_or_not_applicable: { zh: '未提供或不適用', en: 'No ratio / N.A.' },
    very_low: { zh: '極低', en: 'Very low' },
    low: { zh: '低', en: 'Low' },
    medium: { zh: '中', en: 'Medium' },
    high: { zh: '高', en: 'High' },
    very_high: { zh: '極高', en: 'Very high' },
    unknown: { zh: '未知', en: 'Unknown' },
  })[category][language];

function LandUseZoningControlSummaryView({
  records,
  summary,
  language,
}: {
  records: LandUseZoningControlRecord[];
  summary: LandUseZoningControlSummary;
  language: Language;
}) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const [district, setDistrict] = useState('');
  const [category, setCategory] = useState('');
  const [intensity, setIntensity] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const categories = [...new Set(records.map((record) => record.zoningCategory))].sort();
  const intensities = [...new Set(records.map((record) => record.developmentIntensityCategory))].sort();
  const filtered = records.filter(
    (record) =>
      (!district || record.districtName === district) &&
      (!category || record.zoningCategory === category) &&
      (!intensity || record.developmentIntensityCategory === intensity) &&
      (!search ||
        `${record.districtName} ${record.zoningName} ${record.zoningCategory}`
          .toLowerCase()
          .includes(search.toLowerCase())),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 25));
  const visible = filtered.slice((Math.min(page, pages) - 1) * 25, Math.min(page, pages) * 25);
  const ratioPresence = [
    { name: label('有建蔽率', 'With BCR'), value: summary.recordsWithBuildingCoverageRatio },
    { name: label('缺建蔽率', 'Missing BCR'), value: summary.recordsWithoutBuildingCoverageRatio },
    { name: label('有容積率', 'With FAR'), value: summary.recordsWithFloorAreaRatioUpperLimit },
    { name: label('缺容積率', 'Missing FAR'), value: summary.recordsWithoutFloorAreaRatioUpperLimit },
  ];
  const scatter = records
    .filter(
      (record) =>
        record.buildingCoverageRatioPercent !== undefined && record.floorAreaRatioUpperLimitPercent !== undefined,
    )
    .slice(0, 250)
    .map((record) => ({
      buildingCoverageRatioPercent: record.buildingCoverageRatioPercent,
      floorAreaRatioUpperLimitPercent: record.floorAreaRatioUpperLimitPercent,
      zoningName: record.zoningName,
    }));
  useEffect(() => setPage(1), [district, category, intensity, search]);
  return (
    <>
      <section className="section-intro">
        <h2>{label('土地使用內容與使用管制彙整表', 'Land Use and Development Control Summary')}</h2>
        <p>
          {label(
            '整理臺北市各行政區與分區層級的筆數、建蔽率、容積率上限與面積，作為土地使用組成與開發強度背景觀察。',
            'Explore Taipei district-and-zoning-level record counts, building coverage ratios, FAR upper limits, and areas as land-use composition and development-intensity context.',
          )}
        </p>
        <p className="notice">
          {label(
            '來源不含地址、地號、坐標或幾何邊界；本模組不建立地圖點位、不推論個別基地權利，也不構成土地使用管制證明、建築許可、法規意見或開發權利保證。衍生最大樓地板面積與建築 footprint 僅為依來源比率做的資料視覺化估算。',
            'The source has no address, parcel number, coordinates, or geometry. This module does not create map points, infer parcel rights, or provide zoning certificates, building permits, legal advice, or development-right guarantees. Derived floor-area and footprint estimates are visualization-only planning context from source ratios.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('彙整列數', 'Rows'), value: summary.totalRecords.toLocaleString() },
          { label: label('行政區數', 'Districts'), value: summary.districtCount },
          { label: label('分區名稱數', 'Zoning names'), value: summary.uniqueZoningNameCount.toLocaleString() },
          { label: label('來源筆數合計', 'Source count'), value: summary.totalSourceRecordCount.toLocaleString() },
          { label: label('面積合計', 'Total area'), value: formatArea(summary.totalAreaSquareMeters, language) },
          {
            label: label('建蔽率列數', 'Rows with BCR'),
            value: `${summary.recordsWithBuildingCoverageRatio.toLocaleString()} / ${summary.totalRecords.toLocaleString()}`,
          },
          {
            label: label('容積率列數', 'Rows with FAR'),
            value: `${summary.recordsWithFloorAreaRatioUpperLimit.toLocaleString()} / ${summary.totalRecords.toLocaleString()}`,
          },
          {
            label: label('最高建蔽率', 'Max BCR'),
            value: formatSourcePercent(summary.maxBuildingCoverageRatioPercent),
          },
          {
            label: label('最高容積率', 'Max FAR'),
            value: formatSourcePercent(summary.maxFloorAreaRatioUpperLimitPercent),
          },
          {
            label: label('最大面積類別', 'Largest category'),
            value: summary.largestZoningCategoryByArea
              ? zoningCategoryLabel(summary.largestZoningCategoryByArea, language)
              : '—',
          },
          {
            label: label('最大面積行政區', 'Largest district'),
            value: districtLabel(summary.largestDistrictByArea, language),
          },
          {
            label: label('公共/開放空間占比', 'Public/open-space share'),
            value: formatPercent(summary.publicFacilityOpenSpaceAreaShare),
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={label('各行政區土地使用面積', 'Land-Use Area by District')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.byDistrict}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="districtName"
                angle={-35}
                textAnchor="end"
                height={72}
                tickFormatter={(value) => districtLabel(value, language)}
              />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalAreaHectares" name={label('面積[公頃]', 'Area [ha]')} fill="#356f9d" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('土地使用類別面積', 'Area by Zoning Category')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={summary.byZoningCategory
                .slice(0, 12)
                .map((item) => ({ ...item, label: zoningCategoryLabel(item.zoningCategory, language) }))}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" angle={-30} textAnchor="end" height={84} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalAreaHectares" name={label('面積[公頃]', 'Area [ha]')} fill="#737d68" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('主要分區名稱面積', 'Top Zoning Names by Area')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.topZoningNamesByArea.slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="zoningName" angle={-30} textAnchor="end" height={84} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalAreaSquareMeters" name={label('面積[平方公尺]', 'Area [sqm]')} fill="#c58a43" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('各行政區平均容積率上限', 'Average FAR Upper Limit by District')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.byDistrict}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="districtName"
                angle={-35}
                textAnchor="end"
                height={72}
                tickFormatter={(value) => districtLabel(value, language)}
              />
              <YAxis tickFormatter={(value) => `${value}%`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar
                dataKey="averageFloorAreaRatioUpperLimitPercent"
                name={label('平均容積率上限', 'Average FAR upper limit')}
                fill="#b24738"
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('建蔽率與容積率資料完整度', 'BCR / FAR Availability')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={ratioPresence}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="value" name={label('列數', 'Rows')} fill="#775f86" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('開發強度分布', 'Development Intensity Distribution')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={summary.byDevelopmentIntensityCategory.map((item) => ({
                ...item,
                label: developmentIntensityLabel(item.developmentIntensityCategory, language),
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" angle={-25} textAnchor="end" height={72} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="recordRows" name={label('列數', 'Rows')} fill="#408579" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection
          title={label('建蔽率與容積率散布', 'BCR vs FAR Scatter')}
          note={label(
            '僅顯示同時有建蔽率與容積率的列；點位不是地圖坐標。',
            'Only rows with both BCR and FAR are shown; points are not map coordinates.',
          )}
        >
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="buildingCoverageRatioPercent" name={label('建蔽率', 'BCR')} type="number" unit="%" />
              <YAxis dataKey="floorAreaRatioUpperLimitPercent" name={label('容積率', 'FAR')} type="number" unit="%" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter name={label('分區列', 'Zoning rows')} data={scatter} fill="#356f9d" />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{label('土地使用管制資料表', 'Land Use Control Table')}</h2>
        <details className="filters" open>
          <summary>{copy[language].filters}</summary>
          <div className="filter-grid">
            <label>
              <span>{copy[language].district}</span>
              <select value={district} onChange={(event) => setDistrict(event.target.value)}>
                <option value="">{copy[language].allDistricts}</option>
                {DISTRICTS.map((item) => (
                  <option key={item} value={item}>
                    {districtLabel(item, language)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('土地使用類別', 'Zoning category')}</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">{label('全部類別', 'All categories')}</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {zoningCategoryLabel(item, language)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('開發強度', 'Intensity')}</span>
              <select value={intensity} onChange={(event) => setIntensity(event.target.value)}>
                <option value="">{label('全部', 'All')}</option>
                {intensities.map((item) => (
                  <option key={item} value={item}>
                    {developmentIntensityLabel(item, language)}
                  </option>
                ))}
              </select>
            </label>
            <label className="search-field">
              <span>{label('搜尋', 'Search')}</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={label('搜尋行政區或分區名稱', 'Search district or zoning name')}
                type="search"
              />
            </label>
          </div>
        </details>
        <p className="notice">
          {label(
            '估算欄位只在來源建蔽率或容積率存在時產生，缺值不補值；0 會保留為來源明確的 0。',
            'Estimate fields are generated only when source BCR/FAR exists. Missing values are not imputed; explicit 0 is preserved as a source value.',
          )}
        </p>
        <p className="table-count">
          {filtered.length.toLocaleString()} {label('筆紀錄', 'records')}
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  label('行政區', 'District'),
                  label('分區', 'Zoning'),
                  label('類別', 'Category'),
                  label('筆數', 'Count'),
                  label('建蔽率', 'BCR'),
                  label('容積率上限', 'FAR upper'),
                  label('面積', 'Area'),
                  label('公頃', 'Hectares'),
                  label('區內占比', 'District share'),
                  label('開發強度', 'Intensity'),
                ].map((item) => (
                  <th key={item}>{item}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{districtLabel(record.districtName, language)}</td>
                  <th>{record.zoningName}</th>
                  <td>{zoningCategoryLabel(record.zoningCategory, language)}</td>
                  <td>{record.recordCount.toLocaleString()}</td>
                  <td>{formatSourcePercent(record.buildingCoverageRatioPercent)}</td>
                  <td>{formatSourcePercent(record.floorAreaRatioUpperLimitPercent)}</td>
                  <td>
                    {record.areaSquareMeters.toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', {
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td>
                    {record.areaHectares.toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', {
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td>{formatPercent(record.areaShareWithinDistrict)}</td>
                  <td>{developmentIntensityLabel(record.developmentIntensityCategory, language)}</td>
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
  const [landUseZoningRecords, landUseZoningSummary] = await Promise.all([
    loadRows<LandUseZoningControlRecord[]>('land-use-zoning-control-summary.json', signal),
    loadSummary<LandUseZoningControlSummary>('land-use-zoning-control-summary-stats.json', signal),
  ]);
  return { landUseZoningRecords, landUseZoningSummary };
}
export default withData(loadData, (data, language) => (
  <LandUseZoningControlSummaryView
    records={data.landUseZoningRecords}
    summary={data.landUseZoningSummary}
    language={language}
  />
));
