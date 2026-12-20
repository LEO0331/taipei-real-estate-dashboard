import { type DatasetPath } from '../utils/datasetRegistry';
import { useState, useEffect } from 'react';
export const base = import.meta.env.BASE_URL;
export const loadJson = <T>(name: DatasetPath | `building-use-permits/${string}`, signal?: AbortSignal) =>
  fetch(`${base}data/${name}`, { signal }).then((response) => {
    if (!response.ok) throw new Error(`${response.status} ${name}`);
    return response.json() as Promise<T>;
  });
export type RequestState<T> = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; value: T };
export type DatasetRequest<T> = (signal: AbortSignal) => Promise<T>;
export function useDatasetRequest<T>(request: DatasetRequest<T> | null) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    request: DatasetRequest<T>;
    attempt: number;
    state: RequestState<T>;
  }>();
  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const finish = (state: RequestState<T>) => {
      if (!controller.signal.aborted) setResult({ request, attempt, state });
    };
    request(controller.signal).then(
      (value) => finish({ status: 'ready', value }),
      () => finish({ status: 'failed' }),
    );
    return () => controller.abort();
  }, [request, attempt]);

  // Hide old results during the render before effect cleanup runs.
  const state: RequestState<T> =
    result && result.request === request && result.attempt === attempt ? result.state : { status: 'loading' };
  return { state, retry: () => setAttempt((previous) => previous + 1) };
}
export async function loadRows<T extends unknown[]>(name: DatasetPath, signal: AbortSignal) {
  const rows = await loadJson<T>(name, signal);
  if (!Array.isArray(rows)) throw Error('Expected rows for ' + name);
  return rows;
}
export async function loadSummary<T extends object>(name: DatasetPath, signal: AbortSignal) {
  const value = await loadJson<T>(name, signal);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Expected summary for ' + name);
  return value;
}
