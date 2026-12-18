import type { Guide, Resource } from '../../types';
import { getLanguage, type SupportedLanguage } from './i18nService';

export const LOCALE_DATA_LOADED_EVENT = 'vne-store:locale-data-loaded';

export interface TranslatedResourceMeta {
  title?: string;
  excerpt?: string;
  requirements?: string;
  license?: string;
}

export type ResourceMetaDict = Record<string, TranslatedResourceMeta>;
export type GuideTranslationDict = Record<string, Partial<Guide>>;

let cachedResourcesEn: ResourceMetaDict | null = null;
let cachedResourcesZh: ResourceMetaDict | null = null;
let loadingResourcesEn: Promise<void> | null = null;
let loadingResourcesZh: Promise<void> | null = null;

let cachedGuidesEn: GuideTranslationDict | null = null;
let cachedGuidesZh: GuideTranslationDict | null = null;
let loadingGuidesEn: Promise<void> | null = null;
let loadingGuidesZh: Promise<void> | null = null;

function dispatchLoaded(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LOCALE_DATA_LOADED_EVENT));
  }
}

export function ensureResourcesLocaleLoaded(lang: SupportedLanguage): Promise<void> {
  if (lang === 'vi') return Promise.resolve();
  if (lang === 'en') {
    if (cachedResourcesEn) return Promise.resolve();
    if (!loadingResourcesEn) {
      loadingResourcesEn = import('../../data/resources.en.json')
        .then((mod) => {
          cachedResourcesEn = (mod.default || mod) as unknown as ResourceMetaDict;
          dispatchLoaded();
        })
        .catch(() => {
          loadingResourcesEn = null;
        });
    }
    return loadingResourcesEn;
  }
  if (cachedResourcesZh) return Promise.resolve();
  if (!loadingResourcesZh) {
    loadingResourcesZh = import('../../data/resources.zh.json')
      .then((mod) => {
        cachedResourcesZh = (mod.default || mod) as unknown as ResourceMetaDict;
        dispatchLoaded();
      })
      .catch(() => {
        loadingResourcesZh = null;
      });
  }
  return loadingResourcesZh;
}

export function ensureGuidesLocaleLoaded(lang: SupportedLanguage): Promise<void> {
  if (lang === 'vi') return Promise.resolve();
  if (lang === 'en') {
    if (cachedGuidesEn) return Promise.resolve();
    if (!loadingGuidesEn) {
      loadingGuidesEn = import('../../data/guides.en.json')
        .then((mod) => {
          cachedGuidesEn = (mod.default || mod) as unknown as GuideTranslationDict;
          dispatchLoaded();
        })
        .catch(() => {
          loadingGuidesEn = null;
        });
    }
    return loadingGuidesEn;
  }
  if (cachedGuidesZh) return Promise.resolve();
  if (!loadingGuidesZh) {
    loadingGuidesZh = import('../../data/guides.zh.json')
      .then((mod) => {
        cachedGuidesZh = (mod.default || mod) as unknown as GuideTranslationDict;
        dispatchLoaded();
      })
      .catch(() => {
        loadingGuidesZh = null;
      });
  }
  return loadingGuidesZh;
}

export function preloadLocaleData(lang: SupportedLanguage = getLanguage()): Promise<void> {
  if (lang === 'vi') return Promise.resolve();
  return Promise.all([ensureResourcesLocaleLoaded(lang), ensureGuidesLocaleLoaded(lang)]).then(
    () => undefined
  );
}

export function getResourceMetaMap(lang: SupportedLanguage = getLanguage()): ResourceMetaDict | null {
  if (lang === 'en') return cachedResourcesEn;
  if (lang === 'zh') return cachedResourcesZh;
  return null;
}

export function getGuidesTranslationMap(
  lang: SupportedLanguage = getLanguage()
): GuideTranslationDict | null {
  if (lang === 'en') return cachedGuidesEn;
  if (lang === 'zh') return cachedGuidesZh;
  return null;
}

/**
 * Localizes display fields (title, excerpt, requirements, license) while preserving
 * canonical `category` and `need` keys so filtering, routing, and domain classification
 * continue to work deterministically across all languages.
 */
export function localizeResource(
  resource: Resource,
  lang: SupportedLanguage = getLanguage()
): Resource {
  if (lang === 'vi') return resource;
  const map = getResourceMetaMap(lang);
  const tr = map?.[resource.slug];
  if (!tr) return resource;
  return {
    ...resource,
    title: tr.title || resource.title,
    excerpt: tr.excerpt || resource.excerpt,
    requirements: tr.requirements || resource.requirements,
    license: tr.license || resource.license,
  };
}

export function getLocalizedResources(
  list: Resource[],
  lang: SupportedLanguage = getLanguage()
): Resource[] {
  if (lang === 'vi') return list;
  const map = getResourceMetaMap(lang);
  if (!map) return list;
  return list.map((r) => {
    const tr = map[r.slug];
    if (!tr) return r;
    return {
      ...r,
      title: tr.title || r.title,
      excerpt: tr.excerpt || r.excerpt,
      requirements: tr.requirements || r.requirements,
      license: tr.license || r.license,
    };
  });
}

export function localizeGuide(
  guide: Guide,
  lang: SupportedLanguage = getLanguage()
): Guide {
  if (lang === 'vi') return guide;
  const map = getGuidesTranslationMap(lang);
  const tr = map?.[guide.slug];
  if (!tr) return guide;
  return {
    ...guide,
    ...tr,
    // Always preserve canonical structural identifiers
    id: guide.id,
    slug: guide.slug,
    track: guide.track,
    version: guide.version,
    updatedAt: guide.updatedAt,
    tools: guide.tools,
    relatedResourceSlugs: guide.relatedResourceSlugs,
    isFlagship: guide.isFlagship,
    supportsClassroomMode: guide.supportsClassroomMode,
    projectPrefix: guide.projectPrefix,
  };
}

export function getLocalizedGuides(
  list: Guide[],
  lang: SupportedLanguage = getLanguage()
): Guide[] {
  if (lang === 'vi') return list;
  return list.map((g) => localizeGuide(g, lang));
}
