import { type Language } from '../models';
import { useState, useEffect } from 'react';
import { loadRows, useDatasetRequest } from './resources';
import { MetricStrip } from './Charts';
import { formatNtd } from './presentation';
type Rows = Array<{
  id: string;
  year?: number;
  awardCategory?: string;
  projectName?: string;
  contractAmountThousandNtd?: number;
  contractAmountNtd?: number;
  contractingAgency?: string;
  contractor?: string;
  designUnit?: string;
  supervisionUnit?: string;
  projectManagementUnit?: string;
}>;
function loadData(signal: AbortSignal) {
  return loadRows<Rows>('public-works-excellence-award-projects/records.json', signal);
}
function PublicWorksAwardDirectory({ language }: { language: Language }) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const { state, retry } = useDatasetRequest(loadData);
  const records = state.status === 'ready' ? state.value : [];
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const filtered = records.filter(
    (r) =>
      !search ||
      `${r.projectName} ${r.awardCategory} ${r.contractingAgency} ${r.contractor} ${r.designUnit} ${r.supervisionUnit} ${r.projectManagementUnit}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 25));
  const visible = filtered.slice((page - 1) * 25, page * 25);
  useEffect(() => setPage(1), [search]);
  if (state.status === 'loading') return <p role="status">{label('資料載入中…', 'Loading data…')}</p>;
  if (state.status === 'failed')
    return (
      <div className="status">
        <p role="alert">{label('無法載入獲獎工程資料。', 'Unable to load award projects.')}</p>
        <button type="button" onClick={retry}>
          {label('重試', 'Retry')}
        </button>
      </div>
    );
  return (
    <>
      <section className="section-intro">
        <h2>{label('公共工程卓越獎獲獎工程', 'Public Works Excellence Award Projects')}</h2>
        <p className="notice">
          {label(
            '本資料為歷年獲獎工程紀錄；獎項與列載契約金額不代表目前工程進度、最終支出、完工品質、履約表現或參與單位整體表現。',
            'Award records and listed contract values do not represent current progress, final expenditure, completed quality, contract performance, or overall organization performance.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('獲獎工程', 'Awarded projects'), value: String(filtered.length) },
          {
            label: label('年度範圍', 'Award years'),
            value: filtered.some((r) => Number.isFinite(r.year))
              ? `${Math.min(...filtered.flatMap((r) => (Number.isFinite(r.year) ? [r.year!] : [])))} – ${Math.max(...filtered.flatMap((r) => (Number.isFinite(r.year) ? [r.year!] : [])))}`
              : '—',
          },
          {
            label: label('列載契約金額', 'Listed contract amount'),
            value: formatNtd(
              filtered.reduce((s, r) => s + (r.contractAmountNtd ?? 0), 0),
              language,
            ),
          },
        ]}
      />
      <section className="analysis-list">
        <h2>{label('工程目錄', 'Project Directory')}</h2>
        <div className="filter-grid">
          <label className="search-field">
            <span>{label('搜尋', 'Search')}</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={label('搜尋工程、類別或參與單位', 'Search project, category, or organizations')}
            />
          </label>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  label('年度', 'Year'),
                  label('類別', 'Category'),
                  label('工程', 'Project'),
                  label('契約金額', 'Listed contract amount'),
                  label('主辦機關', 'Agency'),
                  label('施工單位', 'Contractor'),
                  label('設計單位', 'Design'),
                  label('監造單位', 'Supervision'),
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id}>
                  <td>{r.year ?? '—'}</td>
                  <td>{r.awardCategory ?? '—'}</td>
                  <td>{r.projectName ?? '—'}</td>
                  <td>
                    {r.contractAmountThousandNtd === undefined
                      ? '—'
                      : `${r.contractAmountThousandNtd.toLocaleString()} ${label('千元（來源）', 'thousand NTD (source)')} / ${formatNtd(r.contractAmountNtd, language)}`}
                  </td>
                  <td>{r.contractingAgency ?? '—'}</td>
                  <td>{r.contractor ?? '—'}</td>
                  <td>{r.designUnit ?? '—'}</td>
                  <td>{r.supervisionUnit ?? '—'}</td>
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
export default PublicWorksAwardDirectory;
