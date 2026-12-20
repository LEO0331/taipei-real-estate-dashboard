import { type RealPriceRecord, type Language, DISTRICTS, type RealPriceRecordType, type BuildingType } from '../models';
import { copy, recordTypeLabel, buildingTypeLabel } from '../i18n';
import { useState, useMemo, useEffect } from 'react';
import { filterRecords } from '../dashboard';
import { districtLabel, formatNtd, formatUnitPrice } from './presentation';
import { loadRows } from './resources';
import { withData } from './withData';
function DataTable({ records, language }: { records: RealPriceRecord[]; language: Language }) {
  const t = copy[language];
  const [district, setDistrict] = useState('');
  const [recordType, setRecordType] = useState('');
  const [buildingType, setBuildingType] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const filteredRecords = useMemo(
    () => filterRecords(records, { district, recordType, buildingType, search }),
    [records, district, recordType, buildingType, search],
  );
  const pages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  useEffect(() => setPage(1), [filteredRecords]);
  const visible = filteredRecords.slice((page - 1) * pageSize, page * pageSize);
  return (
    <>
      <TransactionFilters
        language={language}
        district={district}
        setDistrict={setDistrict}
        recordType={recordType}
        setRecordType={setRecordType}
        buildingType={buildingType}
        setBuildingType={setBuildingType}
        search={search}
        setSearch={setSearch}
      />
      <p className="table-count">
        {filteredRecords.length.toLocaleString()} {language === 'zh' ? '筆紀錄' : 'records'}
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {[
                t.district,
                t.date,
                t.recordType,
                t.target,
                t.buildingType,
                t.location,
                t.totalPrice,
                t.unitPrice,
                t.area,
                t.age,
                t.remarks,
              ].map((label) => (
                <th key={label}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((record) => (
              <tr key={record.id}>
                <td>{districtLabel(record.district, language)}</td>
                <td>{record.transactionDateRaw ?? '—'}</td>
                <td>{recordTypeLabel[record.recordType][language]}</td>
                <td>{record.transactionTargetRaw ?? '—'}</td>
                <td>{record.buildingTypeRaw || buildingTypeLabel[record.buildingType][language]}</td>
                <td>{record.locationText ?? '—'}</td>
                <td>
                  {formatNtd(record.recordType === 'rent' ? record.rentPriceNtd : record.totalPriceNtd, language)}
                </td>
                <td>
                  {record.recordType === 'rent'
                    ? `${record.unitPricePerPingNtd?.toLocaleString() ?? '—'} ${language === 'zh' ? '元/坪/月' : 'NTD/ping/month'}`
                    : formatUnitPrice(record.unitPricePerPingNtd, language)}
                </td>
                <td>{record.buildingAreaPing ? `${record.buildingAreaPing.toFixed(1)} 坪` : '—'}</td>
                <td>
                  {record.buildingAgeYears === undefined
                    ? '—'
                    : `${record.buildingAgeYears} ${language === 'zh' ? '年' : 'yr'}`}
                </td>
                <td>{record.remarks ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav className="pagination" aria-label="Pagination">
        <button disabled={page === 1} onClick={() => setPage((value) => value - 1)}>
          {t.previous}
        </button>
        <span>
          {t.page} {page} / {pages}
        </span>
        <button disabled={page === pages} onClick={() => setPage((value) => value + 1)}>
          {t.next}
        </button>
      </nav>
    </>
  );
}

function TransactionFilters({
  language,
  district,
  setDistrict,
  recordType,
  setRecordType,
  buildingType,
  setBuildingType,
  search,
  setSearch,
}: {
  language: Language;
  district: string;
  setDistrict: (value: string) => void;
  recordType: string;
  setRecordType: (value: string) => void;
  buildingType: string;
  setBuildingType: (value: string) => void;
  search: string;
  setSearch: (value: string) => void;
}) {
  const t = copy[language];
  return (
    <details className="filters" open>
      <summary>{t.transactionFilters}</summary>
      <div className="filter-grid">
        <label>
          <span>{t.district}</span>
          <select value={district} onChange={(event) => setDistrict(event.target.value)}>
            <option value="">{t.allDistricts}</option>
            {DISTRICTS.map((item) => (
              <option key={item} value={item}>
                {districtLabel(item, language)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{t.recordType}</span>
          <select value={recordType} onChange={(event) => setRecordType(event.target.value)}>
            <option value="">{t.allTypes}</option>
            {(['sale', 'pre_sale', 'rent', 'unknown'] as RealPriceRecordType[]).map((item) => (
              <option key={item} value={item}>
                {recordTypeLabel[item][language]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{t.buildingType}</span>
          <select value={buildingType} onChange={(event) => setBuildingType(event.target.value)}>
            <option value="">{t.allTypes}</option>
            {(Object.keys(buildingTypeLabel) as BuildingType[]).map((item) => (
              <option key={item} value={item}>
                {buildingTypeLabel[item][language]}
              </option>
            ))}
          </select>
        </label>
        <label className="search-field">
          <span>{language === 'zh' ? '搜尋' : 'Search'}</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.search}
            type="search"
          />
        </label>
      </div>
    </details>
  );
}
async function loadData(signal: AbortSignal) {
  const records = await loadRows<RealPriceRecord[]>('real-price-records.json', signal);
  return { records };
}
export default withData(loadData, (data, language) => <DataTable records={data.records} language={language} />);
