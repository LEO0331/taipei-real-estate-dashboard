import { lazy, useState, useRef, useEffect, Suspense } from 'react';
import { type Language } from './models';
import {
  type TabId,
  navigationCategories,
  type NavigationCategory,
  dashboardModules,
  isTabId,
} from './utils/datasetRegistry';
import { copy } from './i18n';
import { base } from './features/resources';
import { ExplorerErrorBoundary, DashboardNavigator } from './features/Navigation';
import { MrtJointDevelopmentRents } from './MrtJointDevelopmentRents';
import { RealEstateBrokerageBusinessDirectory } from './RealEstateBrokerageBusinessDirectory';
import { RealEstateConsumerDisputes } from './RealEstateConsumerDisputes';
import { RealEstateAppraiserDirectory } from './RealEstateAppraiserDirectory';
import { AnnouncedLandExpropriationRegistry } from './AnnouncedLandExpropriationRegistry';
import { LandReadjustmentSaleResults } from './LandReadjustmentSaleResults';
import { DeclaredLandValueRecords } from './DeclaredLandValueRecords';
import { GeneralExpropriationCompensationCustody } from './GeneralExpropriationCompensationCustody';
import { ConsumerPriceNatureMonthlyIndex } from './ConsumerPriceNatureMonthlyIndex';
import { ActiveRentalHousingServiceProviders } from './ActiveRentalHousingServiceProviders';
import { CadastralClearingSaleProceedsCustody } from './CadastralClearingSaleProceedsCustody';
import { MetroEngineeringMilestones } from './MetroEngineeringMilestones';
import { CadastralCleanupLandAuctionResults } from './CadastralCleanupLandAuctionResults';
import { DataFreshness } from './DataFreshness';
import { UrbanRenewalRegulations } from './UrbanRenewalRegulations';
import { MunicipalPropertyPortfolio } from './MunicipalPropertyPortfolio';
import { CivilEngineeringPriceIndex } from './CivilEngineeringPriceIndex';
import { LowIncomeHouseholdLivingAssistance } from './LowIncomeHouseholdLivingAssistance';
import { MrtJointDevelopmentAuctionProperties } from './MrtJointDevelopmentAuctionProperties';
import { MrtLandDevelopment } from './MrtLandDevelopment';
import MarketOverview from './features/MarketOverview';
import ResidentialPriceMonthlyIndex from './features/ResidentialPriceMonthlyIndex';
import ResidentialPriceQuarterlyIndex from './features/ResidentialPriceQuarterlyIndex';
import ResidentialRentIndex from './features/ResidentialRentIndex';
import CommercialOfficeRentIndex from './features/CommercialOfficeRentIndex';
import DistrictComparison from './features/DistrictComparison';
import QuarterlyAnalysis from './features/QuarterlyAnalysis';
import BuildingUsePermits from './features/BuildingUsePermits';
import LandValue from './features/LandValue';
import LandUseZoningControlSummaryView from './features/LandUseZoningControlSummaryView';
import LandValueTaxProgressiveBrackets from './features/LandValueTaxProgressiveBrackets';
import IncomePerEarnerByDistrictYear from './features/IncomePerEarnerByDistrictYear';
import ConsumerPriceBasicAnnualIndex from './features/ConsumerPriceBasicAnnualIndex';
import TaipowerTaipeiElectricitySales from './features/TaipowerTaipeiElectricitySales';
import MovablePropertyPledgeBusiness from './features/MovablePropertyPledgeBusiness';
import MovablePropertySecuredTransactions from './features/MovablePropertySecuredTransactions';
import RealEstateBrokerPenalties from './features/RealEstateBrokerPenalties';
import SocialHousingProgress from './features/SocialHousingProgress';
import MunicipalIdlePropertyLeaseTenders from './features/MunicipalIdlePropertyLeaseTenders';
import PublicPrivatePartnershipContracts from './features/PublicPrivatePartnershipContracts';
import DemographicContext from './features/DemographicContext';
import DataTable from './features/DataTable';
import DataNotes from './features/DataNotes';
import MunicipalPublicLandInventory, { usePublicLand } from './features/MunicipalPublicLandInventory';
import RentalBusinessDirectory from './features/RentalBusinessDirectory';
import PublicWorksAwardDirectory from './features/PublicWorksAwardDirectory';
const UrbanRenewalDecisionPanel = lazy(() => import('./UrbanRenewalDecisionPanel'));

