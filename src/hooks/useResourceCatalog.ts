import { useState, useMemo, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { KEEP_SCROLL_STATE } from '../components/ScrollManager';
import { resources } from '../data/resources';
import { categories } from '../data/categories';
import {
  EnrichedResource,
  getEnrichedResources,
  PlatformKey,
  LanguageKey,
  LicenseGroupKey,
  HardwareKey,
  SubTagKey,
  ActivityKey,
  UseCaseKey,
  USE_CASE_OPTIONS,
  PLATFORM_OPTIONS,
  LANGUAGE_KEYS,
  LICENSE_OPTIONS,
  HARDWARE_OPTIONS,
  SUBTAG_OPTIONS,
  ACTIVITY_OPTIONS,
  matchesActivity,
} from '../utils/facetExtractor';
import { DomainKey, DOMAIN_OPTIONS } from '../utils/domainClassifier';
import { scoreEnrichedResource } from '../utils/search';
import { shortLicense } from '../utils/license';
import { useTranslation, localizeResource, getLocaleCode } from '../core/i18n';

export type SortMode = 'relevance' | 'stars' | 'updated' | 'latest' | 'name';
export type ViewMode = 'grid' | 'list';

export interface CatalogFilterState {
  q: string;
  domain: DomainKey | '';
  category: string; // category name or ''
  platforms: PlatformKey[];
  languages: LanguageKey[];
  licenses: LicenseGroupKey[];
  hardware: HardwareKey | '';
  subTags: SubTagKey[];
  activity: ActivityKey | '';
  useCases: UseCaseKey[];
  minStars: number;
  sort: SortMode;
  view: ViewMode;
  perPage: 20 | 40 | 60;
  page: number;
}

export interface QuickPreset {
  id: string;
  label: string;
  description: string;
  apply: Partial<CatalogFilterState>;
}

export const QUICK_PRESETS: QuickPreset[] = [
  {
    id: 'no-install',
    label: 'Dùng ngay trên Web',
    description: 'Chạy thẳng trình duyệt, không cần cài đặt',
    apply: { platforms: ['web'], hardware: 'light', subTags: [] },
  },
  {
    id: 'office-pdf',
    label: 'Văn phòng & PDF/OCR',
    description: 'Chuyển đổi Word, Excel, OCR, PDF',
    apply: { subTags: ['pdf-ocr'], platforms: [], hardware: '' },
  },
  {
    id: 'academic',
    label: 'Nghiên cứu & Học thuật',
    description: 'Zotero, LaTeX, trích dẫn, kinh tế lượng',
    apply: { subTags: ['academic'], platforms: [], hardware: '' },
  },
  {
    id: 'offline-ai',
    label: 'AI Offline bảo mật',
    description: 'Chạy cục bộ trên máy, bảo mật dữ liệu',
    apply: { subTags: ['local-offline', 'ai-llm'], platforms: [], hardware: '' },
  },
  {
    id: 'self-hosted',
    label: 'Self-host Docker',
    description: 'Triển khai máy chủ nội bộ qua Docker',
    apply: { platforms: ['docker'], subTags: [], hardware: '' },
  },
  {
    id: 'business-safe',
    label: 'An toàn cho doanh nghiệp',
    description: 'Giấy phép tự do thương mại, còn cập nhật trong 6 tháng',
    apply: { licenses: ['permissive'], activity: '6m', platforms: [], subTags: [], hardware: '' },
  },
  {
    id: 'top-coding',
    label: 'Coding Agent nổi bật',
    description: 'Trợ lý lập trình AI được đánh giá cao',
    apply: { category: 'Coding agent và cách làm dự án', minStars: 10000, platforms: [] },
  },
];

function parseList<T extends string>(raw: string | null, validKeys: readonly T[]): T[] {
  if (!raw) return [];
  const validSet = new Set<string>(validKeys);
  return Array.from(
    new Set(
      raw
        .split(',')
        .map((s) => s.trim())
        .filter((s): s is T => validSet.has(s))
    )
  );
}

function resolveCategoryName(raw: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  const byName = categories.find((c) => c.name.toLowerCase() === trimmed.toLowerCase());
  if (byName) return byName.name;
  const bySlug = categories.find((c) => c.slug === trimmed || c.id === trimmed);
  return bySlug ? bySlug.name : '';
}

export interface UseResourceCatalogOptions {
  lockedCategoryName?: string;
  lockedDomainKey?: DomainKey;
}

export function useResourceCatalog(options: UseResourceCatalogOptions = {}) {
  const { lockedCategoryName, lockedDomainKey } = options;
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang, dataRev } = useTranslation();

  const baseEnrichedAll = useMemo(() => getEnrichedResources(resources), []);
  const enrichedAll = useMemo(() => {
    if (lang === 'vi') return baseEnrichedAll;
    return baseEnrichedAll.map((item) => {
      const loc = localizeResource(item.resource, lang);
      return {
        ...item,
        resource: loc,
        licenseShort: shortLicense(loc.license, lang),
      };
    });
  }, [baseEnrichedAll, lang, dataRev]);

  // Parse state from URLSearchParams
  const state = useMemo<CatalogFilterState>(() => {
    const q = searchParams.get('q') || '';
    const domainRaw = searchParams.get('domain') as DomainKey | null;
    const domain: DomainKey | '' =
      lockedDomainKey ||
      (domainRaw && DOMAIN_OPTIONS.some((d) => d.key === domainRaw) ? domainRaw : '');
    const category = lockedCategoryName || resolveCategoryName(searchParams.get('cat') || searchParams.get('category'));
    const platforms = parseList<PlatformKey>(
      searchParams.get('plat'),
      PLATFORM_OPTIONS.map((o) => o.key)
    );
    // Tương thích URL cũ: lang=nodejs, lic=other
    const langRaw = (searchParams.get('lang') || '').replace(/\bnodejs\b/g, 'typescript,javascript');
    const languages = parseList<LanguageKey>(langRaw, LANGUAGE_KEYS);
    const licRaw = (searchParams.get('lic') || '').replace(/\bother\b/g, 'content,restricted,unknown');
    const licenses = parseList<LicenseGroupKey>(
      licRaw,
      LICENSE_OPTIONS.map((o) => o.key)
    );
    const actRaw = searchParams.get('act') as ActivityKey | null;
    const activity: ActivityKey | '' =
      actRaw && ACTIVITY_OPTIONS.some((o) => o.key === actRaw) ? actRaw : '';
    const hwRaw = searchParams.get('hw') as HardwareKey | null;
    const hardware: HardwareKey | '' =
      hwRaw && HARDWARE_OPTIONS.some((o) => o.key === hwRaw) ? hwRaw : '';
    const subTags = parseList<SubTagKey>(
      searchParams.get('tag'),
      SUBTAG_OPTIONS.map((o) => o.key)
    );

    const useCases = parseList<UseCaseKey>(
      searchParams.get('uc'),
      USE_CASE_OPTIONS.map((o) => o.key)
    );

    const starsRaw = parseInt(searchParams.get('stars') || '0', 10);
    const minStars = Number.isFinite(starsRaw) && starsRaw > 0 ? starsRaw : 0;

    const sortRaw = searchParams.get('sort') as SortMode | null;
    const defaultSort: SortMode = q.trim() ? 'relevance' : 'stars';
    const sort: SortMode =
      sortRaw && ['relevance', 'stars', 'updated', 'latest', 'name'].includes(sortRaw)
        ? sortRaw === 'relevance' && !q.trim()
          ? 'stars'
          : sortRaw
        : defaultSort;

    const viewRaw = searchParams.get('view');
    const view: ViewMode = viewRaw === 'list' ? 'list' : 'grid';

    const perPageRaw = parseInt(searchParams.get('perPage') || '20', 10);
    const perPage: 20 | 40 | 60 = perPageRaw === 40 ? 40 : perPageRaw === 60 ? 60 : 20;

    const pageRaw = parseInt(searchParams.get('page') || '1', 10);
    const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? pageRaw : 1;

    return {
      q,
      domain,
      category,
      platforms,
      languages,
      licenses,
      hardware,
      subTags,
      activity,
      useCases,
      minStars,
      sort,
      view,
      perPage,
      page,
    };
  }, [searchParams, lockedCategoryName, lockedDomainKey]);

  // Helper to update URL search params cleanly
  const updateState = useCallback(
    (patch: Partial<CatalogFilterState>, resetPage = true, replace = false) => {
      const next: CatalogFilterState = {
        ...state,
        ...patch,
        page: resetPage ? 1 : patch.page ?? state.page,
      };

      const params = new URLSearchParams();
      if (next.q.trim()) params.set('q', next.q.trim());
      if (!lockedDomainKey && next.domain) params.set('domain', next.domain);
      if (!lockedCategoryName && next.category) {
        const catObj = categories.find((c) => c.name === next.category);
        params.set('cat', catObj ? catObj.slug : next.category);
      }
      if (next.platforms.length > 0) params.set('plat', next.platforms.join(','));
      if (next.languages.length > 0) params.set('lang', next.languages.join(','));
      if (next.licenses.length > 0) params.set('lic', next.licenses.join(','));
      if (next.hardware) params.set('hw', next.hardware);
      if (next.subTags.length > 0) params.set('tag', next.subTags.join(','));
      if (next.activity) params.set('act', next.activity);
      if (next.useCases.length > 0) params.set('uc', next.useCases.join(','));
      if (next.minStars > 0) params.set('stars', String(next.minStars));

      const defaultSort: SortMode = next.q.trim() ? 'relevance' : 'stars';
      if (next.sort && next.sort !== defaultSort) params.set('sort', next.sort);
      if (next.view !== 'grid') params.set('view', next.view);
      if (next.perPage !== 20) params.set('perPage', String(next.perPage));
      if (next.page > 1) params.set('page', String(next.page));

      setSearchParams(params, { replace, state: KEEP_SCROLL_STATE });
    },
    [state, lockedCategoryName, lockedDomainKey, setSearchParams]
  );

  const toggleArrayItem = useCallback(
    <K extends keyof Pick<CatalogFilterState, 'platforms' | 'languages' | 'licenses' | 'subTags' | 'useCases'>>(
      key: K,
      value: CatalogFilterState[K][number]
    ) => {
      const current = state[key] as string[];
      const exists = current.includes(value);
      const updated = exists ? current.filter((v) => v !== value) : [...current, value];
      updateState({ [key]: updated } as Partial<CatalogFilterState>);
    },
    [state, updateState]
  );

  const clearAllFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (state.view !== 'grid') params.set('view', state.view);
    if (state.perPage !== 20) params.set('perPage', String(state.perPage));
    setSearchParams(params, { state: KEEP_SCROLL_STATE });
  }, [state.view, state.perPage, setSearchParams]);

  const applyPreset = useCallback(
    (preset: QuickPreset) => {
      updateState({
        q: '',
        domain: lockedDomainKey || preset.apply.domain || '',
        category: lockedCategoryName || preset.apply.category || '',
        platforms: preset.apply.platforms || [],
        languages: preset.apply.languages || [],
        licenses: preset.apply.licenses || [],
        hardware: preset.apply.hardware || '',
        subTags: preset.apply.subTags || [],
        activity: preset.apply.activity || '',
        useCases: [],
        minStars: preset.apply.minStars || 0,
      });
    },
    [lockedCategoryName, lockedDomainKey, updateState]
  );

  // Core matching predicate (ignoring one optional facet key for dynamic counts)
  const matchesExcept = useCallback(
    (
      item: EnrichedResource,
      ignore?:
        | 'domain'
        | 'category'
        | 'platforms'
        | 'languages'
        | 'licenses'
        | 'hardware'
        | 'subTags'
        | 'activity'
        | 'useCases'
        | 'minStars'
    ): boolean => {
      const r = item.resource;
      if (ignore !== 'domain' && state.domain) {
        if (!item.domains.includes(state.domain)) return false;
      }
      if (ignore !== 'category' && state.category) {
        if (r.category.toLowerCase() !== state.category.toLowerCase()) return false;
      }
      if (ignore !== 'platforms' && state.platforms.length > 0) {
        if (!state.platforms.some((p) => item.platforms.includes(p))) return false;
      }
      if (ignore !== 'languages' && state.languages.length > 0) {
        if (!state.languages.includes(item.language)) return false;
      }
      if (ignore !== 'licenses' && state.licenses.length > 0) {
        if (!state.licenses.includes(item.licenseGroup)) return false;
      }
      if (ignore !== 'hardware' && state.hardware) {
        if (item.hardware !== state.hardware) return false;
      }
      if (ignore !== 'subTags' && state.subTags.length > 0) {
        if (!state.subTags.some((t) => item.subTags.includes(t))) return false;
      }
      if (ignore !== 'activity' && state.activity) {
        if (!matchesActivity(item, state.activity)) return false;
      }
      if (ignore !== 'useCases' && state.useCases.length > 0) {
        if (!state.useCases.some((u) => item.useCases.includes(u))) return false;
      }
      if (ignore !== 'minStars' && state.minStars > 0) {
        if (!r.stars || r.stars < state.minStars) return false;
      }
      return true;
    },
    [state]
  );

  // Score search query once per item
  const queryScores = useMemo(() => {
    const map = new Map<number, number>();
    const trimmed = state.q.trim();
    if (!trimmed) return map;
    for (const item of enrichedAll) {
      const score = scoreEnrichedResource(item, trimmed);
      if (score > 0) map.set(item.resource.id, score);
    }
    return map;
  }, [enrichedAll, state.q]);

  const queryMatchedPool = useMemo(() => {
    if (!state.q.trim()) return enrichedAll;
    return enrichedAll.filter((item) => queryScores.has(item.resource.id));
  }, [enrichedAll, queryScores, state.q]);

  // Final filtered & sorted items
  const filteredItems = useMemo(() => {
    const matched = queryMatchedPool.filter((item) => matchesExcept(item));
    return matched.sort((a, b) => {
      if (state.sort === 'relevance' && state.q.trim()) {
        const diff = (queryScores.get(b.resource.id) || 0) - (queryScores.get(a.resource.id) || 0);
        if (diff !== 0) return diff;
      }
      if (state.domain && state.sort === 'stars') {
        const aCore = a.coreDomains.includes(state.domain) ? 1 : 0;
        const bCore = b.coreDomains.includes(state.domain) ? 1 : 0;
        if (aCore !== bCore) return bCore - aCore;
      }
      if (state.sort === 'updated') {
        const cmp = (b.pushedAt || '').localeCompare(a.pushedAt || '');
        if (cmp !== 0) return cmp;
        return (b.resource.stars || 0) - (a.resource.stars || 0);
      }
      if (state.sort === 'latest') {
        const dateCmp = (b.resource.observed_at || '').localeCompare(a.resource.observed_at || '');
        if (dateCmp !== 0) return dateCmp;
        return b.resource.id - a.resource.id;
      }
      if (state.sort === 'name') {
        return a.resource.title.localeCompare(b.resource.title, getLocaleCode(lang));
      }
      // Default 'stars'
      return (b.resource.stars || 0) - (a.resource.stars || 0);
    });
  }, [queryMatchedPool, matchesExcept, state.sort, state.q, state.domain, queryScores]);

  // Dynamic facet counts (cross-filtered)
  const facetCounts = useMemo(() => {
    const domainCounts: Record<DomainKey, number> = {
      'tai-chinh-ke-toan-ngan-hang': 0,
      'marketing-ban-hang': 0,
      'thiet-ke-sang-tao': 0,
      'media-video-am-thanh': 0,
      'giao-duc-nghien-cuu': 0,
      'quan-tri-nhan-su-phap-ly': 0,
      'du-lieu-phan-tich': 0,
      'y-te-suc-khoe': 0,
      'lap-trinh-ai-it': 0,
      'logistics-chuoi-cung-ung-xnk': 0,
    };
    const categoryCounts: Record<string, number> = {};
    const platformCounts: Record<PlatformKey, number> = { web: 0, desktop: 0, docker: 0, cli: 0, mobile: 0, extension: 0 };
    const languageCounts: Record<LanguageKey, number> = {};
    const licenseCounts: Record<LicenseGroupKey, number> = {
      permissive: 0,
      'weak-copyleft': 0,
      copyleft: 0,
      content: 0,
      restricted: 0,
      unknown: 0,
    };
    const activityCounts: Record<ActivityKey, number> = { '30d': 0, '6m': 0, '1y': 0, stale: 0, archived: 0 };
    const hardwareCounts: Record<HardwareKey, number> = { light: 0, gpu: 0 };
    const useCaseCounts = Object.fromEntries(USE_CASE_OPTIONS.map((o) => [o.key, 0])) as Record<UseCaseKey, number>;
    const subTagCounts: Record<SubTagKey, number> = {
      'ai-llm': 0,
      'local-offline': 0,
      'pdf-ocr': 0,
      academic: 0,
      'rag-vector': 0,
      'data-bi': 0,
      'design-diagram': 0,
      'notes-pkm': 0,
      'audio-voice': 0,
      'video-media': 0,
      'devops-sec': 0,
      'no-code': 0,
    };

    for (const item of queryMatchedPool) {
      if (matchesExcept(item, 'domain')) {
        for (const d of item.domains) domainCounts[d]++;
      }
      if (matchesExcept(item, 'category')) {
        const cat = item.resource.category;
        categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      }
      if (matchesExcept(item, 'platforms')) {
        for (const p of item.platforms) platformCounts[p]++;
      }
      if (matchesExcept(item, 'languages') && item.language) {
        languageCounts[item.language] = (languageCounts[item.language] || 0) + 1;
      }
      if (matchesExcept(item, 'activity')) {
        for (const opt of ACTIVITY_OPTIONS) if (matchesActivity(item, opt.key)) activityCounts[opt.key]++;
      }
      if (matchesExcept(item, 'licenses')) {
        licenseCounts[item.licenseGroup]++;
      }
      if (matchesExcept(item, 'hardware')) {
        hardwareCounts[item.hardware]++;
      }
      if (matchesExcept(item, 'subTags')) {
        for (const t of item.subTags) subTagCounts[t]++;
      }
      if (item.useCases.length > 0 && matchesExcept(item, 'useCases')) {
        for (const u of item.useCases) useCaseCounts[u]++;
      }
    }

    return {
      totalAll: queryMatchedPool.filter((i) => matchesExcept(i, 'category')).length,
      totalDomainsAll: queryMatchedPool.filter((i) => matchesExcept(i, 'domain')).length,
      domains: domainCounts,
      category: categoryCounts,
      platforms: platformCounts,
      languages: languageCounts,
      licenses: licenseCounts,
      hardware: hardwareCounts,
      subTags: subTagCounts,
      activity: activityCounts,
      useCases: useCaseCounts,
    };
  }, [queryMatchedPool, matchesExcept]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / state.perPage));
  const safePage = Math.min(state.page, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * state.perPage;
    return filteredItems.slice(start, start + state.perPage);
  }, [filteredItems, safePage, state.perPage]);

  const activeFilterCount =
    (state.q.trim() ? 1 : 0) +
    (!lockedDomainKey && state.domain ? 1 : 0) +
    (!lockedCategoryName && state.category ? 1 : 0) +
    state.platforms.length +
    state.languages.length +
    state.licenses.length +
    (state.hardware ? 1 : 0) +
    state.subTags.length +
    (state.activity ? 1 : 0) +
    state.useCases.length +
    (state.minStars > 0 ? 1 : 0);

  // Compare list (up to 3 items) & Saved bookmarks (localStorage)
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('vibelab_saved_resources');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('vibelab_saved_resources', JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  const toggleCompare = useCallback((id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }, []);

  const toggleSave = useCallback((id: number) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const compareItems = useMemo(
    () => enrichedAll.filter((e) => compareIds.includes(e.resource.id)),
    [enrichedAll, compareIds]
  );

  return {
    state: { ...state, page: safePage },
    updateState,
    toggleArrayItem,
    clearAllFilters,
    applyPreset,
    filteredItems,
    paginatedItems,
    totalPages,
    facetCounts,
    activeFilterCount,
    compareIds,
    compareItems,
    toggleCompare,
    clearCompare: () => setCompareIds([]),
    savedIds,
    toggleSave,
  };
}
