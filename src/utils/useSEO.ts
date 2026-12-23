import { useEffect } from 'react';
import {
  getBrandName,
  getLanguage,
  getOgLocale,
  SITE_ORIGIN,
  stripLocalePrefix,
  withEnPrefix,
  withLocalePrefix,
  withZhPrefix,
} from '../core/i18n/i18nService';

export interface SEOProps {
  title: string;
  description: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  publishedTime?: string;
  modifiedTime?: string;
  jsonLdSchemas?: Record<string, any>[];
  noindex?: boolean;
}

/** Lúc dựng HTML tĩnh (src/prerender/), effect không chạy nên thông tin SEO được ghi lại ở đây. */
export const ssrSeo: { current: SEOProps | null } = { current: null };

function upsertHreflang(hreflang: string, href: string): void {
  const selector = `link[rel="alternate"][hreflang="${hreflang}"]`;
  let el = document.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.rel = 'alternate';
    el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

function extractBasePath(canonicalUrl?: string): string {
  if (canonicalUrl) {
    try {
      const parsed = new URL(canonicalUrl, SITE_ORIGIN);
      return stripLocalePrefix(parsed.pathname);
    } catch {
      return stripLocalePrefix(canonicalUrl);
    }
  }
  if (typeof window !== 'undefined') {
    return stripLocalePrefix(window.location.pathname || '/');
  }
  return '/';
}

export function useSEO(props: SEOProps) {
  if (import.meta.env.SSR) ssrSeo.current = props;
  const {
    title,
    description,
    keywords,
    canonicalUrl,
    ogImage = `${SITE_ORIGIN}/logo.png`,
    ogType = 'website',
    publishedTime,
    modifiedTime,
    jsonLdSchemas = [],
    noindex = false,
  } = props;

  useEffect(() => {
    const activeLang = getLanguage();
    const brandName = getBrandName(activeLang);

    // 1. Page Title (never leak "VibeLab Việt" into EN/ZH)
    const hasBrand = /vibelab\s*vi[ệe]t/i.test(title);
    const fullTitle = hasBrand ? title : `${title} | ${brandName}`;
    document.title = fullTitle;

    // Helper: update or create meta tag
    const setMetaTag = (attrName: string, attrVal: string, content: string) => {
      let element = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrVal);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // 2. Standard SEO Meta
    setMetaTag('name', 'description', description);
    if (keywords && keywords.length > 0) {
      setMetaTag('name', 'keywords', keywords.join(', '));
    }

    // 3. Canonical & Trilingual hreflang links
    const baseRoute = extractBasePath(canonicalUrl);
    const localizedCanonical = `${SITE_ORIGIN}${withLocalePrefix(baseRoute, activeLang)}`;

    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', localizedCanonical);

    upsertHreflang('vi', `${SITE_ORIGIN}${baseRoute}`);
    upsertHreflang('en', `${SITE_ORIGIN}${withEnPrefix(baseRoute)}`);
    upsertHreflang('zh-Hans', `${SITE_ORIGIN}${withZhPrefix(baseRoute)}`);
    upsertHreflang('x-default', `${SITE_ORIGIN}${baseRoute}`);

    // 4. OpenGraph Tags
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', localizedCanonical);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('property', 'og:type', ogType === 'product' ? 'website' : ogType);
    setMetaTag('property', 'og:site_name', `${brandName} - Vneconomics Store`);
    setMetaTag('property', 'og:locale', getOgLocale(activeLang));

    // 5. Article / Product Dates
    if (ogType === 'article') {
      if (publishedTime) setMetaTag('property', 'article:published_time', publishedTime);
      if (modifiedTime) setMetaTag('property', 'article:modified_time', modifiedTime);
      setMetaTag('property', 'article:publisher', SITE_ORIGIN);
    }

    // 6. Twitter Card Tags
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:url', localizedCanonical);
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);

    // 6b. Robots meta (noindex for 404 or private pages)
    if (noindex) {
      setMetaTag('name', 'robots', 'noindex, follow');
    } else {
      const existingRobots = document.querySelector('meta[name="robots"]');
      if (existingRobots) existingRobots.remove();
    }

    // 7. Dynamic JSON-LD Structured Data
    const injectedScriptIds: string[] = [];
    document.querySelectorAll('script[data-dynamic-seo="true"]').forEach((el) => el.remove());

    jsonLdSchemas.forEach((schema, idx) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-dynamic-seo', 'true');
      script.id = `dynamic-jsonld-${idx}`;
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
      injectedScriptIds.push(script.id);
    });

    return () => {
      injectedScriptIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
    };
  }, [title, description, canonicalUrl, ogImage, ogType, publishedTime, modifiedTime, keywords, jsonLdSchemas, noindex]);
}
