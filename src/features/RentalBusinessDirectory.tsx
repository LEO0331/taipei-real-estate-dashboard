import { type Language } from '../models';
import { useState, useEffect } from 'react';
import { loadRows, useDatasetRequest } from './resources';
import { MetricStrip } from './Charts';
type Rows = Array<{
  id: string;
  cityName?: string;
  authorityCode?: string;
  registrationNumber?: string;
  businessName?: string;
  practiceStatusRaw?: string;
  practiceStatusNormalized?: string;
}>;
function loadData(signal: AbortSignal) {
  return loadRows<Rows>('rental-housing-service-businesses/records.json', signal);
}
function RentalBusinessDirectory({ language }: { language: Language }) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const { state, retry } = useDatasetRequest(loadData);
  const records = state.status === 'ready' ? state.value : [];
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const filtered = records.filter(
    (record) =>
      !search ||
      `${record.businessName} ${record.registrationNumber} ${record.authorityCode} ${record.cityName} ${record.practiceStatusRaw}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 25));
  const visible = filtered.slice((page - 1) * 25, page * 25);
  useEffect(() => setPage(1), [search]);
  if (state.status !== 'ready')
    return (
      <section className="section-intro">
        <h2>{label('租賃住宅服務業業者名冊', 'Rental Housing Service Business Directory')}</h2>
        <p role="status">
          {state.status === 'loading'
            ? label('資料載入中…', 'Loading data…')
            : label(
                '無法載入業者名冊資料。資料未提供不代表業者紀錄為零，請稍後重新載入。',
                'Directory data could not be loaded. Unavailable data does not mean zero business records. Please reload later.',
              )}
        </p>
        {state.status === 'failed' && (
          <button type="button" onClick={retry}>
            {label('重試', 'Retry')}
          </button>
        )}
      </section>
    );
  return (
    <>
      <section className="section-intro">
        <h2>{label('租賃住宅服務業業者名冊', 'Rental Housing Service Business Directory')}</h2>
        <p className="notice">
          {label(
            '本名冊提供登錄與執業狀態紀錄；來源狀態不代表服務品質、信用、履約能力、消費安全或官方推薦。',
            'This directory provides registration and practice-status records. Source status is not a measure of service quality, creditworthiness, performance, consumer safety, or official recommendation.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('業者紀錄', 'Business records'), value: String(filtered.length) },
          {
            label: label('登錄號碼', 'Registration numbers'),
            value: String(new Set(filtered.map((record) => record.registrationNumber).filter(Boolean)).size),
          },
          {
            label: label('執業中', 'Active records'),
            value: String(filtered.filter((record) => record.practiceStatusNormalized === 'active').length),
          },
        ]}
      />
      <section className="analysis-list">
        <h2>{label('業者目錄', 'Business Directory')}</h2>
        <div className="filter-grid">
          <label className="search-field">
            <span>{label('搜尋', 'Search')}</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={label('搜尋業者、登錄號碼、機關或縣市', 'Search business, registration, authority, or city')}
            />
          </label>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  label('業者名稱', 'Business'),
                  label('登錄號碼', 'Registration number'),
                  label('執業狀態', 'Practice status'),
                  label('縣市', 'City'),
                  label('機關代碼', 'Authority code'),
                ].map((item) => (
                  <th key={item}>{item}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((record) => (
                <tr key={record.id}>
                  <td>{record.businessName ?? '—'}</td>
                  <td>{record.registrationNumber ?? '—'}</td>
                  <td>{record.practiceStatusRaw ?? '—'}</td>
                  <td>{record.cityName ?? '—'}</td>
                  <td>{record.authorityCode ?? '—'}</td>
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
            {page} / {pages}
          </span>
          <button disabled={page === pages} onClick={() => setPage((value) => value + 1)}>
            {label('下一頁', 'Next')}
          </button>
        </nav>
      </section>
    </>
  );
}
export default RentalBusinessDirectory;
