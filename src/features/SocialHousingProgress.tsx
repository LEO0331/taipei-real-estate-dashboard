import {
  type SocialHousingConstructionProgressRecord,
  type SocialHousingConstructionProgressSummary,
  type Language,
} from '../models';
import { useState } from 'react';
import { MetricStrip, ChartSection } from './Charts';
import { ResponsiveContainer, BarChart, XAxis, YAxis, Tooltip, Bar } from 'recharts';
import { qualityLabel } from '../quality';
import { loadRows, loadSummary } from './resources';
import { withData } from './withData';
function SocialHousingProgress({
  records,
  summary,
  language,
}: {
  records: SocialHousingConstructionProgressRecord[];
  summary: SocialHousingConstructionProgressSummary;
  language: Language;
}) {
  const label = (zh: string, en: string) => (language === 'zh' ? zh : en);
  const stageLabel = (value: string) =>
    ({
      planning: label('規劃中', 'Planning'),
      design: label('設計中', 'Design'),
      tendering: label('招標中', 'Tendering'),
      under_construction: label('施工中', 'Under construction'),
      completed: label('已完工', 'Completed'),
      occupied: label('已入住', 'Occupied'),
      other: label('其他', 'Other'),
      unknown: label('未分類', 'Unknown'),
    })[value] ?? value;
  const [district, setDistrict] = useState('');
  const [stage, setStage] = useState('');
  const [search, setSearch] = useState('');
  const filtered = records.filter(
    (r) =>
      (!district || r.districtName === district) &&
      (!stage || r.constructionStageCategory === stage) &&
      (!search ||
        `${r.projectName} ${r.districtName} ${r.address} ${r.constructionStage}`
          .toLowerCase()
          .includes(search.toLowerCase())),
  );

  return (
    <>
      <section className="section-intro">
        <h2>{label('社會住宅興建工程進度', 'Social Housing Construction Progress')}</h2>
        <p className="notice">
          {label(
            '本資料為公開社會住宅位置、規劃戶數、列載居住人口與興建階段資訊，不代表即時工地狀態、保證完工或入住、可申請戶數、候補狀態、租金、資格、安全或品質；請向臺北市政府都市發展局及相關機關查證。',
            'This dataset provides public information about Taipei social-housing locations, planned households, listed resident population, and construction stages. Source progress records do not represent real-time site status, guaranteed completion or occupancy, rental availability, available application units, waiting-list status, rent, eligibility, construction safety, housing quality, or an official commitment. Verify current construction, rental, and occupancy information with Taipei City Department of Urban Development and relevant authorities.',
          )}
        </p>
      </section>
      <MetricStrip
        items={[
          { label: label('專案數', 'Projects'), value: String(summary.totalProjects) },
          { label: label('有效座標', 'Valid coordinates'), value: String(summary.validCoordinateCount) },
          { label: label('行政區', 'Districts'), value: String(summary.districtCount) },
          { label: label('規劃戶數', 'Planned households'), value: summary.totalPlannedHouseholds.toLocaleString() },
          {
            label: label('列載居住人口', 'Listed population'),
            value: summary.totalResidentPopulation.toLocaleString(),
          },
          { label: label('施工中或待開工', 'Under construction'), value: String(summary.underConstructionCount) },
          { label: label('已完工或入住', 'Completed / occupied'), value: String(summary.completedOrOccupiedCount) },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={label('興建階段', 'Construction Stages')}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={summary.byStage.map((item) => ({ ...item, label: stageLabel(item.constructionStageCategory) }))}
            >
              <XAxis dataKey="label" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="recordCount" fill="#356f9d" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={label('行政區與規劃戶數', 'District Housing Supply')}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={summary.byDistrict}>
              <XAxis dataKey="districtName" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="plannedHouseholds" fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{label('專案目錄', 'Project Directory')}</h2>
        <div className="filter-grid">
          <label>
            <span>{label('行政區', 'District')}</span>
            <select value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">{label('全部', 'All')}</option>
              {summary.byDistrict.map((x) => (
                <option value={x.districtName} key={x.districtName}>
                  {x.districtName}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{label('階段', 'Stage')}</span>
            <select value={stage} onChange={(e) => setStage(e.target.value)}>
              <option value="">{label('全部', 'All')}</option>
              {summary.byStage.map((x) => (
                <option value={x.constructionStageCategory} key={x.constructionStageCategory}>
                  {stageLabel(x.constructionStageCategory)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>{label('搜尋', 'Search')}</span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {[
                  label('專案名稱', 'Project'),
                  label('行政區', 'District'),
                  label('地址', 'Address'),
                  label('興建階段', 'Stage'),
                  label('規劃戶數', 'Planned households'),
                  label('列載居住人口', 'Resident population'),
                  label('樓層', 'Floors'),
                  label('經度', 'Longitude'),
                  label('緯度', 'Latitude'),
                ].map((x) => (
                  <th key={x}>{x}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td>{r.projectName}</td>
                  <td>{r.districtName}</td>
                  <td>{r.address}</td>
                  <td>{r.constructionStage}</td>
                  <td>{r.plannedHouseholds}</td>
                  <td>{r.residentPopulation}</td>
                  <td>{r.floorDescription}</td>
                  <td>{r.longitude}</td>
                  <td>{r.latitude}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="analysis-list">
        <h2>{label('資料品質', 'Data Quality')}</h2>
        <MetricStrip
          items={Object.entries(summary.dataQuality).map(([key, value]) => ({
            label: qualityLabel(key, language),
            value: String(value),
          }))}
        />
      </section>
    </>
  );
}
async function loadData(signal: AbortSignal) {
  const [socialHousingRecords, socialHousingSummary] = await Promise.all([
    loadRows<SocialHousingConstructionProgressRecord[]>('social-housing-construction-progress/records.json', signal),
    loadSummary<SocialHousingConstructionProgressSummary>('social-housing-construction-progress/summary.json', signal),
  ]);
  return { socialHousingRecords, socialHousingSummary };
}
export default withData(loadData, (data, language) => (
  <SocialHousingProgress records={data.socialHousingRecords} summary={data.socialHousingSummary} language={language} />
));
