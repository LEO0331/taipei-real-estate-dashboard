import { type DistrictComparisonSummary, type Language, DISTRICTS } from '../models';
import { copy } from '../i18n';
import { useState } from 'react';
import { sortDistricts } from '../dashboard';
import { districtLabel, formatPriceAxis, formatUnitPrice, formatPercent } from './presentation';
import { ChartSection, ChartTooltip } from './Charts';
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
import { loadRows } from './resources';
import { withData } from './withData';
function DistrictComparison({ rows, language }: { rows: DistrictComparisonSummary[]; language: Language }) {
  const t = copy[language];
  const [sortKey, setSortKey] = useState<keyof DistrictComparisonSummary>('transactionsPer1000Residents');
  const [district, setDistrict] = useState('');
  const selectedRows = rows.filter((row) => !district || row.district === district);
  const sorted = sortDistricts(selectedRows, sortKey, 'desc');
  const chartData = selectedRows.map((row) => ({
    district: districtLabel(row.district, language),
    transactions: row.realEstate?.transactionCount,
    price: row.medianUnitPricePerPingNtd,
    perThousand: row.transactionsPer1000Residents,
    senior: row.seniorShare ? row.seniorShare * 100 : undefined,
  }));
  return (
    <>
      <details className="filters" open>
        <summary>{t.focusDistrict}</summary>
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
        </div>
      </details>
      <p className="notice">{t.rentIndexDistrictComparisonUnavailableNotice}</p>
      <div className="chart-grid">
        <ChartSection title={t.medianUnitPriceByDistrict}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickFormatter={(value) => formatPriceAxis(value, language)} />
              <YAxis dataKey="district" type="category" width={74} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="price" name={t.medianUnitPrice} fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.perThousand}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="district" angle={-35} textAnchor="end" height={72} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="perThousand" name={t.perThousand} fill="#356f9d" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={`${t.medianUnitPrice} × ${t.seniorShare}`} note={t.noCausation}>
          <ResponsiveContainer width="100%" height={320}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" dataKey="senior" name={t.seniorShare} unit="%" />
              <YAxis
                type="number"
                dataKey="price"
                name={t.medianUnitPrice}
                tickFormatter={(value) => formatPriceAxis(value, language)}
              />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter data={chartData} fill="#356f9d" />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t.district}</th>
              {(
                [
                  ['realEstate', t.transactionCount],
                  ['medianUnitPricePerPingNtd', t.medianUnitPrice],
                  ['transactionsPer1000Residents', t.perThousand],
                  ['seniorShare', t.seniorShare],
                  ['workingAgeShare', t.workingAgeShare],
                ] as Array<[keyof DistrictComparisonSummary, string]>
              ).map(([key, label]) => (
                <th key={String(key)}>
                  <button className="sort-button" onClick={() => setSortKey(key)}>
                    {label}
                    {sortKey === key ? ' ↓' : ''}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => (
              <tr key={row.district}>
                <th>{districtLabel(row.district, language)}</th>
                <td>{row.realEstate?.transactionCount ?? '—'}</td>
                <td>{formatUnitPrice(row.medianUnitPricePerPingNtd, language)}</td>
                <td>{row.transactionsPer1000Residents?.toFixed(2) ?? '—'}</td>
                <td>{formatPercent(row.seniorShare)}</td>
                <td>{formatPercent(row.workingAgeShare)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
async function loadData(signal: AbortSignal) {
  const comparison = await loadRows<DistrictComparisonSummary[]>('district-comparison-summary.json', signal);
  return { comparison };
}
export default withData(loadData, (data, language) => (
  <DistrictComparison rows={data.comparison} language={language} />
));
