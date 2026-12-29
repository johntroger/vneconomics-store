import { useEffect, useState } from 'react';
import {
  ensureResourcesLocaleLoaded,
  getLocalizedResources,
} from '../core/i18n/localeDataService';
import type { SupportedLanguage } from '../core/i18n/i18nService';
import type { Resource } from '../types';
import type {
  GuideLinkData,
  HomeData,
  HubCrossLinksMap,
  TechCompanySearchEntry,
  TechCompanySummary,
} from '../types/pageData';

/** Gói dữ liệu tải một lần rồi giữ trong bộ nhớ; tải lỗi thì lần gọi sau thử lại. */
interface LazyData<T> {
  load: (lang: SupportedLanguage) => Promise<T>;
  peek: (lang: SupportedLanguage) => T | undefined;
}

function lazyData<T>(loader: (lang: SupportedLanguage) => Promise<T>): LazyData<T> {
  const loaded = new Map<SupportedLanguage, T>();
  const pending = new Map<SupportedLanguage, Promise<T>>();
  return {
    peek: (lang) => loaded.get(lang),
    load: (lang) => {
      let p = pending.get(lang);
      if (!p) {
        p = loader(lang).then(
          (data) => {
            loaded.set(lang, data);
            return data;
          },
          (err) => {
            pending.delete(lang);
            throw err;
          }
        );
        pending.set(lang, p);
      }
      return p;
    },
  };
}

type ByLang<T> = Record<SupportedLanguage, () => Promise<{ default: T }>>;
const byLang = <T,>(loaders: ByLang<T>) =>
  lazyData<T>((lang) => loaders[lang]().then((m) => m.default));

export const homeData = byLang<HomeData>({
  vi: () => import('virtual:vne-home/vi'),
  en: () => import('virtual:vne-home/en'),
  zh: () => import('virtual:vne-home/zh'),
});

export const guideTools = byLang<Record<string, Resource>>({
  vi: () => import('virtual:vne-guide-tools/vi'),
  en: () => import('virtual:vne-guide-tools/en'),
  zh: () => import('virtual:vne-guide-tools/zh'),
});

export const guideLinks = byLang<Record<string, GuideLinkData>>({
  vi: () => import('virtual:vne-guide-links/vi'),
  en: () => import('virtual:vne-guide-links/en'),
  zh: () => import('virtual:vne-guide-links/zh'),
});

export const hubLinks = byLang<HubCrossLinksMap>({
  vi: () => import('virtual:vne-hub-links/vi'),
  en: () => import('virtual:vne-hub-links/en'),
  zh: () => import('virtual:vne-hub-links/zh'),
});

export const companyList = byLang<TechCompanySummary[]>({
  vi: () => import('virtual:vne-companies/vi'),
  en: () => import('virtual:vne-companies/en'),
  zh: () => import('virtual:vne-companies/zh'),
});

const searchModule = () => import('virtual:vne-company-search');
export const companySearch = byLang<TechCompanySearchEntry[]>({
  vi: searchModule,
  en: searchModule,
  zh: searchModule,
});

/** Chỉ mục đầy đủ, đã dịch; dùng cho các ô tìm kiếm có gợi ý. */
export const resourceIndex = lazyData<Resource[]>((lang) =>
  Promise.all([import('../data/resources'), ensureResourcesLocaleLoaded(lang)]).then(([m]) =>
    getLocalizedResources(m.resources, lang)
  )
);

/** Đọc gói dữ liệu, chỉ bắt đầu tải khi `enabled` (ví dụ khi người dùng bấm vào ô tìm kiếm). */
export function useLazyData<T>(
  source: LazyData<T>,
  lang: SupportedLanguage,
  enabled: boolean
): { data: T | undefined; failed: boolean } {
  const [, refresh] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!enabled || source.peek(lang)) return;
    let alive = true;
    setFailed(false);
    source.load(lang).then(
      () => alive && refresh((n) => n + 1),
      () => alive && setFailed(true)
    );
    return () => {
      alive = false;
    };
  }, [source, lang, enabled]);
  return { data: source.peek(lang), failed };
}

/** Gói đã được lazyPage() tải xong trước khi trang hiển thị. */
export function requireData<T>(source: LazyData<T>, lang: SupportedLanguage): T {
  const data = source.peek(lang);
  if (!data) throw new Error('Dữ liệu trang chưa tải xong (thiếu trong lazyPage ở App.tsx)');
  return data;
}

/** Công cụ đang có sẵn trong bộ nhớ, để mở trang chi tiết ngay trong lúc tải phần còn lại. */
export function peekTool(slug: string, lang: SupportedLanguage): Resource | undefined {
  return (
    resourceIndex.peek(lang)?.find((r) => r.slug === slug) ??
    homeData.peek(lang)?.tools.find((r) => r.slug === slug)
  );
}
