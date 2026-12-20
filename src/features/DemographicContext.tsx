import { type Language, type PopulationDistrictSummary } from '../models';
import { copy } from '../i18n';
import { districtLabel } from './presentation';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { loadRows } from './resources';
import { withData } from './withData';
function DemographicContext({ data, language }: { data: Awaited<ReturnType<typeof loadData>>; language: Language }) {
  const t = copy[language];
  const latestPeriod = Math.max(...data.population.map((item) => item.year * 100 + item.month));
  const latest = data.population.filter((item) => item.year * 100 + item.month === latestPeriod);
  const chartData = latest.map((item) => ({
    ...item,
    district: districtLabel(item.district, language),
    senior: item.seniorShare * 100,
  }));
  const trend = [
    ...new Map(
      data.population.map((item) => {
        const period = `${item.year}-${String(item.month).padStart(2, '0')}`;
        const total = data.population
          .filter((row) => row.year === item.year && row.month === item.month)
          .reduce((sum, row) => sum + row.totalPopulation, 0);
        return [period, { period, total }];
      }),
    ).values(),
  ];
  return (
    <>
      <p className="notice notice-blue">{t.demographicNotice}</p>
      <p className="notice">{t.rentPopulationContextNotice}</p>
      <MetricStrip
        items={[
          {
            label: language === 'zh' ? '最新人口月份' : 'Latest population month',
            value: `${Math.floor(latestPeriod / 100)}-${String(latestPeriod % 100).padStart(2, '0')}`,
          },
          { label: t.population, value: latest.reduce((sum, item) => sum + item.totalPopulation, 0).toLocaleString() },
          {
            label: language === 'zh' ? '人口最多行政區' : 'Largest district',
            value: districtLabel(
              [...latest].sort((a, b) => b.totalPopulation - a.totalPopulation)[0]?.district,
              language,
            ),
          },
          {
            label: language === 'zh' ? '高齡占比最高' : 'Highest senior share',
            value: districtLabel([...latest].sort((a, b) => b.seniorShare - a.seniorShare)[0]?.district, language),
          },
        ]}
      />
      <div className="chart-grid">
        <ChartSection title={t.populationByDistrict}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="district" angle={-35} textAnchor="end" height={72} />
              <YAxis tickFormatter={(value) => `${Math.round(value / 10_000)}萬`} />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="totalPopulation" name={t.population} fill="#356f9d" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.ageComposition}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="district" angle={-35} textAnchor="end" height={72} />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Legend />
              <Bar dataKey="age0To14" stackId="age" name="0–14" fill="#c58a43" />
              <Bar dataKey="age15To19" stackId="age" name="15–19" fill="#737d68" />
              <Bar dataKey="age20To34" stackId="age" name="20–34" fill="#408579" />
              <Bar dataKey="age35To44" stackId="age" name="35–44" fill="#356f9d" />
              <Bar dataKey="age45To64" stackId="age" name="45–64" fill="#775f86" />
              <Bar dataKey="age65Plus" stackId="age" name="65+" fill="#b24738" />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.populationTrend}>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" />
              <YAxis
                domain={['dataMin - 20000', 'dataMax + 20000']}
                tickFormatter={(value) => `${(value / 1_000_000).toFixed(1)}m`}
              />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Line dataKey="total" name={t.population} stroke="#356f9d" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
    </>
  );
}
async function loadData(signal: AbortSignal) {
  const population = await loadRows<PopulationDistrictSummary[]>('population-district-summary.json', signal);
  return { population };
}
export default withData(loadData, (data, language) => <DemographicContext data={data} language={language} />);
