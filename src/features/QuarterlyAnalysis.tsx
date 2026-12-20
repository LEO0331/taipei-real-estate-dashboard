import { type Language, type QuarterlyMarketRecord } from '../models';
import { copy } from '../i18n';
import { latestMarketRows } from '../utils/quarterlyMarket';
import { districtLabel } from './presentation';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, Legend } from 'recharts';
import { loadSummary, loadRows } from './resources';
import { withData } from './withData';
function QuarterlyAnalysis({ data, language }: { data: Awaited<ReturnType<typeof loadData>>; language: Language }) {
  const t = copy[language];
  const q = data.quarterlySummary;
  const latestQuarterly = latestMarketRows(data.quarterly);
  const chartData = latestQuarterly.map((row) => ({ ...row, district: districtLabel(row.district, language) }));
  return (
    <>
      <MetricStrip
        items={[
          { label: t.latestQuarter, value: q.latestQuarter ?? '—' },
          { label: t.totalSaleCases, value: q.totalSaleCaseCount.toLocaleString() },
          { label: t.residentialCases, value: q.residentialZoneCaseCount.toLocaleString() },
          { label: t.commercialCases, value: q.commercialZoneCaseCount.toLocaleString() },
          { label: t.industrialCases, value: q.industrialZoneCaseCount.toLocaleString() },
          { label: t.mostActiveDistrict, value: districtLabel(q.topDistrict, language) },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={t.totalSaleCases}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="district" angle={-35} textAnchor="end" height={72} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalSaleCaseCount" name={t.totalSaleCases} fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.zoneComposition}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="district" angle={-35} textAnchor="end" height={72} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Bar dataKey="residentialZoneCaseCount" stackId="zone" name={t.residentialCases} fill="#356f9d" />
              <Bar dataKey="commercialZoneCaseCount" stackId="zone" name={t.commercialCases} fill="#b24738" />
              <Bar dataKey="industrialZoneCaseCount" stackId="zone" name={t.industrialCases} fill="#737d68" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
      <section className="analysis-list">
        <h2>{t.officialText}</h2>
        {latestQuarterly.map((row) => (
          <details key={row.id}>
            <summary>
              {districtLabel(row.district, language)} · {row.quarterLabel}
            </summary>
            <p lang="zh-Hant">{row.analysisText}</p>
            {language === 'en' && <small>Official Chinese text; no unofficial translation is presented.</small>}
          </details>
        ))}
      </section>
    </>
  );
}

type QuarterlySummary = {
  latestQuarter?: string;
  totalSaleCaseCount: number;
  residentialZoneCaseCount: number;
  commercialZoneCaseCount: number;
  industrialZoneCaseCount: number;
  topDistrict?: string;
};
async function loadData(signal: AbortSignal) {
  const [quarterlySummary, quarterly] = await Promise.all([
    loadSummary<QuarterlySummary>('quarterly-market-summary.json', signal),
    loadRows<QuarterlyMarketRecord[]>('quarterly-market-analysis.json', signal),
  ]);
  return { quarterlySummary, quarterly };
}
export default withData(loadData, (data, language) => <QuarterlyAnalysis data={data} language={language} />);
