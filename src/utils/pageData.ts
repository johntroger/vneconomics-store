import { useCallback, useEffect, useState } from 'react';
import { PAGE_DATA_VERSION } from 'virtual:vne-stats';
import type { SupportedLanguage } from '../core/i18n/i18nService';
import type { CompanyPageData, ToolPageData } from '../types/pageData';

/**
 * Dữ liệu của từng trang chi tiết, tải riêng từ /data/<kind>/<lang>/<slug>.json
 * (tạo lúc build bởi scripts/lib/vite-page-data.mjs) thay vì tải cả thư viện.
 */
interface PageStore<T> {
  /** Trả về null nếu slug không tồn tại; ném lỗi nếu mạng hỏng. */
  load: (slug: string, lang: SupportedLanguage) => Promise<T | null>;
  peek: (slug: string, lang: SupportedLanguage) => T | null | undefined;
  /** Tải trước khi người dùng rê chuột / chạm vào link; lỗi thì bỏ qua. */
  prefetch: (slug: string, lang: SupportedLanguage) => void;
}

function createPageStore<T>(kind: 'tool' | 'company'): PageStore<T> {
  const cache = new Map<string, T | null>();
  const inflight = new Map<string, Promise<T | null>>();
  const keyOf = (slug: string, lang: SupportedLanguage) => `${lang}/${slug}`;

  const load: PageStore<T>['load'] = (slug, lang) => {
    const key = keyOf(slug, lang);
    const hit = cache.get(key);
    if (hit !== undefined) return Promise.resolve(hit);
    let p = inflight.get(key);
    if (!p) {
      p = fetch(`/data/${kind}/${lang}/${encodeURIComponent(slug)}.json?v=${PAGE_DATA_VERSION}`)
        .then((res) => {
          if (res.status === 404) return null;
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          // Máy chủ trả index.html cho đường dẫn không tồn tại
          if (!(res.headers.get('content-type') || '').includes('json')) return null;
          return res.json() as Promise<T>;
        })
        .then((data) => {
          cache.set(key, data);
          return data;
        })
        .finally(() => inflight.delete(key));
      inflight.set(key, p);
    }
    return p;
  };

  return {
    load,
    peek: (slug, lang) => cache.get(keyOf(slug, lang)),
    prefetch: (slug, lang) => {
      load(slug, lang).catch(() => undefined);
    },
  };
}

export const toolPages = createPageStore<ToolPageData>('tool');
export const companyPages = createPageStore<CompanyPageData>('company');

export type PageStatus = 'loading' | 'ready' | 'missing' | 'error';

export function usePageData<T>(
  store: PageStore<T>,
  slug: string,
  lang: SupportedLanguage
): { data: T | null; status: PageStatus; retry: () => void } {
  const key = `${lang}/${slug}`;
  const [failedKey, setFailedKey] = useState('');
  const [, refresh] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (store.peek(slug, lang) !== undefined) return;
    let alive = true;
    store.load(slug, lang).then(
      () => alive && refresh((n) => n + 1),
      () => alive && setFailedKey(key)
    );
    return () => {
      alive = false;
    };
  }, [store, slug, lang, key, attempt]);

  const retry = useCallback(() => {
    setFailedKey('');
    setAttempt((n) => n + 1);
  }, []);

  const data = store.peek(slug, lang);
  const status: PageStatus =
    data === null ? 'missing' : data ? 'ready' : failedKey === key ? 'error' : 'loading';
  return { data: data ?? null, status, retry };
}
