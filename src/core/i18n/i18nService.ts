import { en } from './locales/en';
import { vi, type LocaleDictionary } from './locales/vi';
import { zh } from './locales/zh';

export type SupportedLanguage = 'vi' | 'en' | 'zh';

export const LANGUAGE_STORAGE_KEY = 'vne_store_language_preference';
export const DEFAULT_LANGUAGE: SupportedLanguage = 'vi';
export const SITE_ORIGIN = 'https://store.vneconomics.com';

const dictionaries: Record<SupportedLanguage, LocaleDictionary> = {
  vi,
  en,
  zh,
};

let currentLanguage: SupportedLanguage = DEFAULT_LANGUAGE;
const listeners = new Set<(lang: SupportedLanguage) => void>();

export function isEnPathname(pathname?: string): boolean {
  const path =
    pathname ?? (typeof window !== 'undefined' ? window.location.pathname || '/' : '/');
  return /^\/en(\/|$)/i.test(path);
}

export function isZhPathname(pathname?: string): boolean {
  const path =
    pathname ?? (typeof window !== 'undefined' ? window.location.pathname || '/' : '/');
  return /^\/zh(\/|$)/i.test(path);
}

export function stripLocalePrefix(pathname: string): string {
  const cleaned = (pathname || '/').replace(/^\/(?:en|zh)(?=\/|$)/i, '');
  return cleaned === '' ? '/' : cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function withEnPrefix(pathname: string): string {
  const base = stripLocalePrefix(pathname.startsWith('/') ? pathname : `/${pathname}`);
  return base === '/' ? '/en/' : `/en${base}`;
}

export function withZhPrefix(pathname: string): string {
  const base = stripLocalePrefix(pathname.startsWith('/') ? pathname : `/${pathname}`);
  return base === '/' ? '/zh/' : `/zh${base}`;
}

export function withLocalePrefix(pathname: string, lang: SupportedLanguage): string {
  if (lang === 'zh') return withZhPrefix(pathname);
  if (lang === 'en') return withEnPrefix(pathname);
  return stripLocalePrefix(pathname.startsWith('/') ? pathname : `/${pathname}`);
}

export function detectPathnameLanguage(pathname?: string): SupportedLanguage {
  if (isZhPathname(pathname)) return 'zh';
  if (isEnPathname(pathname)) return 'en';
  return 'vi';
}

export function getRouterBasename(pathname?: string): string {
  if (isZhPathname(pathname)) return '/zh';
  if (isEnPathname(pathname)) return '/en';
  return '/';
}

export function getLanguage(): SupportedLanguage {
  if (typeof window !== 'undefined') {
    return detectPathnameLanguage(window.location.pathname);
  }
  return currentLanguage;
}

export function setLanguage(lang: SupportedLanguage): SupportedLanguage {
  const target: SupportedLanguage = lang === 'en' ? 'en' : lang === 'zh' ? 'zh' : 'vi';
  currentLanguage = target;

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, target);
    } catch {
      // Ignore storage errors in private mode
    }
    if (document.documentElement) {
      document.documentElement.lang = target === 'zh' ? 'zh-CN' : target;
    }

    const currentPathLang = detectPathnameLanguage(window.location.pathname);
    if (target !== currentPathLang) {
      const nextUrl = `${withLocalePrefix(window.location.pathname, target)}${window.location.search}${window.location.hash}`;
      window.location.assign(nextUrl);
      return target;
    }
  }

  listeners.forEach((fn) => {
    try {
      fn(target);
    } catch {
      // Ignore subscriber errors
    }
  });
  return target;
}

export function toggleLanguage(): SupportedLanguage {
  const cur = getLanguage();
  const next: SupportedLanguage = cur === 'vi' ? 'en' : cur === 'en' ? 'zh' : 'vi';
  return setLanguage(next);
}

export function subscribeLanguage(listener: (lang: SupportedLanguage) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function resolvePath(obj: unknown, path: string): unknown {
  if (!obj || !path) return undefined;
  let cur: unknown = obj;
  for (const part of path.split('.')) {
    if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return cur;
}

export function t(
  key: string,
  params?: Record<string, string | number>,
  fallback?: string
): string {
  const active = getLanguage();
  let raw = resolvePath(dictionaries[active], key);
  if (raw === undefined && active !== DEFAULT_LANGUAGE) {
    raw = resolvePath(dictionaries[DEFAULT_LANGUAGE], key);
  }
  let text = typeof raw === 'string' ? raw : fallback || key;

  if (params) {
    text = text.replace(/\{(\w+)\}/g, (match, k) => (k in params ? String(params[k]) : match));
  }
  return text;
}

/**
 * Trilingual inline helper for UI components.
 * Uses active language with clean fallback (zh -> en -> vi).
 */
export function tx<T>(variants: { vi: T; en: T; zh?: T }, langOverride?: SupportedLanguage): T {
  const active = langOverride ?? getLanguage();
  if (active === 'zh') return variants.zh ?? variants.en ?? variants.vi;
  if (active === 'en') return variants.en ?? variants.vi;
  return variants.vi;
}

export function getLocaleCode(lang: SupportedLanguage = getLanguage()): string {
  if (lang === 'zh') return 'zh-CN';
  if (lang === 'en') return 'en-US';
  return 'vi-VN';
}

export function getOgLocale(lang: SupportedLanguage = getLanguage()): string {
  if (lang === 'zh') return 'zh_CN';
  if (lang === 'en') return 'en_US';
  return 'vi_VN';
}

export function getBrandName(lang: SupportedLanguage = getLanguage()): string {
  return lang === 'vi' ? 'VibeLab Việt' : 'VibeLab Viet';
}

export function getParentSiteUrl(lang: SupportedLanguage = getLanguage()): string {
  if (lang === 'zh') return 'https://vneconomics.com/zh/';
  if (lang === 'en') return 'https://vneconomics.com/en/';
  return 'https://vneconomics.com/';
}

export function formatNumberLocalized(n: number, lang: SupportedLanguage = getLanguage()): string {
  return n.toLocaleString(getLocaleCode(lang));
}

export function formatDateLocalized(iso: string, lang: SupportedLanguage = getLanguage()): string {
  const [y, m, d] = String(iso || '').split('-');
  if (!y || !m || !d) return iso || '';
  if (lang === 'zh') return `${y}年${Number(m)}月${Number(d)}日`;
  if (lang === 'en') return `${y}-${m}-${d}`;
  return `${d}/${m}/${y}`;
}