const CivicExplorer = lazy(() => import('./CivicExplorer'));

const ConstructionPermits = lazy(() => import('./ConstructionPermits'));

export default function App() {
  const [language, setLanguage] = useState<Language>('zh');
  const [tab, setTab] = useState<TabId>(0);
  const [exploring, setExploring] = useState(false);
  const exploreButtonRef = useRef<HTMLButtonElement>(null);
  const dashboardMainRef = useRef<HTMLElement>(null);

  const { state: publicLand, retry: retryPublicLand } = usePublicLand(tab === 23);
  const t = copy[language];
  const explorerGroups = (Object.keys(navigationCategories) as NavigationCategory[]).map((category) => ({
    id: category,
    title: navigationCategories[category][language],
    description: navigationCategories[category].description[language],
    items: dashboardModules
      .filter((module) => module.category === category)
      .map((module) => ({
        id: module.tab,
        label: module.label[language],
        keywords: [module.label.zh, module.label.en, ...module.keywords].join(' '),
      })),
  }));
  const returnToDashboard = () => {
    setExploring(false);
    requestAnimationFrame(() => exploreButtonRef.current?.focus());
  };
  const navigateFromExplorer = (nextTab: number) => {
    if (!isTabId(nextTab)) return;
    setTab(nextTab);
    setExploring(false);
    requestAnimationFrame(() => dashboardMainRef.current?.focus());
  };

  useEffect(() => {
    const listener = (event: Event) => {
      const target = (event as CustomEvent<unknown>).detail;
      if (isTabId(target)) setTab(target);
    };
    window.addEventListener('set-dashboard-tab', listener);
    return () => window.removeEventListener('set-dashboard-tab', listener);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-Hant' : 'en';
    document.title = t.appTitle;
  }, [language, t.appTitle]);

  return (
    <div className="app-shell">
      <header className="masthead">
        <div>
          <span className="eyebrow">TAIPEI OPEN DATA · PUBLIC RECORDS</span>
          <h1>{t.appTitle}</h1>
          <p>{t.appSubtitle}</p>
        </div>
        <div className="language-toggle" role="group" aria-label="Language">
          <button className={language === 'zh' ? 'active' : ''} onClick={() => setLanguage('zh')}>
            中
          </button>
          <button className={language === 'en' ? 'active' : ''} onClick={() => setLanguage('en')}>
            EN
          </button>
        </div>
      </header>
      {exploring ? (
        <ExplorerErrorBoundary language={language} onBack={returnToDashboard}>
          <Suspense
            fallback={
              <main>
                <p className="status" role="status">
                  {t.loading}
                </p>
                <button type="button" onClick={returnToDashboard}>
                  {language === 'zh' ? '返回儀表板' : 'Back to Dashboard'}
                </button>
              </main>
            }
          >
            <CivicExplorer
              groups={explorerGroups}
              language={language}
              onNavigate={navigateFromExplorer}
              onBack={returnToDashboard}
            />
          </Suspense>
        </ExplorerErrorBoundary>
      ) : null}
      <div hidden={exploring}>
        <DashboardNavigator
          language={language}
          tab={tab}
          setTab={setTab}
          explorerAction={
            <button ref={exploreButtonRef} className="explorer-entry" type="button" onClick={() => setExploring(true)}>
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
                focusable="false"
              >
                <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                <path d="m8.5 14.5 2-5 5-2-2 5-5 2Z" />
              </svg>
              <span>{language === 'zh' ? '探索資料' : 'Explore Data'}</span>
            </button>
          }
        />

        <main ref={dashboardMainRef} tabIndex={-1}>
          {tab === 47 && (
            <Suspense
              fallback={
                <p className="status" role="status">
                  {t.loading}
                </p>
              }
            >
              <ConstructionPermits language={language} />
            </Suspense>
          )}
          {tab === 46 && (
            <Suspense fallback={<p className="status">{t.loading}</p>}>
              <UrbanRenewalDecisionPanel language={language} />
            </Suspense>
          )}
          {tab === 23 &&
            (publicLand.status === 'ready' ? (
              <MunicipalPublicLandInventory records={publicLand.value} language={language} />
            ) : publicLand.status === 'failed' ? (
              <div className="status">
                <p role="alert">{t.loadError}</p>
                <button type="button" onClick={retryPublicLand}>
                  {language === 'zh' ? '重試' : 'Retry'}
                </button>
              </div>
            ) : (
              <p className="status" role="status">
                {t.loading}
              </p>
            ))}

          {tab === 0 && <MarketOverview language={language} />}
          {tab === 1 && <ResidentialPriceMonthlyIndex language={language} />}
          {tab === 2 && <ResidentialPriceQuarterlyIndex language={language} />}
          {tab === 3 && <ResidentialRentIndex language={language} />}
          {tab === 4 && <CommercialOfficeRentIndex language={language} />}
          {tab === 5 && <DistrictComparison language={language} />}
          {tab === 6 && <QuarterlyAnalysis language={language} />}
          {tab === 7 && <BuildingUsePermits language={language} />}
          {tab === 8 && <LandValue language={language} />}
          {tab === 9 && <LandUseZoningControlSummaryView language={language} />}
          {tab === 10 && <LandValueTaxProgressiveBrackets language={language} />}
          {tab === 11 && <IncomePerEarnerByDistrictYear language={language} />}
          {tab === 12 && <ConsumerPriceBasicAnnualIndex language={language} />}
          {tab === 13 && <TaipowerTaipeiElectricitySales language={language} />}
          {tab === 14 && <MovablePropertyPledgeBusiness language={language} />}
          {tab === 15 && <MovablePropertySecuredTransactions language={language} />}
          {tab === 16 && <RealEstateBrokerPenalties language={language} />}
          {tab === 17 && <SocialHousingProgress language={language} />}
          {tab === 18 && <MunicipalIdlePropertyLeaseTenders language={language} />}
          {tab === 19 && <PublicPrivatePartnershipContracts language={language} />}
          {tab === 20 && <DemographicContext language={language} />}
          {tab === 21 && <DataTable language={language} />}
          {tab === 22 && <DataNotes language={language} />}

          {tab === 24 && <RentalBusinessDirectory language={language} />}
          {tab === 25 && <PublicWorksAwardDirectory language={language} />}
          {tab === 26 && <MrtJointDevelopmentRents language={language} />}
          {tab === 27 && <RealEstateBrokerageBusinessDirectory language={language} />}
          {tab === 28 && <RealEstateConsumerDisputes language={language} />}
          {tab === 29 && <RealEstateAppraiserDirectory language={language} />}
          {tab === 30 && <AnnouncedLandExpropriationRegistry language={language} />}
          {tab === 31 && <LandReadjustmentSaleResults language={language} />}
          {tab === 32 && <DeclaredLandValueRecords language={language} />}
          {tab === 33 && <GeneralExpropriationCompensationCustody language={language} />}
          {tab === 34 && <ConsumerPriceNatureMonthlyIndex language={language} />}
          {tab === 35 && <ActiveRentalHousingServiceProviders language={language} />}
          {tab === 36 && <CadastralClearingSaleProceedsCustody language={language} />}
          {tab === 37 && <MetroEngineeringMilestones language={language} />}
          {tab === 38 && <CadastralCleanupLandAuctionResults language={language} />}
          {tab === 39 && <DataFreshness language={language} />}
          {tab === 40 && <UrbanRenewalRegulations language={language} />}
          {tab === 41 && <MunicipalPropertyPortfolio language={language} />}
          {tab === 42 && <CivilEngineeringPriceIndex language={language} />}
          {tab === 43 && <LowIncomeHouseholdLivingAssistance language={language} />}
          {tab === 44 && <MrtJointDevelopmentAuctionProperties language={language} />}
          {tab === 45 && <MrtLandDevelopment language={language} />}
        </main>
      </div>
      <footer>
        {t.footer}
        <br />
        {language === 'zh'
          ? '最新官方資訊請以臺北市資料大平臺及主管機關公告為準。'
          : 'Refer to Taipei Open Data and official authorities for authoritative information.'}
        <br />
        <a href={`${base}THIRD_PARTY_NOTICES.txt`}>
          {language === 'zh' ? '軟體授權與出處' : 'Software licenses and attribution'}
        </a>
      </footer>
    </div>
  );
}
