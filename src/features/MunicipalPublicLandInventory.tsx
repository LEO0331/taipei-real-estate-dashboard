import { useDatasetRequest, loadRows } from './resources';
import { type Language } from '../models';
import { useState, useEffect } from 'react';
import { csvCell } from '../utils/csv';
import { MetricStrip } from './Charts';
import { formatNtd, districtLabel, formatPercent } from './presentation';
function MunicipalPublicLandInventory({ records, language }: { records: PublicLandRecord[]; language: Language }) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const [agency, setAgency] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const agencies = [...new Set(records.map((r) => r.managingAgency).filter((v): v is string => !!v))].sort();
  const filtered = records.filter(
    (r) =>
      (!agency || r.managingAgency === agency) &&
      (!search ||
        `${r.managingAgency} ${r.landIdentifier} ${r.districtName}`.toLowerCase().includes(search.toLowerCase())),
  );
  const total = (key: 'parcelAreaSquareMeters' | 'ownershipShareAreaSquareMeters' | 'recordedValue') =>
    filtered.reduce((sum, r) => sum + (r[key] ?? 0), 0);
  const pages = Math.max(1, Math.ceil(filtered.length / 25));
  const visible = filtered.slice((page - 1) * 25, page * 25);
  useEffect(() => setPage(1), [agency, search]);
  const exportCsv = () => {
    const url = URL.createObjectURL(
      new Blob(
        [
          [
            'agency,landIdentifier,district,parcelAreaSquareMeters,ownershipShareAreaSquareMeters,ownershipShareRatio,recordedValue,recordedValuePerOwnedSquareMeter',
            ...filtered.map((r) =>
              [
                r.managingAgency,
                r.landIdentifier,
                r.districtName,
                r.parcelAreaSquareMeters,
                r.ownershipShareAreaSquareMeters,
                r.ownershipShareRatio,
                r.recordedValue,
                r.recordedValuePerOwnedSquareMeter,
              ]
                .map(csvCell)
                .join(','),
            ),
          ].join('\n'),
        ],
        { type: 'text/csv;charset=utf-8' },
      ),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'municipal-public-land-inventory-filtered.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };
  return (
    <>
      <section className="section-intro">
        <h2>{label('市有公用土地清冊', 'Municipal Public-Use Land Inventory')}</h2>
        <p className="notice">
          {label(
            '本資料為市有公用土地的公開清冊，僅供市有土地、公共資產及帳列資料分析。列帳金額不是市價、公告土地現值、交易價格、開發價值或出售價格；資料不代表土地目前可供使用、出售、出租、開發或不受權利及使用限制。',
            'This dataset is a public inventory of municipally owned public-use land. Recorded value is not market value, announced land value, transaction price, development value, or sale price. It does not indicate availability, sale, lease, development, or unrestricted title.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('土地紀錄', 'Land records'), value: String(filtered.length) },
          {
            label: label('管理機關', 'Managing agencies'),
            value: String(new Set(filtered.map((r) => r.managingAgency).filter(Boolean)).size),
          },
          {
            label: label('可辨識行政區', 'Identifiable districts'),
            value: String(new Set(filtered.map((r) => r.districtName).filter(Boolean)).size),
          },
          {
            label: label('宗地面積（㎡）', 'Parcel area (m²)'),
            value: total('parcelAreaSquareMeters').toLocaleString(),
          },
          {
            label: label('持分面積（㎡）', 'Owned-share area (m²)'),
            value: total('ownershipShareAreaSquareMeters').toLocaleString(),
          },
          { label: label('列帳金額', 'Recorded value'), value: formatNtd(total('recordedValue'), language) },
        ]}
      />
      <section className="analysis-list">
        <h2>{label('土地清冊', 'Land Inventory')}</h2>
        <div className="filter-grid">
          <label>
            <span>{label('管理機關', 'Managing agency')}</span>
            <select value={agency} onChange={(e) => setAgency(e.target.value)}>
              <option value="">{label('全部', 'All')}</option>
              {agencies.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label className="search-field">
            <span>{label('搜尋', 'Search')}</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={label('搜尋機關、土地標示或行政區', 'Search agency, land identifier, or district')}
            />
          </label>
        </div>
        <button className="link-button" onClick={exportCsv}>
          {label('下載目前篩選 CSV', 'Download filtered CSV')}
        </button>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  label('管理機關', 'Agency'),
                  label('土地標示名稱', 'Land identifier'),
                  label('行政區', 'District'),
                  label('宗地面積（㎡）', 'Parcel area (m²)'),
                  label('持分面積（㎡）', 'Owned-share area (m²)'),
                  label('持分比率（推導）', 'Ownership ratio (derived)'),
                  label('列帳金額', 'Recorded value'),
                  label('每持分㎡列帳金額（推導）', 'Recorded value per owned m² (derived)'),
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id}>
                  <td>{r.managingAgency ?? '—'}</td>
                  <td>{r.landIdentifier ?? '—'}</td>
                  <td>{districtLabel(r.districtName, language)}</td>
                  <td>{r.parcelAreaSquareMeters?.toLocaleString() ?? '—'}</td>
                  <td>{r.ownershipShareAreaSquareMeters?.toLocaleString() ?? '—'}</td>
                  <td>{formatPercent(r.ownershipShareRatio)}</td>
                  <td>{formatNtd(r.recordedValue, language)}</td>
                  <td>{formatNtd(r.recordedValuePerOwnedSquareMeter, language)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <nav className="pagination">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            {label('上一頁', 'Previous')}
          </button>
          <span>
            {page} / {pages}
          </span>
          <button disabled={page === pages} onClick={() => setPage((p) => p + 1)}>
            {label('下一頁', 'Next')}
          </button>
        </nav>
      </section>
    </>
  );
}

type PublicLandRecord = {
  id: string;
  managingAgency?: string;
  landIdentifier?: string;
  parcelAreaSquareMeters?: number;
  ownershipShareAreaSquareMeters?: number;
  recordedValue?: number;
  recordedValuePerOwnedSquareMeter?: number;
  ownershipShareRatio?: number;
  districtName?: string;
};
export default MunicipalPublicLandInventory;

function loadLand(signal: AbortSignal) {
  return loadRows<PublicLandRecord[]>('municipal-public-land-inventory/records.json', signal);
}
// Retain the inventory or its retry state across visits, but never fetch before the first selection.
export function usePublicLand(active: boolean) {
  const [requested, setRequested] = useState(false);
  useEffect(() => {
    if (active) setRequested(true);
  }, [active]);
  return useDatasetRequest(requested ? loadLand : null);
}
