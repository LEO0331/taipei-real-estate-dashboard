import { type Language } from '../models';
import { useState, useEffect } from 'react';
import { csvCell } from '../utils/csv';
import { MetricStrip } from './Charts';
import { formatNtd } from './presentation';
import { loadRows } from './resources';
import { withData } from './withData';
type Contract = {
  id: string;
  pppType: string;
  projectName?: string;
  privateInvestmentAmount?: number;
  accumulatedRoyaltyAmount?: number;
  annualLandRentAmount?: number;
  contractingAgency: string;
  contractPeriodRaw: string;
  contractDurationYears?: number;
  signingDate?: string;
  signingYear?: number;
  commissionedCompany: string;
  note: string;
};
function PublicPrivatePartnershipContracts({ records, language }: { records: Contract[]; language: Language }) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const [search, setSearch] = useState('');
  const [year, setYear] = useState('');
  const [page, setPage] = useState(1);
  const filtered = records.filter(
    (r) =>
      (!year || r.signingYear === Number(year)) &&
      (!search ||
        `${r.projectName} ${r.pppType} ${r.contractingAgency} ${r.commissionedCompany} ${r.note}`
          .toLowerCase()
          .includes(search.toLowerCase())),
  );
  const years = [...new Set(records.map((r) => r.signingYear).filter((x): x is number => x !== undefined))].sort(
    (a, b) => b - a,
  );
  const total = (key: 'privateInvestmentAmount' | 'accumulatedRoyaltyAmount' | 'annualLandRentAmount') =>
    filtered.reduce((s, r) => s + (r[key] ?? 0), 0);
  const pages = Math.max(1, Math.ceil(filtered.length / 20));
  const visible = filtered.slice((page - 1) * 20, page * 20);
  useEffect(() => setPage(1), [search, year]);
  const csv = () => {
    const url = URL.createObjectURL(
      new Blob(
        [
          [
            'project,pppType,agency,company,signingDate,investment,royalties,landRent',
            ...filtered.map((r) =>
              [
                r.projectName,
                r.pppType,
                r.contractingAgency,
                r.commissionedCompany,
                r.signingDate,
                r.privateInvestmentAmount,
                r.accumulatedRoyaltyAmount,
                r.annualLandRentAmount,
              ]
                .map(csvCell)
                .join(','),
            ),
          ].join('\n'),
        ],
        { type: 'text/csv' },
      ),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'public-private-partnership-contracts-filtered.csv';
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <section className="section-intro">
        <h2>{label('促參案件簽約概況', 'Public-Private Partnership Contracts')}</h2>
        <p className="notice">
          {label(
            '本資料為已簽約促參案件公開紀錄，僅供公共資產、民間投資、權利金及土地租金分析。民間投資不是政府支出；權利金與年度土地租金不代表專案總收入、獲利或財務績效。請向財政局、辦理機關及官方契約文件查證現況。',
            'This dataset contains public records of signed Taipei public-private partnership projects. Private investment is not government expenditure, while royalties and annual land rent do not represent total project revenue, profitability, or financial performance. Verify terms and current status with official documents.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('已簽約案件', 'Signed projects'), value: String(filtered.length) },
          {
            label: label('民間投資', 'Private investment'),
            value: formatNtd(total('privateInvestmentAmount'), language),
          },
          {
            label: label('權利金累計', 'Accumulated royalties'),
            value: formatNtd(total('accumulatedRoyaltyAmount'), language),
          },
          {
            label: label('年度土地租金', 'Listed annual land rent'),
            value: formatNtd(total('annualLandRentAmount'), language),
          },
          {
            label: label('辦理機關', 'Contracting agencies'),
            value: String(new Set(filtered.map((r) => r.contractingAgency).filter(Boolean)).size),
          },
          {
            label: label('受委託廠商', 'Commissioned companies'),
            value: String(new Set(filtered.map((r) => r.commissionedCompany).filter(Boolean)).size),
          },
        ]}
      />
      <section className="analysis-list">
        <h2>{label('專案目錄', 'Project Directory')}</h2>
        <div className="filter-grid">
          <label>
            <span>{label('簽約年度', 'Signing year')}</span>
            <select value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="">{label('全部', 'All')}</option>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label>
          <label className="search-field">
            <span>{label('搜尋', 'Search')}</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={label('搜尋專案、類型、機關、廠商或備註', 'Search project, type, agency, company, or notes')}
            />
          </label>
        </div>
        <button className="link-button" onClick={csv}>
          {label('下載目前篩選 CSV', 'Download filtered CSV')}
        </button>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  label('專案', 'Project'),
                  label('促參類型', 'PPP type'),
                  label('辦理機關', 'Agency'),
                  label('受委託廠商', 'Company'),
                  label('簽約日', 'Signing date'),
                  label('契約期間', 'Period'),
                  label('民間投資', 'Investment'),
                  label('權利金累計', 'Royalties'),
                  label('年度土地租金', 'Land rent'),
                  label('備註', 'Notes'),
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id}>
                  <td>{r.projectName ?? '—'}</td>
                  <td>{r.pppType}</td>
                  <td>{r.contractingAgency || '—'}</td>
                  <td>{r.commissionedCompany || '—'}</td>
                  <td>{r.signingDate ?? '—'}</td>
                  <td>{r.contractPeriodRaw || '—'}</td>
                  <td>{formatNtd(r.privateInvestmentAmount, language)}</td>
                  <td>{formatNtd(r.accumulatedRoyaltyAmount, language)}</td>
                  <td>{formatNtd(r.annualLandRentAmount, language)}</td>
                  <td>{r.note || '—'}</td>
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
async function loadData(signal: AbortSignal) {
  const pppRecords = await loadRows<Contract[]>('public-private-partnership-contracts/records.json', signal);
  return { pppRecords };
}
export default withData(loadData, (data, language) => (
  <PublicPrivatePartnershipContracts records={data.pppRecords} language={language} />
));
