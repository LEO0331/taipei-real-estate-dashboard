import {
  type LandParcelAssessedValueRecord,
  type LandParcelAssessedValueSummary,
  type Language,
  DISTRICTS,
} from '../models';
import { useState } from 'react';
import { formatNtd, districtLabel } from './presentation';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, LineChart, Line } from 'recharts';
import { loadRows, loadSummary } from './resources';
import { withData } from './withData';
function LandValue({
  records,
  summary,
  language,
}: {
  records: LandParcelAssessedValueRecord[];
  summary: LandParcelAssessedValueSummary;
  language: Language;
}) {
  const zh = language === 'zh';
  const latest = summary.latestByDistrict;
  const totals = summary.latestCitywideTotals;
  const [year, setYear] = useState(String(summary.latestYear ?? ''));
  const [district, setDistrict] = useState('');
  const selected = records.filter(
    (record) => record.year === Number(year) && (!district || record.district === district),
  );
  const label = (zhText: string, enText: string) => (zh ? zhText : enText);
  const formatValue = (value: number | undefined) => (value === undefined ? '—' : formatNtd(value, language));
  return (
    <>
      <section className="section-intro">
        <h2>{label('土地筆數面積與公告土地現值', 'Land Parcel, Area & Announced Land Current Value Statistics')}</h2>
        <p>
          {label(
            '探索臺北市各行政區土地筆數、土地面積、公告土地現值總額與都市土地公有、私有、公私共有結構，作為土地存量與行政公告土地價值背景。',
            'Explore district-level land-stock and announced land-value context by ownership structure.',
          )}
        </p>
        <p className="notice">
          {label(
            '土地筆數面積及公告土地現值統計為地政公開資料中的行政區彙總資料，公告土地現值為官方公告之行政參考指標，並非市場成交價格、個別土地估價、不動產投資建議或價格預測。',
            'Announced land current value is an official administrative reference indicator, not market transaction price, individual appraisal, investment advice, or price prediction.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('最新年度', 'Latest year'), value: summary.latestYear ?? '—' },
          { label: label('涵蓋行政區數', 'Districts covered'), value: summary.districtCount },
          {
            label: label('土地筆數總計', 'Total parcel count'),
            value: totals?.totalParcelCount?.toLocaleString() ?? '—',
          },
          {
            label: label('土地面積總計', 'Total land area'),
            value: totals?.totalAreaHectares ? `${totals.totalAreaHectares.toLocaleString()} ha` : '—',
          },
          {
            label: label('公告土地現值總額', 'Total announced land current value'),
            value: formatValue(totals?.totalAnnouncedLandCurrentValueNtd),
          },
          {
            label: label('每公頃公告土地現值', 'Value per hectare'),
            value: formatValue(totals?.announcedLandCurrentValueNtdPerHectare),
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={label('各行政區公告土地現值總額', 'Total announced land current value by district')}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={latest}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="district" angle={-35} textAnchor="end" height={72} />
              <YAxis tickFormatter={(value) => `${Math.round(value / 1e9)}B`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalAnnouncedLandCurrentValueNtd" fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('全市公告土地現值年度趨勢', 'Citywide announced land current value by year')}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={summary.byYear}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" />
              <YAxis tickFormatter={(value) => `${Math.round(value / 1e9)}B`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line dataKey="totalAnnouncedLandCurrentValueNtd" stroke="#356f9d" strokeWidth={3} dot />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{label('土地現值資料表', 'Land Value Table')}</h2>
        <details className="filters" open>
          <summary>{label('篩選條件', 'Filters')}</summary>
          <div className="filter-grid">
            <label>
              <span>{label('年度', 'Year')}</span>
              <select value={year} onChange={(event) => setYear(event.target.value)}>
                {summary.byYear.map((item) => (
                  <option key={item.year}>{item.year}</option>
                ))}
              </select>
            </label>
            <label>
              <span>{label('行政區', 'District')}</span>
              <select value={district} onChange={(event) => setDistrict(event.target.value)}>
                <option value="">{label('全部行政區', 'All districts')}</option>
                {DISTRICTS.map((item) => (
                  <option key={item}>{districtLabel(item, language)}</option>
                ))}
              </select>
            </label>
          </div>
        </details>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  label('行政區', 'District'),
                  label('筆數總計', 'Parcels'),
                  label('面積（公頃）', 'Area (ha)'),
                  label('公告土地現值總額', 'Announced value'),
                  label('每公頃公告土地現值', 'Value / ha'),
                ].map((item) => (
                  <th key={item}>{item}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {selected.map((record) => (
                <tr key={record.id}>
                  <th>{districtLabel(record.district, language)}</th>
                  <td>{record.totalParcelCount?.toLocaleString()}</td>
                  <td>{record.totalAreaHectares?.toLocaleString()}</td>
                  <td>{formatValue(record.totalAnnouncedLandCurrentValueNtd)}</td>
                  <td>{formatValue(record.announcedLandCurrentValueNtdPerHectare)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
async function loadData(signal: AbortSignal) {
  const [landValueRecords, landValueSummary] = await Promise.all([
    loadRows<LandParcelAssessedValueRecord[]>('land-parcel-assessed-value-records.json', signal),
    loadSummary<LandParcelAssessedValueSummary>('land-parcel-assessed-value-summary.json', signal),
  ]);
  return { landValueRecords, landValueSummary };
}
export default withData(loadData, (data, language) => (
  <LandValue records={data.landValueRecords} summary={data.landValueSummary} language={language} />
));
