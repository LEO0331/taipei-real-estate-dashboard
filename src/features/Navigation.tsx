import { type Language } from '../models';
import {
  type TabId,
  type NavigationCategory,
  dashboardModules,
  type DashboardModule,
  type LocalizedText,
  navigationCategories,
} from '../utils/datasetRegistry';
import { type ReactNode, useState, useRef, useEffect, Component } from 'react';
export function DashboardNavigator({
  language,
  tab,
  setTab,
  explorerAction,
}: {
  language: Language;
  tab: TabId;
  setTab: (tab: TabId) => void;
  explorerAction: ReactNode;
}) {
  const [expandedCategory, setExpandedCategory] = useState<NavigationCategory | null>(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const currentModule = dashboardModules.find((module) => module.tab === tab) ?? dashboardModules[0];
  const normalizedSearch = catalogSearch.trim().toLocaleLowerCase();
  const matchesSearch = (module: DashboardModule) =>
    !normalizedSearch ||
    [module.label.zh, module.label.en, ...module.keywords].some((value) =>
      value.toLocaleLowerCase().includes(normalizedSearch),
    );
  const visibleModules = normalizedSearch
    ? dashboardModules.filter(matchesSearch)
    : dashboardModules.filter((module) => module.category === expandedCategory);
  const text = (value: LocalizedText) => value[language];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mobileOpen && !dialog.open) dialog.showModal();
    if (!mobileOpen && dialog.open) dialog.close();
  }, [mobileOpen]);

  const chooseModule = (module: DashboardModule) => {
    setTab(module.tab);
    setExpandedCategory(null);
    setMobileOpen(false);
    setCatalogSearch('');
  };

  return (
    <nav
      className="dashboard-nav"
      aria-label={language === 'zh' ? '\u5100\u8868\u677f\u5c0e\u89bd' : 'Dashboard navigation'}
    >
      <div className="dashboard-nav__bar">
        <button className="catalog-toggle" type="button" aria-haspopup="dialog" onClick={() => setMobileOpen(true)}>
          {language === 'zh' ? '\u700f\u89bd\u8cc7\u6599\u96c6' : 'Browse datasets'} <span aria-hidden="true">↗</span>
        </button>
        <div className="category-controls" aria-label={language === 'zh' ? '\u8cc7\u6599\u4e3b\u984c' : 'Data topics'}>
          {(Object.keys(navigationCategories) as NavigationCategory[]).map((category) => {
            const isExpanded = expandedCategory === category;
            const containsCurrent = currentModule.category === category;
            return (
              <button
                key={category}
                className={containsCurrent ? 'active' : ''}
                type="button"
                aria-expanded={isExpanded}
                aria-controls="dataset-catalog"
                onClick={() => setExpandedCategory(isExpanded ? null : category)}
              >
                {text(navigationCategories[category])}
              </button>
            );
          })}
        </div>
        <label className="catalog-search">
          <span className="sr-only">{language === 'zh' ? '\u641c\u5c0b\u8cc7\u6599\u96c6' : 'Search datasets'}</span>
          <input
            value={catalogSearch}
            onFocus={() => setExpandedCategory(currentModule.category)}
            onChange={(event) => setCatalogSearch(event.target.value)}
            type="search"
            placeholder={language === 'zh' ? '\u641c\u5c0b\u8cc7\u6599\u96c6' : 'Search datasets'}
          />
        </label>
        {explorerAction}
      </div>
      <p className="dashboard-breadcrumb">
        <span>{text(navigationCategories[currentModule.category])}</span>
        <span aria-hidden="true">/</span>
        <strong>{text(currentModule.label)}</strong>
      </p>
      {expandedCategory && (
        <section
          id="dataset-catalog"
          className="dataset-catalog"
          aria-label={language === 'zh' ? '\u8cc7\u6599\u96c6\u76ee\u9304' : 'Dataset catalogue'}
        >
          <div>
            <strong>
              {normalizedSearch
                ? language === 'zh'
                  ? '\u641c\u5c0b\u7d50\u679c'
                  : 'Search results'
                : text(navigationCategories[expandedCategory])}
            </strong>
            <p>
              {normalizedSearch
                ? `${visibleModules.length} ${language === 'zh' ? '\u500b\u7d50\u679c' : 'results'}`
                : text(navigationCategories[expandedCategory].description)}
            </p>
          </div>
          <div className="dataset-links">
            {visibleModules.map((module) => (
              <button
                key={module.tab}
                className={module.tab === tab ? 'active' : ''}
                type="button"
                aria-current={module.tab === tab ? 'page' : undefined}
                onClick={() => chooseModule(module)}
              >
                {text(module.label)}
              </button>
            ))}
          </div>
        </section>
      )}
      <dialog
        ref={dialogRef}
        className="catalog-dialog"
        aria-label={language === 'zh' ? '\u700f\u89bd\u8cc7\u6599\u96c6' : 'Browse datasets'}
        onClose={() => setMobileOpen(false)}
      >
        <div className="catalog-dialog__header">
          <strong>{language === 'zh' ? '\u700f\u89bd\u8cc7\u6599\u96c6' : 'Browse datasets'}</strong>
          <button type="button" onClick={() => setMobileOpen(false)}>
            {language === 'zh' ? '\u95dc\u9589' : 'Close'}
          </button>
        </div>
        <label className="catalog-dialog__search">
          <span className="sr-only">{language === 'zh' ? '\u641c\u5c0b\u8cc7\u6599\u96c6' : 'Search datasets'}</span>
          <input
            autoFocus
            value={catalogSearch}
            onChange={(event) => setCatalogSearch(event.target.value)}
            type="search"
            placeholder={language === 'zh' ? '\u641c\u5c0b\u8cc7\u6599\u96c6' : 'Search datasets'}
          />
        </label>
        {normalizedSearch ? (
          <div className="dataset-links">
            {dashboardModules.filter(matchesSearch).map((module) => (
              <button
                key={module.tab}
                className={module.tab === tab ? 'active' : ''}
                type="button"
                onClick={() => chooseModule(module)}
              >
                {text(module.label)}
              </button>
            ))}
          </div>
        ) : (
          (Object.keys(navigationCategories) as NavigationCategory[]).map((category) => (
            <details key={category} open={category === currentModule.category}>
              <summary>
                {text(navigationCategories[category])}
                <small>{text(navigationCategories[category].description)}</small>
              </summary>
              <div className="dataset-links">
                {dashboardModules
                  .filter((module) => module.category === category)
                  .map((module) => (
                    <button
                      key={module.tab}
                      className={module.tab === tab ? 'active' : ''}
                      type="button"
                      onClick={() => chooseModule(module)}
                    >
                      {text(module.label)}
                    </button>
                  ))}
              </div>
            </details>
          ))
        )}
      </dialog>
    </nav>
  );
}
export class ExplorerErrorBoundary extends Component<
  { language: Language; onBack: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const zh = this.props.language === 'zh';
    return (
      <main>
        <p role="alert">
          {zh
            ? '探索介面無法載入。請返回儀表板或重新整理頁面。'
            : 'The explorer could not load. Return to the dashboard or reload the page.'}
        </p>
        <button type="button" onClick={this.props.onBack}>
          {zh ? '返回儀表板' : 'Back to Dashboard'}
        </button>{' '}
        <button type="button" onClick={() => window.location.reload()}>
          {zh ? '重新整理' : 'Reload'}
        </button>
      </main>
    );
  }
}
