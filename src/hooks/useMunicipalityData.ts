import { useEffect, useState } from 'react';
import type {
  CitiesIndex,
  FiscalDetail,
  MunicipalityMinutes,
  MunicipalityOverview,
} from '../types/municipality';

const cache = new Map<string, unknown>();

async function fetchJson<T>(relativePath: string): Promise<T> {
  const url = `${import.meta.env.BASE_URL}${relativePath.replace(/^\/+/, '')}`;
  if (cache.has(url)) {
    return cache.get(url) as T;
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`データの読み込みに失敗しました (${res.status}): ${relativePath}`);
  }
  const data = (await res.json()) as T;
  cache.set(url, data);
  return data;
}

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

function useJsonResource<T>(relativePath: string | null): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: Boolean(relativePath),
    error: null,
  });

  useEffect(() => {
    if (!relativePath) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    fetchJson<T>(relativePath)
      .then((data) => {
        if (!cancelled) {
          setState({ data, loading: false, error: null });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : '読み込みエラーが発生しました';
          setState({ data: null, loading: false, error: message });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [relativePath]);

  return state;
}

export function useCitiesIndex() {
  return useJsonResource<CitiesIndex>('data/cities.json');
}

export function useCityOverview(slug: string | undefined) {
  return useJsonResource<MunicipalityOverview>(slug ? `data/${slug}/overview.json` : null);
}

export function useCityMinutes(slug: string | undefined) {
  return useJsonResource<MunicipalityMinutes>(slug ? `data/${slug}/minutes.json` : null);
}

export function useCityFiscalDetail(slug: string | undefined, enabled: boolean) {
  return useJsonResource<FiscalDetail>(slug && enabled ? `data/${slug}/fiscal_detail.json` : null);
}
