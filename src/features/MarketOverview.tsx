import { type Language, type BuildingType, type RealEstateSummary } from '../models';
import { copy, buildingTypeLabel } from '../i18n';
import { MetricStrip, ChartSection, ChartTooltip } from './Charts';
import {
  formatUnitPrice,
  formatNtd,
  districtLabel,
  formatSourcePercent,
  formatRentUnit,
  formatWan,
  formatThousandKwh,
  formatKwh,
  formatArea,
  formatPermille,
  formatPriceAxis,
  colors,
} from './presentation';
import {
  ResponsiveContainer,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  LineChart,
  Line,
  BarChart,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { type TabId } from '../utils/datasetRegistry';
import { loadSummary } from './resources';
import { withData } from './withData';
function MarketOverview({ data, language }: { data: Awaited<ReturnType<typeof loadData>>; language: Language }) {
  const t = copy[language];
  const summary = data.realEstate;
  const rent = summary.residentialRentIndex;
  const quarterlyPrice = summary.residentialPriceQuarterlyIndex;
  const commercialRent = summary.commercialOfficeRentIndex;
  const income = summary.incomePerEarnerByDistrictYear;
  const cpi = summary.consumerPriceBasicAnnualIndex;
  const electricity = summary.taipowerTaipeiElectricitySales;
  const landUse = summary.landUseZoningControlSummary;
  const landTax = summary.landValueTaxProgressiveBrackets;
  const pledge = summary.movablePropertyPledgeBusinessStatistics;
  const secured = summary.movablePropertySecuredTransactionRecords;
  const monthlyMedianPriceRows = summary.byMonth.map((row) => ({
    ...row,
    displayedMedian: row.saleCount >= 5 ? row.medianUnitPricePerPingNtd : undefined,
  }));
  return (
    <>
      <MetricStrip
        items={[
          { label: t.latestDataPeriod, value: summary.latestDataPeriod ?? '—' },
          { label: t.totalRecords, value: summary.totalRecords.toLocaleString() },
          { label: t.saleRecordCount, value: summary.saleRecordCount.toLocaleString() },
          { label: t.rentalRecordCount, value: summary.rentalRecordCount.toLocaleString() },
          { label: t.medianUnitPrice, value: formatUnitPrice(summary.medianUnitPricePerPingNtd, language) },
          { label: t.medianTotalPrice, value: formatNtd(summary.medianTotalPriceNtd, language) },
          { label: t.mostActiveDistrict, value: districtLabel(summary.mostActiveDistrict, language) },
          { label: t.highestPriceDistrict, value: districtLabel(summary.highestMedianUnitPriceDistrict, language) },
        ]}
      />
      {rent && (
        <section className="overview-panel">
          <h2>{t.residentialRentIndex}</h2>
          <MetricStrip
            items={[
              { label: t.latestQuarterRent, value: rent.latestQuarterKey ?? '—' },
              { label: t.citywideRentIndex, value: rent.citywideRentIndex?.toFixed(2) ?? '—' },
              { label: t.citywideQuarterlyChange, value: formatSourcePercent(rent.citywideQuarterlyChangeRatePercent) },
              {
                label: t.citywideStandardRentUnitPrice,
                value: formatRentUnit(rent.citywideStandardRentUnitPriceNtdPerPingMonthly, language),
              },
            ]}
          />
          <button className="link-button" onClick={() => selectDashboardTab(3)}>
            {language === 'zh' ? '查看住宅租金' : 'View residential rent'}
          </button>
        </section>
      )}
      {summary.residentialPriceMonthlyIndex && (
        <section className="overview-panel">
          <h2>{t.residentialPriceMonthlyIndex}</h2>
          <MetricStrip
            items={[
              { label: t.latestPeriod, value: summary.residentialPriceMonthlyIndex.latestPeriod ?? '—' },
              {
                label: t.citywideLatestMonthlyIndex,
                value: summary.residentialPriceMonthlyIndex.citywideMonthlyIndex?.toFixed(2) ?? '—',
              },
              {
                label: t.citywideMonthlyIndexChange,
                value: formatSourcePercent(summary.residentialPriceMonthlyIndex.citywideMonthlyIndexChangePercent),
              },
              {
                label: t.citywideStandardUnitPrice,
                value: formatWan(
                  summary.residentialPriceMonthlyIndex.citywideStandardUnitPriceTenThousandNtdPerPing,
                  language,
                  language === 'zh' ? '萬元/坪' : 'NTD 10k / ping',
                ),
              },
            ]}
          />
          <button className="link-button" onClick={() => selectDashboardTab(1)}>
            {language === 'zh' ? '查看房價指數' : 'View price index'}
          </button>
        </section>
      )}
      {quarterlyPrice && (
        <section className="overview-panel">
          <h2>{language === 'zh' ? '住宅價格季指數' : 'Residential Price Quarterly Index'}</h2>
          <MetricStrip
            items={[
              {
                label: language === 'zh' ? '最新季別' : 'Latest quarter',
                value: quarterlyPrice.latestQuarterKey ?? '—',
              },
              {
                label: language === 'zh' ? '全市季指數' : 'Citywide quarterly index',
                value: quarterlyPrice.citywideQuarterlyIndex?.toFixed(2) ?? '—',
              },
              {
                label: language === 'zh' ? '全市季變動率' : 'Citywide quarterly change',
                value: formatSourcePercent(quarterlyPrice.citywideQuarterlyChangePercent),
              },
              {
                label: language === 'zh' ? '全市標準單價' : 'Citywide standard unit price',
                value: formatWan(
                  quarterlyPrice.citywideStandardUnitPriceTenThousandNtdPerPing,
                  language,
                  language === 'zh' ? '萬元/坪' : 'NTD 10k / ping',
                ),
              },
            ]}
          />
          <p className="notice">
            {language === 'zh'
              ? '以實價登錄資料庫為基礎之趨勢指標；不代表個別住宅估價、實際成交價格、交易建議或價格預測。'
              : 'A real-price-registration-based trend indicator; not individual appraisal, actual transaction price, transaction advice, or price forecast.'}
          </p>
          <button className="link-button" onClick={() => selectDashboardTab(2)}>
            {language === 'zh' ? '查看住宅季指數' : 'View quarterly price index'}
          </button>
        </section>
      )}
      {commercialRent && (
        <section className="overview-panel">
          <h2>{t.commercialOfficeRentIndex}</h2>
          <MetricStrip
            items={[
              { label: t.latestPeriod, value: commercialRent.latestPeriod ?? '—' },
              {
                label: t.citywideLatestQuarterlyIndex,
                value: commercialRent.citywideQuarterlyIndex?.toFixed(2) ?? '—',
              },
              {
                label: t.citywideStandardRentUnitPrice,
                value: formatRentUnit(commercialRent.citywideStandardRentNtdPerPingPerMonth, language),
              },
              {
                label: t.majorRoadLatestQuarterlyIndex,
                value: commercialRent.majorRoadQuarterlyIndex?.toFixed(2) ?? '—',
              },
              {
                label: t.majorRoadStandardRentUnitPrice,
                value: formatRentUnit(commercialRent.majorRoadStandardRentNtdPerPingPerMonth, language),
              },
              {
                label: t.majorRoadRentPremium,
                value: `${formatRentUnit(commercialRent.majorRoadRentGapNtdPerPingPerMonth, language)} / ${formatSourcePercent(commercialRent.majorRoadRentGapPercent)}`,
              },
            ]}
          />
          <button className="link-button" onClick={() => selectDashboardTab(4)}>
            {language === 'zh' ? '查看商辦租金' : 'View office rent'}
          </button>
        </section>
      )}
      {income && (
        <section className="overview-panel">
          <h2>{language === 'zh' ? '社會經濟背景：所得收入' : 'Socioeconomic Context: Income'}</h2>
          <MetricStrip
            items={[
              { label: language === 'zh' ? '最新年度' : 'Latest year', value: income.latestYear ?? '—' },
              {
                label: language === 'zh' ? '總平均所得收入' : 'City average total income',
                value: formatNtd(income.cityAverageTotalIncomeNtd, language),
              },
              {
                label: language === 'zh' ? '總平均可支配所得' : 'City average disposable income',
                value: formatNtd(income.cityAverageDisposableIncomeNtd, language),
              },
              {
                label: language === 'zh' ? '可支配所得最高行政區' : 'Top disposable-income district',
                value: districtLabel(income.topDistrictByDisposableIncome, language),
              },
            ]}
          />
          <p className="notice">
            {language === 'zh'
              ? '所得資料僅作為負擔能力與社會經濟背景，不代表估價、稅務、投資、貸款、財務建議或市場預測。'
              : 'Income data is affordability and socioeconomic context only, not appraisal, tax, investment, lending, financial advice, or market prediction.'}
          </p>
          <button className="link-button" onClick={() => selectDashboardTab(11)}>
            {language === 'zh' ? '查看所得收入' : 'View income context'}
          </button>
        </section>
      )}
      {cpi && (
        <section className="overview-panel">
          <h2>{language === 'zh' ? '物價背景：年度CPI' : 'Price Context: Annual CPI'}</h2>
          <MetricStrip
            items={[
              { label: language === 'zh' ? '最新年度' : 'Latest year', value: cpi.latestYear ?? '—' },
              { label: language === 'zh' ? '總指數' : 'Total index', value: cpi.latestTotalIndex?.toFixed(2) ?? '—' },
              {
                label: language === 'zh' ? '總指數年增率' : 'Total YoY change',
                value: formatSourcePercent(cpi.latestTotalAnnualChangePercent),
              },
              {
                label: language === 'zh' ? '居住類指數' : 'Housing index',
                value: cpi.latestHousingIndex?.toFixed(2) ?? '—',
              },
            ]}
          />
          <p className="notice">
            {language === 'zh'
              ? '年度CPI僅作為物價、所得、租金與居住負擔背景，不代表個人通膨、即時價格、房價或租金預測。'
              : 'Annual CPI is price, income, rent, and housing-affordability context only; not personal inflation, realtime prices, or housing/rent forecasts.'}
          </p>
          <button className="link-button" onClick={() => selectDashboardTab(12)}>
            {language === 'zh' ? '查看物價年指數' : 'View annual CPI'}
          </button>
        </section>
      )}
      {electricity && (
        <section className="overview-panel">
          <h2>{language === 'zh' ? '城市用電：臺北市售電量' : 'City Electricity: Taipei Sales'}</h2>
          <MetricStrip
            items={[
              { label: language === 'zh' ? '最新年度' : 'Latest year', value: electricity.latestYear ?? '—' },
              {
                label: language === 'zh' ? '總用戶數' : 'Total customers',
                value: electricity.latestTotalCustomerCount?.toLocaleString() ?? '—',
              },
              {
                label: language === 'zh' ? '總用電量' : 'Total sales',
                value: formatThousandKwh(electricity.latestTotalElectricitySalesThousandKwh, language),
              },
              {
                label: language === 'zh' ? '每用戶用電量' : 'Per-customer use',
                value: formatKwh(electricity.latestTotalElectricityUsePerCustomerKwh, language),
              },
            ]}
          />
          <p className="notice">
            {language === 'zh'
              ? '年度售電量僅供城市用電、公共設施需求與經濟活動背景，不代表即時用電、個別建物用電、電價、停電風險或碳排放。'
              : 'Annual electricity sales are city electricity, infrastructure demand, and economic-activity context only; not realtime demand, building-level use, prices, outage risk, or emissions.'}
          </p>
          <button className="link-button" onClick={() => selectDashboardTab(13)}>
            {language === 'zh' ? '查看臺北市售電量' : 'View electricity sales'}
          </button>
        </section>
      )}
      {landUse && (
        <section className="overview-panel">
          <h2>
            {language === 'zh' ? '土地使用、分區管制與開發強度' : 'Land Use, Zoning Control & Development Intensity'}
          </h2>
          <MetricStrip
            items={[
              {
                label: language === 'zh' ? '資料列數' : 'Data rows',
                value: landUse.totalRecords?.toLocaleString() ?? '—',
              },
              { label: language === 'zh' ? '涵蓋行政區數' : 'Districts covered', value: landUse.districtCount ?? '—' },
              {
                label: language === 'zh' ? '不重複分區數' : 'Unique zoning names',
                value: landUse.uniqueZoningNameCount ?? '—',
              },
              {
                label: language === 'zh' ? '總面積' : 'Total area',
                value: formatArea(landUse.totalAreaSquareMeters, language),
              },
            ]}
          />
          <p className="notice">
            {language === 'zh'
              ? '土地使用管制資料為行政區與分區層級彙整，不代表個別土地、地號、建物或基地之正式管制證明、建築許可、開發權利或估價結果。'
              : 'Land-use control data is district- and zoning-level summary data, not an official control certificate, building permit, development right, or appraisal for a specific parcel, cadastral number, building, or site.'}
          </p>
          <button className="link-button" onClick={() => selectDashboardTab(9)}>
            {language === 'zh' ? '查看土地使用管制' : 'View land-use control'}
          </button>
        </section>
      )}
      {landTax && (
        <section className="overview-panel">
          <h2>
            {language === 'zh'
              ? '地價、稅負與持有成本：地價稅級距'
              : 'Land Value, Tax Burden & Holding Cost: Land Value Tax Brackets'}
          </h2>
          <MetricStrip
            items={[
              { label: language === 'zh' ? '最新年度' : 'Latest year', value: landTax.latestYear ?? '—' },
              {
                label: language === 'zh' ? '最新累進起點地價' : 'Latest progressive starting point',
                value: formatNtd(landTax.latestProgressiveStartingPointLandValue, language),
              },
              {
                label: language === 'zh' ? '一般土地最高稅率' : 'General land highest tax rate',
                value: formatPermille(landTax.latestGeneralLandHighestRatePermille),
              },
              {
                label: language === 'zh' ? '一般土地級距數' : 'General land bracket count',
                value: landTax.latestGeneralLandTaxBracketCount ?? '—',
              },
            ]}
          />
          <p className="notice">
            {language === 'zh'
              ? '地價稅級距資料僅整理年度稅制公式與級距，不代表個別土地、所有權人或案件之正式應納稅額，也不構成稅務、法律、投資或申報建議。'
              : 'Land value tax bracket data only organizes annual tax schedules and formulas; it is not an official payable tax amount for a specific parcel, owner, or case, and is not tax, legal, investment, or filing advice.'}
          </p>
          <button className="link-button" onClick={() => selectDashboardTab(10)}>
            {language === 'zh' ? '查看地價稅級距' : 'View land value tax brackets'}
          </button>
        </section>
      )}
      {pledge && (
        <section className="overview-panel">
          <h2>{language === 'zh' ? '社會經濟背景：動產質借' : 'Socioeconomic Context: Pledge Loans'}</h2>
          <MetricStrip
            items={[
              { label: language === 'zh' ? '最新年度' : 'Latest year', value: pledge.latestYear ?? '—' },
              {
                label: language === 'zh' ? '質借件數' : 'Pledge cases',
                value: pledge.latestYearPledgeCaseCount?.toLocaleString() ?? '—',
              },
              {
                label: language === 'zh' ? '質借本金' : 'Pledge principal',
                value: formatNtd(pledge.latestYearPledgePrincipalNtd, language),
              },
              {
                label: language === 'zh' ? '現金利息收入' : 'Cash interest income',
                value: formatNtd(pledge.latestYearCashInterestIncomeNtd, language),
              },
            ]}
          />
          <p className="notice">
            {language === 'zh'
              ? '僅供社會經濟背景觀察，不代表房價、租金、房貸壓力或財務建議。'
              : 'Socioeconomic context only; not prices, rents, mortgage stress, or financial advice.'}
          </p>
          <button className="link-button" onClick={() => selectDashboardTab(14)}>
            {language === 'zh' ? '查看動產質借' : 'View pledge loans'}
          </button>
        </section>
      )}
      {secured && (
        <section className="overview-panel">
          <h2>{language === 'zh' ? '融資背景：動產擔保' : 'Financing Context: Movable Collateral'}</h2>
          <MetricStrip
            items={[
              {
                label: language === 'zh' ? '登記筆數' : 'Records',
                value: secured.totalRecords?.toLocaleString() ?? '—',
              },
              {
                label: language === 'zh' ? '最新登記月份' : 'Latest registration month',
                value: secured.latestRegistrationMonth ?? '—',
              },
              {
                label: language === 'zh' ? '標的物總金額' : 'Collateral amount',
                value: formatNtd(secured.totalCollateralAmountNtd, language),
              },
              {
                label: language === 'zh' ? '擔保債權金額' : 'Secured debt amount',
                value: formatNtd(secured.totalSecuredDebtAmountNtd, language),
              },
            ]}
          />
          <p className="notice">
            {language === 'zh'
              ? '動產擔保登記僅供融資與擔保背景觀察，不代表不動產抵押、房貸、信用評等、法律意見或即時權利狀態。'
              : 'Movable collateral records are financing and collateral context only, not real-estate mortgages, housing loans, credit ratings, legal advice, or real-time rights status.'}
          </p>
          <button className="link-button" onClick={() => selectDashboardTab(15)}>
            {language === 'zh' ? '查看動產擔保' : 'View movable collateral'}
          </button>
        </section>
      )}
      <div className="chart-grid">
        <ChartSection title={t.transactionCountByMonth}>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={summary.byMonth}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="transactionCount" name={t.transactionCount} fill="#b24738" radius={[4, 4, 0, 0]} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection
          title={t.medianUnitPriceByMonth}
          note={
            language === 'zh'
              ? '僅顯示每月至少 5 筆買賣紀錄的單價中位數；樣本不足的月份不繪製，以避免個別交易造成誤讀。'
              : 'Only months with at least five sale records display a median unit price. Smaller samples are omitted to avoid overinterpreting individual transactions.'
          }
        >
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyMedianPriceRows}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" />
              <YAxis tickFormatter={(value) => formatPriceAxis(value, language)} />
              <Tooltip content={<MonthlyMedianPriceTooltip language={language} rows={monthlyMedianPriceRows} />} />
              <Line
                type="monotone"
                dataKey="displayedMedian"
                name={t.medianUnitPrice}
                stroke="#b24738"
                strokeWidth={3}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.medianUnitPriceByDistrict}>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={summary.byDistrict} layout="vertical" margin={{ left: 12 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickFormatter={(value) => formatPriceAxis(value, language)} />
              <YAxis
                type="category"
                dataKey="district"
                width={58}
                tickFormatter={(value) => districtLabel(value, language)}
              />
              <Tooltip content={<ChartTooltip language={language} />} />
              <Bar dataKey="medianUnitPricePerPingNtd" name={t.medianUnitPrice} fill="#b24738" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartSection>
        <ChartSection title={t.buildingTypeDistribution}>
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={summary.byBuildingType}
                dataKey="count"
                nameKey="buildingType"
                innerRadius={60}
                outerRadius={105}
                paddingAngle={2}
                label={({ name }) => buildingTypeLabel[name as BuildingType]?.[language] ?? name}
              >
                {summary.byBuildingType.map((_, index) => (
                  <Cell key={index} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartSection>
      </div>
    </>
  );
}

function selectDashboardTab(detail: TabId) {
  window.dispatchEvent(new CustomEvent('set-dashboard-tab', { detail }));
}

function MonthlyMedianPriceTooltip({
  active,
  label,
  language,
  rows,
}: {
  active?: boolean;
  label?: string;
  language: Language;
  rows: Array<{ period: string; saleCount: number; displayedMedian?: number }>;
}) {
  if (!active || !label) return null;
  const row = rows.find((item) => item.period === label);
  if (!row) return null;
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      <span>{language === 'zh' ? `買賣筆數：${row.saleCount}` : `Sales: ${row.saleCount}`}</span>
      <span>
        {row.displayedMedian === undefined
          ? language === 'zh'
            ? '單價中位數：樣本不足（至少 5 筆）'
            : 'Median unit price: insufficient sample (minimum 5)'
          : `${language === 'zh' ? '每坪單價中位數' : 'Median unit price'}：${formatUnitPrice(row.displayedMedian, language)}`}
      </span>
    </div>
  );
}
async function loadData(signal: AbortSignal) {
  const realEstate = await loadSummary<RealEstateSummary>('real-price-summary.json', signal);
  return { realEstate };
}
export default withData(loadData, (data, language) => <MarketOverview data={data} language={language} />);
