import { type DatasetRequest, useDatasetRequest } from './resources';
import { type Language } from '../models';
import { type ReactNode } from 'react';
import { copy } from '../i18n';

export function withData<T>(request: DatasetRequest<T>, render: (data: T, language: Language) => ReactNode) {
  return function DatasetView({ language }: { language: Language }) {
    const { state, retry } = useDatasetRequest(request);
    if (state.status === 'ready') return render(state.value, language);
    const t = copy[language];
    if (state.status === 'loading')
      return (
        <p role="status" className="status">
          {t.loading}
        </p>
      );
    return (
      <div className="status">
        <p role="alert">{t.loadError}</p>
        <button type="button" onClick={retry}>
          {language === 'zh' ? '重試' : 'Retry'}
        </button>
      </div>
    );
  };
}
