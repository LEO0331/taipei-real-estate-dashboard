import { useEffect, useId, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { districtEn } from './i18n';
import type { Language } from './models';
import type { ConstructionPermitMetadata, ConstructionPermitRecord, ConstructionPermitSummary } from './types/constructionPermits';
import { csvRow } from './utils/csv';
import './constructionPermits.css';

const base = import.meta.env.BASE_URL;
const pageSize = 15;
type Bundle = { records: ConstructionPermitRecord[]; metadata: ConstructionPermitMetadata; summary: ConstructionPermitSummary };
type LoadState = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; bundle: Bundle };
type Filters = { district: string; month: string; constructionType: string; search: string };
const emptyFilters: Filters = { district: '', month: '', constructionType: '', search: '' };

function sumReported(records: ConstructionPermitRecord[], field: 'householdCount' | 'buildingAreaSqm') {
  const values = records.map(record => record[field]).filter((value): value is number => value !== null);
  return { total: values.length ? values.reduce((sum, value) => sum + value, 0) : null, known: values.length };
}

export default function ConstructionPermits({ language }: { language: Language }) {
  const filterId = useId();
  const t = (zh: string, en: string) => language === 'zh' ? zh : en;
  const locale = language === 'zh' ? 'zh-TW' : 'en-US';
  const number = (value: number | null, digits = 0) => value === null ? '—' : value.toLocaleString(locale, { maximumFractionDigits: digits });
  const districtLabel = (value: string | null) => !value || value === 'unknown' ? t('未提供／不明', 'Not reported / unknown') : language === 'en' ? districtEn[value] ?? value : value;
  const typeLabel = (value: string) => ({ 新建: t('新建', 'New construction'), 增建: t('增建', 'Extension'), 修建: t('修建', 'Repair') })[value] ?? (value || t('未提供', 'Not reported'));
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    setLoad({ status: 'loading' });
    const read = async (file: string) => {
      const response = await fetch(`${base}data/construction-permits/${file}.json`, { signal: controller.signal });
      if (!response.ok) throw new Error(`Construction-permit ${file} unavailable`);
      return response.json();
    };
    Promise.all([read('records'), read('metadata'), read('summary')]).then(([records, metadata, summary]) => {
      if (!Array.isArray(records) || !metadata || !summary || metadata.recordCount !== records.length || summary.totalRecords !== records.length ||
        !records.every(record => typeof record.id === 'string' && typeof record.permitNumber === 'string' && typeof record.issueDate === 'string' &&
          Array.isArray(record.addresses) && Array.isArray(record.landSections) && Array.isArray(record.floorDescriptions) && record.sourceRaw &&
          [record.householdCount, record.buildingAreaSqm].every(value => value === null || typeof value === 'number' && Number.isFinite(value)))) {
        throw new Error('Incompatible construction-permit snapshot');
      }
      if (!controller.signal.aborted) setLoad({ status: 'ready', bundle: { records, metadata, summary } });
    }).catch(() => { if (!controller.signal.aborted) setLoad({ status: 'failed' }); });
    return () => controller.abort();
  }, [attempt]);

  const records = load.status === 'ready' ? load.bundle.records : [];
  const filtered = useMemo(() => {
    const term = filters.search.trim().toLocaleLowerCase();
    return records.filter(record =>
      (!filters.district || (record.district ?? 'unknown') === filters.district) &&
      (!filters.month || record.issueDate.startsWith(filters.month)) &&
      (!filters.constructionType || record.constructionTypeRaw === filters.constructionType) &&
      (!term || [record.permitNumber, record.zoningRaw, record.structureTypeRaw, ...record.addresses].join(' ').toLocaleLowerCase().includes(term)),
    ).sort((a, b) => b.issueDate.localeCompare(a.issueDate) || a.permitNumber.localeCompare(b.permitNumber));
  }, [records, filters]);
  const districts = [...new Set(records.map(record => record.district ?? 'unknown'))].sort((a, b) => a.localeCompare(b, 'zh-Hant'));
  const months = [...new Set(records.map(record => record.issueDate.slice(0, 7)))].sort();
  const types = [...new Set(records.map(record => record.constructionTypeRaw))].sort();
  const monthlyCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const record of filtered) { const month = record.issueDate.slice(0, 7); counts.set(month, (counts.get(month) ?? 0) + 1); }
    return [...counts].sort(([a], [b]) => a.localeCompare(b)).map(([month, count]) => ({ month, count }));
  }, [filtered]);
  const districtCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const record of filtered) { const district = record.district ?? 'unknown'; counts.set(district, (counts.get(district) ?? 0) + 1); }
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-Hant')).map(([district, count]) => ({ district, count }));
  }, [filtered]);
  const households = sumReported(filtered, 'householdCount');
  const footprint = sumReported(filtered, 'buildingAreaSqm');
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const changeFilter = (key: keyof Filters, value: string) => { setFilters(previous => ({ ...previous, [key]: value })); setPage(1); };
  const reset = () => { setFilters(emptyFilters); setPage(1); };

  function exportCsv() {
    const headers = [t('執照號碼', 'Permit number'), t('發照日期', 'Issue date'), t('行政區', 'District'), t('建造類別（原文）', 'Construction type (source)'),
      t('構造種類（原文）', 'Structure (source)'), t('使用分區（原文）', 'Zoning (source)'), t('戶數（來源登載）', 'Reported households'),
      t('棟數', 'Buildings'), t('地上層數', 'Above-ground floors'), t('地下層數', 'Underground floors'), t('建築面積（平方公尺）', 'Building footprint (m²)'),
      t('工程金額（元，非市價）', 'Reported engineering amount (NTD, not market value)'), t('地址（原文）', 'Addresses (source)'),
      t('地段地號（原文）', 'Land sections (source)'), t('樓層說明（原文）', 'Floor descriptions (source)'), t('發照日期（原文）', 'Issue date (source)'),
      t('建築期限（原文）', 'Construction deadline (source)'), t('原始選取欄位（JSON）', 'Selected raw fields (JSON)')];
    const rows = filtered.map(record => csvRow([record.permitNumber, record.issueDate, record.district ?? '', record.constructionTypeRaw,
      record.structureTypeRaw, record.zoningRaw, record.householdCount, record.buildingCount, record.aboveGroundFloors, record.undergroundFloors,
      record.buildingAreaSqm, record.projectCostNtd, record.addresses.join('\n'), record.landSections.join('\n'), record.floorDescriptions.join('\n'),
      record.issueDateRaw, record.constructionDeadlineRaw, JSON.stringify(record.sourceRaw)]));
    const url = URL.createObjectURL(new Blob(['\uFEFF', [csvRow(headers), ...rows].join('\r\n')], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url; link.download = `taipei-construction-permits-${language}.csv`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  if (load.status === 'loading') return <div className="construction-permits"><p className="status" role="status">{t('正在載入建造執照資料…', 'Loading construction permits…')}</p></div>;
  if (load.status === 'failed') return <div className="construction-permits construction-load-error"><p role="alert">{t('無法取得建造執照資料，請重試。', 'Construction-permit data is unavailable. Please retry.')}</p><button className="link-button" type="button" onClick={() => setAttempt(value => value + 1)}>{t('重試', 'Retry')}</button></div>;
  const { metadata } = load.bundle;
  const rawLabels: Record<string, string> = {
    執照年度: t('執照年度', 'Permit year'), 執照號碼: t('執照號碼', 'Permit number'), 發照日期: t('發照日期', 'Issue date'),
    建造類別: t('建造類別', 'Construction type'), 構造種類: t('構造種類', 'Structure'), 使用分區: t('使用分區', 'Zoning'),
    幢數: t('幢數', 'Blocks'), 棟數: t('棟數', 'Buildings'), 地上層數: t('地上層數', 'Above-ground floors'), 地下層數: t('地下層數', 'Underground floors'),
    戶數: t('戶數', 'Households'), 建築面積: t('建築面積（平方公尺）', 'Building footprint (m²)'), 騎樓基地面積: t('騎樓基地面積（平方公尺）', 'Arcade site area (m²)'),
    其他基地面積: t('其他基地面積（平方公尺）', 'Other site area (m²)'), 工程金額: t('工程金額（元）', 'Engineering amount (NTD)'),
    建築期限: t('建築期限', 'Construction deadline'), 地址: t('地址', 'Addresses'), 地段號: t('地段地號', 'Land sections'), 樓層: t('樓層說明', 'Floor descriptions'),
  };
  const countsTable = (rows: { label: string; count: number }[], heading: string) => <details className="construction-chart-data"><summary>{t('檢視圖表數據', 'View chart data')}</summary><table><thead><tr><th>{heading}</th><th>{t('執照件數', 'Permits')}</th></tr></thead><tbody>{rows.map(row => <tr key={row.label}><td>{row.label}</td><td>{number(row.count)}</td></tr>)}</tbody></table></details>;

  return <div className="construction-permits">
    <section className="section-intro">
      <h2>{t('建造執照', 'Construction Permits')}</h2>
      <p>{t('依臺北市當年度建造執照公開資料，查看已核發執照的月份、行政區與建造類別分布。', 'Explore issue-month, district and construction-type distributions in Taipei’s current-year construction-permit records.')}</p>
      <p className="notice">{t('核發執照不代表已開工或已完工。戶數含來源登載的不同用途，不等於住宅供給；建築面積是建築投影面積，不是總樓地板面積。', 'An issued permit does not establish a construction start or completion. Reported households include different uses and do not measure residential supply. Building area is the building footprint, not total floor area.')}</p>
      <dl className="construction-source-dates">
        <div><dt>{t('實際發照日期範圍', 'Observed issue dates')}</dt><dd>{metadata.coverageStart} – {metadata.coverageEnd}</dd></div>
        <div><dt>{t('官方資源更新', 'Official resource updated')}</dt><dd>{metadata.resourceUpdatedAt}</dd></div>
        <div><dt>{t('資料擷取（臺北時間）', 'Retrieved (Taipei time)')}</dt><dd>{new Date(metadata.retrievedAt).toLocaleString(locale, { timeZone: 'Asia/Taipei' })}</dd></div>
      </dl>
      <p className="muted">{t('來源：臺北市政府都市發展局建築管理工程處。', 'Source: Taipei City Construction Management Office, Department of Urban Development.')} <a href={metadata.sourceUrl} target="_blank" rel="noreferrer">{t('官方資料集', 'Official dataset')}</a></p>
    </section>

    <section className="construction-filters" aria-label={t('篩選建造執照', 'Filter construction permits')}>
      <div className="filter-grid">
        <label><span id={`${filterId}-district`}>{t('行政區', 'District')}</span><select aria-labelledby={`${filterId}-district`} value={filters.district} onChange={event => changeFilter('district', event.target.value)}><option value="">{t('全部行政區', 'All districts')}</option>{districts.map(value => <option key={value} value={value}>{districtLabel(value)}</option>)}</select></label>
        <label><span id={`${filterId}-month`}>{t('發照月份', 'Issue month')}</span><select aria-labelledby={`${filterId}-month`} value={filters.month} onChange={event => changeFilter('month', event.target.value)}><option value="">{t('全部月份', 'All months')}</option>{months.map(value => <option key={value}>{value}</option>)}</select></label>
        <label><span id={`${filterId}-type`}>{t('建造類別', 'Construction type')}</span><select aria-labelledby={`${filterId}-type`} value={filters.constructionType} onChange={event => changeFilter('constructionType', event.target.value)}><option value="">{t('全部類別', 'All types')}</option>{types.map(value => <option key={value} value={value}>{typeLabel(value)}</option>)}</select></label>
        <label><span id={`${filterId}-search`}>{t('關鍵字', 'Keyword')}</span><input aria-labelledby={`${filterId}-search`} type="search" value={filters.search} onChange={event => changeFilter('search', event.target.value)} placeholder={t('執照、地址、使用分區或構造', 'Permit, address, zoning or structure')} /></label>
      </div>
      <div className="construction-actions"><button className="link-button" type="button" onClick={reset}>{t('清除篩選', 'Clear filters')}</button><button className="link-button" type="button" disabled={!filtered.length} onClick={exportCsv}>{t('匯出 CSV', 'Export CSV')}</button><p role="status" aria-live="polite">{t(`符合 ${filtered.length} 件，共 ${records.length} 件執照`, `${filtered.length} matching permits of ${records.length}`)}</p></div>
    </section>

    <section className="metric-strip" aria-label={t('篩選結果摘要', 'Filtered summary')}>
      <article className="metric"><span>{t('執照件數', 'Permits')}</span><strong>{number(filtered.length)}</strong></article>
      <article className="metric"><span>{t('來源登載戶數合計（不同用途）', 'Reported households (mixed uses)')}</span><strong>{number(households.total)}</strong><small>{t(`${households.known} 件有值`, `${households.known} permits report a value`)}</small></article>
      <article className="metric"><span>{t('建築投影面積合計（平方公尺）', 'Total building footprint (m²)')}</span><strong>{number(footprint.total, 2)}</strong><small>{t(`${footprint.known} 件有值`, `${footprint.known} permits report a value`)}</small></article>
      <article className="metric"><span>{t('篩選結果發照日期範圍', 'Matching issue-date range')}</span><strong>{filtered.length ? `${filtered.at(-1)!.issueDate} – ${filtered[0].issueDate}` : '—'}</strong></article>
    </section>

    {filtered.length ? <section className="chart-grid">
      <article className="chart-section"><h2>{t('各月核發件數', 'Permits by issue month')}</h2><div className="construction-chart" role="img" aria-label={t('各月份核發執照件數長條圖，數據表如下', 'Bar chart of permits by issue month; data table follows')}><ResponsiveContainer width="100%" height={300}><BarChart data={monthlyCounts} margin={{ top: 10, right: 15, bottom: 25, left: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" angle={-35} textAnchor="end" height={50} tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} width={38} /><Tooltip formatter={value => [number(Number(value)), t('執照件數', 'Permits')]} /><Bar dataKey="count" fill="#356f9d" isAnimationActive={false} /></BarChart></ResponsiveContainer></div>{countsTable(monthlyCounts.map(row => ({ label: row.month, count: row.count })), t('發照月份', 'Issue month'))}</article>
      <article className="chart-section"><h2>{t('各行政區核發件數', 'Permits by district')}</h2><div className="construction-chart" role="img" aria-label={t('各行政區核發執照件數長條圖，數據表如下', 'Bar chart of permits by district; data table follows')}><ResponsiveContainer width="100%" height={Math.max(300, districtCounts.length * 32)}><BarChart data={districtCounts.map(row => ({ ...row, label: districtLabel(row.district) }))} layout="vertical" margin={{ top: 5, right: 20, bottom: 5, left: 0 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="label" width={90} tick={{ fontSize: 12 }} /><Tooltip formatter={value => [number(Number(value)), t('執照件數', 'Permits')]} /><Bar dataKey="count" fill="#b24738" isAnimationActive={false} /></BarChart></ResponsiveContainer></div>{countsTable(districtCounts.map(row => ({ label: districtLabel(row.district), count: row.count })), t('行政區', 'District'))}</article>
    </section> : <p className="construction-empty">{t('沒有符合條件的執照。請調整或清除篩選。', 'No permits match these filters. Adjust or clear the filters.')}</p>}

    <section className="chart-section"><h2>{t('執照明細', 'Permit records')}</h2>
      <p className="muted">{t('地址、構造、分區與原始欄位依來源原文保留；未推定座標或所有權。', 'Addresses, structures, zoning and raw fields retain the source text. No coordinates or ownership are inferred.')}</p>
      <div className="table-wrap"><table><thead><tr><th>{t('執照號碼', 'Permit number')}</th><th>{t('發照日期', 'Issue date')}</th><th>{t('行政區', 'District')}</th><th>{t('建造類別', 'Construction type')}</th><th>{t('來源登載戶數', 'Reported households')}</th><th>{t('建築投影面積（㎡）', 'Footprint (m²)')}</th><th>{t('來源明細', 'Source details')}</th></tr></thead><tbody>
        {visible.map(record => <tr key={record.id}><td>{record.permitNumber}</td><td>{record.issueDate}</td><td>{districtLabel(record.district)}</td><td>{typeLabel(record.constructionTypeRaw)}</td><td>{number(record.householdCount)}</td><td>{number(record.buildingAreaSqm, 2)}</td><td><details className="construction-record-detail"><summary>{t('查看', 'View')} {record.permitNumber}</summary><p>{t('原始來源欄位（原文）', 'Raw source fields (original text)')}</p><dl>{Object.entries(record.sourceRaw).map(([key, value]) => <div key={key}><dt>{rawLabels[key] ?? key}</dt><dd>{Array.isArray(value) ? value.join('\n') || '—' : value || '—'}</dd></div>)}</dl></details></td></tr>)}
        {!visible.length && <tr><td colSpan={7}>{t('沒有符合條件的執照。', 'No matching permits.')}</td></tr>}
      </tbody></table></div>
      {filtered.length > 0 && <div className="pagination"><button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>{t('上一頁', 'Previous')}</button><span aria-live="polite">{t(`第 ${currentPage} / ${pages} 頁`, `Page ${currentPage} of ${pages}`)}</span><button type="button" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>{t('下一頁', 'Next')}</button></div>}
    </section>

    <section className="notes"><h2>{t('資料範圍與計算方式', 'Coverage and methodology')}</h2><p>{t('此快照只收錄當年度來源檔案中的建造執照，不涵蓋全部既有建物或所有開發案。每個執照號碼計為一件；月份取發照日期，行政區只從明載地址辨識。', 'This snapshot contains construction permits in the current-year source file, not all existing buildings or development projects. Each permit number counts once. Months use issue dates; districts come only from explicit source addresses.')}</p><p>{t('戶數與建築面積只加總已提供數值；缺值不補為零，來源的零值仍保留。工程金額是行政登載金額，並非交易價格或市場估值。不同來源與期間的使用執照不在此逐筆串接。', 'Households and footprint sum reported values only. Missing values remain missing and explicit zeros remain zero. Engineering amounts are administrative records, not transaction prices or market valuations. Use permits from other sources and periods are not joined record by record.')}</p><p className="muted">{t('原始檔案 SHA256：', 'Original file SHA256: ')}<code>{metadata.sha256}</code></p></section>
  </div>;
}
