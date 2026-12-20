import {
  type MunicipalIdlePropertyLeaseTenderRecord,
  type MunicipalIdlePropertyLeaseTenderSummary,
  type Language,
} from '../models';
import { useState, useEffect } from 'react';
import { csvCell } from '../utils/csv';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { formatNtd, formatPercent, districtLabel } from './presentation';
import {
  ResponsiveContainer,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
  Line,
  BarChart,
} from 'recharts';
import { loadRows, loadSummary } from './resources';
import { withData } from './withData';
function MunicipalIdlePropertyLeaseTenders({
  records,
  summary,
  language,
}: {
  records: MunicipalIdlePropertyLeaseTenderRecord[];
  summary: MunicipalIdlePropertyLeaseTenderSummary;
  language: Language;
}) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const [year, setYear] = useState('');
  const [district, setDistrict] = useState('');
  const [award, setAward] = useState('');
  const [areaMin, setAreaMin] = useState('');
  const [areaMax, setAreaMax] = useState('');
  const [reserveMin, setReserveMin] = useState('');
  const [reserveMax, setReserveMax] = useState('');
  const [awardedMin, setAwardedMin] = useState('');
  const [awardedMax, setAwardedMax] = useState('');
  const [premiumMin, setPremiumMin] = useState('');
  const [premiumMax, setPremiumMax] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'year' | 'awardedRent' | 'premiumRate'>('year');
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const years = [
    ...new Set(records.map((record) => record.year).filter((value): value is number => value !== undefined)),
  ].sort((a, b) => b - a);
  const districts = [
    ...new Set(records.map((record) => record.districtNameFromLocation).filter((value): value is string => !!value)),
  ].sort();
  const inRange = (value: number | undefined, min: string, max: string) =>
    (!min || (value !== undefined && value >= Number(min))) && (!max || (value !== undefined && value <= Number(max)));
  const filtered = records.filter(
    (record) =>
      (!year || record.year === Number(year)) &&
      (!district || record.districtNameFromLocation === district) &&
      (!award || (award === 'awarded' ? record.hasAwardedRent : !record.hasAwardedRent)) &&
      inRange(record.leasedAreaSquareMeters, areaMin, areaMax) &&
      inRange(record.reserveRent, reserveMin, reserveMax) &&
      inRange(record.awardedRent, awardedMin, awardedMax) &&
      inRange(record.premiumRate === undefined ? undefined : record.premiumRate * 100, premiumMin, premiumMax) &&
      (!search ||
        `${record.caseNameRaw ?? ''} ${record.propertyLocationRaw ?? ''} ${record.districtNameFromLocation ?? ''} ${record.year ?? ''}`
          .toLowerCase()
          .includes(search.toLowerCase())),
  );
  const ordered = [...filtered].sort((a, b) => {
    const values =
      sort === 'year'
        ? [a.year, b.year]
        : sort === 'awardedRent'
          ? [a.awardedRent, b.awardedRent]
          : [a.premiumRate, b.premiumRate];
    const result = (values[0] ?? -Infinity) - (values[1] ?? -Infinity);
    return direction === 'asc' ? result : -result;
  });
  const sum = (key: 'leasedAreaSquareMeters' | 'reserveRent' | 'awardedRent') =>
    filtered.reduce((total, record) => total + (record[key] ?? 0), 0);
  const values = (key: 'awardedRent' | 'awardedRentPerSquareMeter' | 'premiumRate') =>
    filtered.map((record) => record[key]).filter((value): value is number => value !== undefined);
  const median = (items: number[]) => {
    const sorted = [...items].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length ? (sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2) : undefined;
  };
  const byYear = years.map((item) => {
    const matching = filtered.filter((record) => record.year === item);
    return {
      year: item,
      recordCount: matching.length,
      totalLeasedAreaSquareMeters: matching.reduce((total, record) => total + (record.leasedAreaSquareMeters ?? 0), 0),
      totalReserveRent: matching.reduce((total, record) => total + (record.reserveRent ?? 0), 0),
      totalAwardedRent: matching.reduce((total, record) => total + (record.awardedRent ?? 0), 0),
    };
  });
  const byDistrict = districts
    .map((item) => ({
      districtName: item,
      recordCount: filtered.filter((record) => record.districtNameFromLocation === item).length,
    }))
    .filter((item) => item.recordCount);
  const histogram = (items: number[], cuts: number[]) =>
    cuts.map((cut, index) => ({
      band: index === cuts.length - 1 ? `${cut}+` : `${cut}–${cuts[index + 1]}`,
      records: items.filter((value) => value >= cut && (index === cuts.length - 1 || value < cuts[index + 1])).length,
    }));
  const premiumDistribution = histogram(
    values('premiumRate').map((value) => value * 100),
    [-100, 0, 25, 50, 100],
  );
  const awardedPerSqmDistribution = histogram(values('awardedRentPerSquareMeter'), [0, 1_000, 5_000, 10_000, 25_000]);
  useEffect(
    () => setPage(1),
    [
      year,
      district,
      award,
      areaMin,
      areaMax,
      reserveMin,
      reserveMax,
      awardedMin,
      awardedMax,
      premiumMin,
      premiumMax,
      search,
      sort,
      direction,
    ],
  );
  const pageSize = 20;
  const pages = Math.max(1, Math.ceil(ordered.length / pageSize));
  const visible = ordered.slice((Math.min(page, pages) - 1) * pageSize, Math.min(page, pages) * pageSize);
  const switchSort = (next: typeof sort) => {
    if (sort === next) setDirection((value) => (value === 'asc' ? 'desc' : 'asc'));
    else {
      setSort(next);
      setDirection('desc');
    }
  };
  const downloadCsv = () => {
    const columns = [
      'year',
      'caseName',
      'propertyLocation',
      'district',
      'leasedAreaSquareMeters',
      'reserveRent',
      'awardedRent',
      'premiumAmount',
      'premiumRate',
      'awardedRentPerSquareMeter',
    ];
    const rows = ordered.map((record) =>
      [
        record.year,
        record.caseNameRaw,
        record.propertyLocationRaw,
        record.districtNameFromLocation,
        record.leasedAreaSquareMeters,
        record.reserveRent,
        record.awardedRent,
        record.premiumAmount,
        record.premiumRate,
        record.awardedRentPerSquareMeter,
      ]
        .map(csvCell)
        .join(','),
    );
    const url = URL.createObjectURL(
      new Blob([[columns.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' }),
    );
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'municipal-idle-property-lease-tenders-filtered.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const missing = '—';
  return (
    <>
      <section className="section-intro">
        <h2>{label('市有閒置房地出租招標', 'Municipal Idle Property Lease Tenders')}</h2>
        <p>
          {label(
            '依年度、案件、出租面積、標租底價、得標價與來源位置文字，探索臺北市公開的市有閒置房地出租招標歷史紀錄。',
            'Explore historical public municipal idle-property lease tender records by year, case, leased area, reserve rent, awarded rent, and source location text.',
          )}
        </p>
        <p className="notice">
          {label(
            '本資料為臺北市市有閒置房地出租招標歷史公開紀錄，僅供市有財產、出租與招標結果分析。標租底價、得標價、出租面積與位置不代表目前可供出租、現行租金、市場租金、可使用性、完整權利狀態、土地使用限制、投資價值或未來報酬。請向臺北市政府財政局及官方招標文件查證實際招標條件、價格單位、租期與案件狀態。',
            'This dataset contains historical public records of Taipei municipal idle-property lease tenders. It is for analysis of municipal property, leasing, and tender results only. Reserve prices, awarded prices, leased areas, and locations do not confirm current availability, current rent, market rent, usability, complete title status, land-use restrictions, investment value, or future returns. Verify actual tender terms, price units, lease periods, and case status through Taipei City Department of Finance and official tender documents.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('招標紀錄', 'Tender records'), value: filtered.length.toLocaleString() },
          {
            label: label('最新可用年度', 'Latest available year'),
            value: String(
              filtered
                .map((record) => record.year)
                .filter((value): value is number => value !== undefined)
                .sort()
                .at(-1) ?? missing,
            ),
          },
          {
            label: label('出租面積（㎡）', 'Leased area (m²)'),
            value: sum('leasedAreaSquareMeters').toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', {
              maximumFractionDigits: 1,
            }),
          },
          { label: label('標租底價', 'Reserve rent'), value: formatNtd(sum('reserveRent'), language) },
          { label: label('得標價', 'Awarded rent'), value: formatNtd(sum('awardedRent'), language) },
          {
            label: label('有得標價紀錄', 'Records with awarded prices'),
            value: values('awardedRent').length.toLocaleString(),
          },
          {
            label: label('得標價中位數', 'Median awarded rent'),
            value: formatNtd(median(values('awardedRent')), language),
          },
          {
            label: label('得標價每㎡中位數', 'Median awarded rent per m²'),
            value: formatNtd(median(values('awardedRentPerSquareMeter')), language),
          },
          {
            label: label('平均溢價率（推導）', 'Average premium rate (derived)'),
            value: formatPercent(
              values('premiumRate').length
                ? values('premiumRate').reduce((total, value) => total + value, 0) / values('premiumRate').length
                : undefined,
            ),
          },
          {
            label: label('最高得標價', 'Highest awarded rent'),
            value: formatNtd(values('awardedRent').length ? Math.max(...values('awardedRent')) : undefined, language),
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={label('年度招標紀錄與出租面積', 'Tender Records and Leased Area by Year')}>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={byYear}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" />
              <YAxis yAxisId="count" />
              <YAxis yAxisId="area" orientation="right" />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Bar yAxisId="count" dataKey="recordCount" name={label('紀錄', 'Records')} fill="#356f9d" />
              <Line
                yAxisId="area"
                dataKey="totalLeasedAreaSquareMeters"
                name={label('面積（㎡）', 'Area (m²)')}
                stroke="#b24738"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('年度標租底價與得標價', 'Reserve versus Awarded Rent by Year')}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byYear}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Bar dataKey="totalReserveRent" name={label('標租底價', 'Reserve')} fill="#c58a43" />
              <Bar dataKey="totalAwardedRent" name={label('得標價', 'Awarded')} fill="#408579" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('溢價率分布（推導）', 'Premium-rate Distribution (Derived)')}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={premiumDistribution}>
              <XAxis dataKey="band" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="records" name={label('紀錄', 'Records')} fill="#775f86" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('得標價每㎡分布（推導）', 'Awarded Rent per m² Distribution (Derived)')}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={awardedPerSqmDistribution}>
              <XAxis dataKey="band" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="records" name={label('紀錄', 'Records')} fill="#737d68" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('可可靠辨識的行政區', 'Records by Reliably Derived District')}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byDistrict}>
              <XAxis dataKey="districtName" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="recordCount" name={label('紀錄', 'Records')} fill="#356f9d" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{label('招標紀錄', 'Tender Records')}</h2>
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
                {districts.map((item) => (
                  <option key={item} value={item}>
                    {districtLabel(item, language)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('得標狀態', 'Award status')}</span>
              <select value={award} onChange={(event) => setAward(event.target.value)}>
                <option value="">{label('全部', 'All')}</option>
                <option value="awarded">{label('有得標價', 'Has awarded price')}</option>
                <option value="not-awarded">{label('無得標價', 'No awarded price')}</option>
              </select>
            </label>
            <label>
              <span>{label('最小出租面積（㎡）', 'Minimum leased area (m²)')}</span>
              <input type="number" min="0" value={areaMin} onChange={(event) => setAreaMin(event.target.value)} />
            </label>
            <label>
              <span>{label('最大出租面積（㎡）', 'Maximum leased area (m²)')}</span>
              <input type="number" min="0" value={areaMax} onChange={(event) => setAreaMax(event.target.value)} />
            </label>
            <label>
              <span>{label('最小標租底價', 'Minimum reserve rent')}</span>
              <input type="number" min="0" value={reserveMin} onChange={(event) => setReserveMin(event.target.value)} />
            </label>
            <label>
              <span>{label('最大標租底價', 'Maximum reserve rent')}</span>
              <input type="number" min="0" value={reserveMax} onChange={(event) => setReserveMax(event.target.value)} />
            </label>
            <label>
              <span>{label('最小得標價', 'Minimum awarded rent')}</span>
              <input type="number" min="0" value={awardedMin} onChange={(event) => setAwardedMin(event.target.value)} />
            </label>
            <label>
              <span>{label('最大得標價', 'Maximum awarded rent')}</span>
              <input type="number" min="0" value={awardedMax} onChange={(event) => setAwardedMax(event.target.value)} />
            </label>
            <label>
              <span>{label('最小溢價率（%）', 'Minimum premium rate (%)')}</span>
              <input type="number" value={premiumMin} onChange={(event) => setPremiumMin(event.target.value)} />
            </label>
            <label>
              <span>{label('最大溢價率（%）', 'Maximum premium rate (%)')}</span>
              <input type="number" value={premiumMax} onChange={(event) => setPremiumMax(event.target.value)} />
            </label>
            <label className="search-field">
              <span>{label('搜尋', 'Search')}</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={label(
                  '搜尋案件、地址或地號、行政區、年度',
                  'Search case, address or land number, district, or year',
                )}
              />
            </label>
          </div>
        </details>
        <div className="table-actions">
          <p className="table-count">
            {ordered.length.toLocaleString()} {label('筆紀錄', 'records')}
          </p>
          <button className="link-button" onClick={downloadCsv}>
            {label('下載目前篩選 CSV', 'Download filtered CSV')}
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>
                  <button className="sort-button" onClick={() => switchSort('year')}>
                    {label('年度', 'Year')}
                  </button>
                </th>
                <th>{label('案件', 'Case')}</th>
                <th>{label('地址或地號', 'Address or land number')}</th>
                <th>{label('行政區', 'District')}</th>
                <th>{label('出租面積（㎡）', 'Leased area (m²)')}</th>
                <th>{label('標租底價', 'Reserve rent')}</th>
                <th>
                  <button className="sort-button" onClick={() => switchSort('awardedRent')}>
                    {label('得標價', 'Awarded rent')}
                  </button>
                </th>
                <th>{label('溢價金額（推導）', 'Premium amount (derived)')}</th>
                <th>
                  <button className="sort-button" onClick={() => switchSort('premiumRate')}>
                    {label('溢價率（推導）', 'Premium rate (derived)')}
                  </button>
                </th>
                <th>{label('得標價每㎡（推導）', 'Awarded rent per m² (derived)')}</th>
                <th>{label('地圖查詢', 'Map lookup')}</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{record.year ?? record.yearRaw ?? missing}</td>
                  <td>{record.caseNameRaw ?? missing}</td>
                  <td>{record.propertyLocationRaw ?? missing}</td>
                  <td>{districtLabel(record.districtNameFromLocation, language)}</td>
                  <td>
                    {record.leasedAreaSquareMeters?.toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', {
                      maximumFractionDigits: 2,
                    }) ?? missing}
                  </td>
                  <td>{formatNtd(record.reserveRent, language)}</td>
                  <td>{formatNtd(record.awardedRent, language)}</td>
                  <td>{formatNtd(record.premiumAmount, language)}</td>
                  <td>{formatPercent(record.premiumRate)}</td>
                  <td>{formatNtd(record.awardedRentPerSquareMeter, language)}</td>
                  <td>
                    {record.externalMapQuery ? (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(record.externalMapQuery)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {label('查詢', 'Search')}
                      </a>
                    ) : (
                      missing
                    )}
                  </td>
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
            {label('第', 'Page')} {Math.min(page, pages)} / {pages}
          </span>
          <button disabled={page === pages} onClick={() => setPage((value) => value + 1)}>
            {label('下一頁', 'Next')}
          </button>
        </nav>
      </section>
      <section className="analysis-list">
        <h2>{label('資料品質', 'Data Quality')}</h2>
        <dl className="detail-list">
          <div>
            <dt>{label('無效年度', 'Invalid years')}</dt>
            <dd>{summary.dataQuality.invalidYearCount}</dd>
          </div>
          <div>
            <dt>{label('無效金額', 'Invalid amounts')}</dt>
            <dd>{summary.dataQuality.invalidAmountCount}</dd>
          </div>
          <div>
            <dt>{label('無效面積', 'Invalid areas')}</dt>
            <dd>{summary.dataQuality.invalidAreaCount}</dd>
          </div>
          <div>
            <dt>{label('重複列', 'Duplicate rows')}</dt>
            <dd>{summary.dataQuality.duplicateCount}</dd>
          </div>
          <div>
            <dt>{label('缺漏欄位值', 'Missing field values')}</dt>
            <dd>{summary.dataQuality.missingFieldCount}</dd>
          </div>
        </dl>
      </section>
      <section className="notes">
        <h2>{label('資料說明', 'Data Notes')}</h2>
        <p>
          {label(
            '所有來源值均以原始字串保留；年度同時支援民國與西元，畫面使用推導後西元年度。面積、標租底價與得標價只在可解析時參與計算；空白、破折號與非數值不會當成零。價格頻率或租期未由來源欄位定義，故本模組不作假設。',
            'All source values are retained as raw strings. ROC and Gregorian years are supported, and the interface shows the derived Gregorian year. Areas and prices contribute only when parseable; blank, dash, and nonnumeric values are not treated as zero. The source does not define pricing frequency or lease period, so this module makes no assumption.',
          )}
        </p>
        <p>
          {label(
            '行政區僅在位置文字清楚包含行政區時推導。地址或地號不完整、土地編號及描述性位置不會被地理編碼；僅含可用街道地址的紀錄提供外部地圖搜尋連結。',
            'A district is derived only when the location text clearly contains one. Incomplete addresses, land numbers, and descriptive locations are not geocoded; only records with a usable street address offer an external map-search link.',
          )}
        </p>
      </section>
    </>
  );
}
async function loadData(signal: AbortSignal) {
  const [municipalIdlePropertyLeaseTenderRecords, municipalIdlePropertyLeaseTenderSummary] = await Promise.all([
    loadRows<MunicipalIdlePropertyLeaseTenderRecord[]>('municipal-idle-property-lease-tenders/records.json', signal),
    loadSummary<MunicipalIdlePropertyLeaseTenderSummary>('municipal-idle-property-lease-tenders/summary.json', signal),
  ]);
  return { municipalIdlePropertyLeaseTenderRecords, municipalIdlePropertyLeaseTenderSummary };
}
export default withData(loadData, (data, language) => (
  <MunicipalIdlePropertyLeaseTenders
    records={data.municipalIdlePropertyLeaseTenderRecords}
    summary={data.municipalIdlePropertyLeaseTenderSummary}
    language={language}
  />
));
