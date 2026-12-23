import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Filter,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  RotateCcw,
  SlidersHorizontal,
  X,
  Check,
  Sparkles,
  Building2,
  GraduationCap,
  MapPin,
  Globe2,
  Users,
  Link2,
  Wrench,
  BookOpen,
} from 'lucide-react';
import {
  TechCompanyCard,
  formatTechCity,
  formatTechCompanyType,
  formatTechSize,
} from '../components/TechCompanyCard';
import { techCompanyCategories } from '../data/tech-companies/categories';
import { KEEP_SCROLL_STATE } from '../components/ScrollManager';
import { GUIDE_COUNT, RESOURCE_COUNT } from 'virtual:vne-stats';
import { companyList, companySearch, requireData, useLazyData } from '../utils/lazyData';
import { useSEO } from '../utils/useSEO';
import { matchTechCompany, summaryToSearchEntry } from '../utils/techCompanySearch';
import type { TechCompanySummary } from '../types/pageData';
import {
  TechCompanyCity,
  TechCompanySize,
  TechCompanyType,
} from '../types';
import { useTranslation, SITE_ORIGIN } from '../core/i18n';

const CITY_OPTIONS: TechCompanyCity[] = ['TP.HCM', 'Hà Nội', 'Đà Nẵng', 'Toàn quốc'];
const TYPE_OPTIONS: TechCompanyType[] = [
  'Tech Corporation',
  'Product & Startup',
  'IT Services & Outsourcing',
  'Global Tech & R&D Center',
];
const SIZE_OPTIONS: TechCompanySize[] = [
  'Enterprise (1,000+)',
  'Large (200–1,000)',
  'Mid-size (50–200)',
  'Startup / Boutique (< 50)',
];
const SORT_OPTIONS = ['featured', 'name', 'oldest', 'size'] as const;
type SortKey = (typeof SORT_OPTIONS)[number];
type FlagKey = 'featured' | 'fresher';
type GroupKey = 'cat' | 'city' | 'type' | 'size' | FlagKey;

interface Filters {
  q: string;
  cat: string[];
  city: string[];
  type: string[];
  size: string[];
  featured: boolean;
  fresher: boolean;
}

const splitParam = (v: string | null) =>
  v
    ? v
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean)
    : [];

const sizeRank = (s: TechCompanySize) =>
  s === 'Enterprise (1,000+)'
    ? 0
    : s === 'Large (200–1,000)'
      ? 1
      : s === 'Mid-size (50–200)'
        ? 2
        : 3;

function companyHasCategory(c: TechCompanySummary, catSlug: string): boolean {
  return (
    c.categorySlug === catSlug ||
    Boolean(c.secondaryCategories?.includes(catSlug as TechCompanySummary['categorySlug']))
  );
}

function matchesFilters(
  c: TechCompanySummary,
  filters: Filters,
  searchOk: boolean,
  skip?: GroupKey
): boolean {
  if (!searchOk) return false;
  if (skip !== 'cat' && filters.cat.length && !filters.cat.some((cat) => companyHasCategory(c, cat)))
    return false;
  if (
    skip !== 'city' &&
    filters.city.length &&
    !filters.city.some((city) => c.cities.includes(city as TechCompanyCity))
  )
    return false;
  if (skip !== 'type' && filters.type.length && !filters.type.includes(c.companyType)) return false;
  if (skip !== 'size' && filters.size.length && !filters.size.includes(c.companySize)) return false;
  if (skip !== 'featured' && filters.featured && !c.featured) return false;
  if (skip !== 'fresher' && filters.fresher && !c.hiringFreshers) return false;
  return true;
}

const CheckBox: React.FC<{ on: boolean }> = ({ on }) => (
  <span
    className={`w-3.5 h-3.5 border rounded flex items-center justify-center shrink-0 ${
      on ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white'
    }`}
  >
    {on && <Check className="w-2.5 h-2.5 stroke-[3]" />}
  </span>
);

const OptionRow: React.FC<{
  on: boolean;
  label: React.ReactNode;
  count: number;
  onClick: () => void;
  title?: string;
}> = ({ on, label, count, onClick, title }) => {
  const disabled = !on && count === 0;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      disabled={disabled}
      title={title}
      onClick={onClick}
      className={`w-full flex items-center gap-2 py-1 px-1.5 rounded text-left transition-colors ${
        on
          ? 'text-brand-600 font-bold bg-brand-50'
          : disabled
            ? 'text-slate-400 cursor-not-allowed'
            : 'text-ink-600 hover:bg-slate-50 hover:text-brand-600'
      }`}
    >
      <CheckBox on={on} />
      <span className="flex-1 min-w-0 truncate">{label}</span>
      <span className={`text-[10px] tabular-nums ${on ? 'text-brand-600' : 'text-ink-400'}`}>
        {count}
      </span>
    </button>
  );
};

const GroupTitle: React.FC<{
  title: string;
  selected?: number;
  onClear?: () => void;
  clearLabel: string;
}> = ({ title, selected, onClear, clearLabel }) => (
  <div className="flex items-center justify-between mb-2">
    <h4 className="text-xs font-bold uppercase text-ink-900">
      {title}
      {selected ? <span className="ml-1 text-brand-600">({selected})</span> : null}
    </h4>
    {selected && onClear ? (
      <button
        type="button"
        onClick={onClear}
        className="text-[10px] font-semibold text-ink-500 hover:text-brand-600"
      >
        {clearLabel}
      </button>
    ) : null}
  </div>
);

export const TechCompanyCatalogPage: React.FC = () => {
  const { lang, tx } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [showAllCats, setShowAllCats] = useState(false);
  const [copied, setCopied] = useState(false);
  const itemsPerPage = 24;
  const techCompanies = requireData(companyList, lang);

  const filters: Filters = useMemo(
    () => ({
      q: searchParams.get('q') || '',
      cat: splitParam(searchParams.get('cat')),
      city: splitParam(searchParams.get('city')),
      type: splitParam(searchParams.get('type')),
      size: splitParam(searchParams.get('size')),
      featured: searchParams.get('featured') === '1',
      fresher: searchParams.get('fresher') === '1',
    }),
    [searchParams]
  );

  const sortParam = searchParams.get('sort') as SortKey | null;
  const sortBy: SortKey =
    sortParam && SORT_OPTIONS.includes(sortParam) ? sortParam : 'featured';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  const [searchInput, setSearchInput] = useState(filters.q);
  useEffect(() => {
    setSearchInput(filters.q);
  }, [filters.q]);

  const updateParams = useCallback(
    (mutate: (p: URLSearchParams) => void, keepPage = false) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          mutate(next);
          if (!keepPage) next.delete('page');
          return next;
        },
        { replace: true, state: KEEP_SCROLL_STATE }
      );
    },
    [setSearchParams]
  );

  useEffect(() => {
    if (searchInput === filters.q) return;
    const id = window.setTimeout(() => {
      updateParams((p) => {
        if (searchInput.trim()) p.set('q', searchInput);
        else p.delete('q');
      });
    }, 300);
    return () => window.clearTimeout(id);
  }, [searchInput, filters.q, updateParams]);

  const toggleListValue = (key: 'cat' | 'city' | 'type' | 'size', value: string) =>
    updateParams((p) => {
      const cur = splitParam(p.get(key));
      const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
      if (next.length) p.set(key, next.join(','));
      else p.delete(key);
    });

  const toggleFlag = (key: FlagKey) =>
    updateParams((p) => {
      if (p.get(key) === '1') p.delete(key);
      else p.set(key, '1');
    });

  const setSort = (s: SortKey) =>
    updateParams((p) => {
      if (s === 'featured') p.delete('sort');
      else p.set('sort', s);
    });

  const setPage = (n: number) => {
    updateParams((p) => {
      if (n <= 1) p.delete('page');
      else p.set('page', String(n));
    }, true);
    window.scrollTo(0, 0);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setSearchParams(sortBy === 'featured' ? {} : { sort: sortBy }, { replace: true, state: KEEP_SCROLL_STATE });
  };

  // Gói tìm kiếm (3 ngôn ngữ) chỉ tải khi có từ khóa; trong lúc chờ thì tìm trên danh sách đang có
  const { data: searchEntries } = useLazyData(
    companySearch,
    lang,
    Boolean(searchInput.trim() || filters.q)
  );
  const searchMap = useMemo(() => {
    const entries = searchEntries ?? techCompanies.map(summaryToSearchEntry);
    return new Map(entries.map((entry) => [entry.id, matchTechCompany(entry, filters.q)]));
  }, [filters.q, searchEntries, techCompanies]);

  const filteredCompanies = useMemo(() => {
    const list = techCompanies.filter((c) =>
      matchesFilters(c, filters, Boolean(searchMap.get(c.id)))
    );
    const sorted = [...list];
    if (sortBy === 'name') {
      sorted.sort((a, b) =>
        a.name.localeCompare(
          b.name,
          lang === 'zh' ? 'zh-CN' : lang === 'en' ? 'en' : 'vi'
        )
      );
    } else if (sortBy === 'oldest') {
      sorted.sort((a, b) => (a.foundedYear || 2099) - (b.foundedYear || 2099));
    } else if (sortBy === 'size') {
      sorted.sort(
        (a, b) =>
          sizeRank(a.companySize) - sizeRank(b.companySize) ||
          a.name.localeCompare(
            b.name,
            lang === 'zh' ? 'zh-CN' : lang === 'en' ? 'en' : 'vi'
          )
      );
    } else {
      sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.id - b.id);
    }
    return sorted;
  }, [filters, searchMap, sortBy, lang, techCompanies]);

  const counts = useMemo(() => {
    const cat: Record<string, number> = {};
    const city: Record<string, number> = {};
    const type: Record<string, number> = {};
    const size: Record<string, number> = {};
    let featured = 0;
    let fresher = 0;

    for (const c of techCompanies) {
      const sOk = Boolean(searchMap.get(c.id));
      if (matchesFilters(c, filters, sOk, 'cat')) {
        const allCats = new Set<string>([c.categorySlug, ...(c.secondaryCategories || [])]);
        for (const k of allCats) {
          cat[k] = (cat[k] || 0) + 1;
        }
      }
      if (matchesFilters(c, filters, sOk, 'city')) {
        for (const k of c.cities) {
          city[k] = (city[k] || 0) + 1;
        }
      }
      if (matchesFilters(c, filters, sOk, 'type')) {
        type[c.companyType] = (type[c.companyType] || 0) + 1;
      }
      if (matchesFilters(c, filters, sOk, 'size')) {
        size[c.companySize] = (size[c.companySize] || 0) + 1;
      }
      if (matchesFilters(c, filters, sOk, 'featured') && c.featured) featured += 1;
      if (matchesFilters(c, filters, sOk, 'fresher') && c.hiringFreshers) fresher += 1;
    }

    return { cat, city, type, size, featured, fresher };
  }, [filters, searchMap, techCompanies]);

  const totalPages = Math.max(1, Math.ceil(filteredCompanies.length / itemsPerPage));
  const currentPage = Math.min(Math.max(1, Number.isNaN(pageParam) ? 1 : pageParam), totalPages);
  const paginatedCompanies = filteredCompanies.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const flagMeta: Record<
    FlagKey,
    { label: string; hint: string; icon: React.ReactNode }
  > = {
    featured: {
      label: tx({
        vi: 'Công ty tiêu biểu',
        en: 'Featured companies',
        zh: '重点推荐企业',
      }),
      hint: tx({
        vi: 'Các tập đoàn và doanh nghiệp công nghệ hàng đầu Việt Nam',
        en: 'Flagship technology leaders and unicorns in Vietnam',
        zh: '越南领先的大型科技集团与独角兽企业',
      }),
      icon: <Sparkles className="w-3 h-3 text-brand-600 shrink-0" />,
    },
    fresher: {
      label: tx({
        vi: 'Có tuyển Thực tập / Fresher',
        en: 'Hiring Interns / Freshers',
        zh: '开放校招 / 实习通道',
      }),
      hint: tx({
        vi: 'Có chương trình đào tạo và tuyển dụng kỹ sư trẻ / thực tập sinh',
        en: 'Runs regular internship, fresher, or bootcamp talent pipelines',
        zh: '常年面向高校毕业生开放实习或应届生培养计划',
      }),
      icon: <GraduationCap className="w-3 h-3 text-teal-600 shrink-0" />,
    },
  };

  const catLabel = (c: (typeof techCompanyCategories)[number], short = false) => {
    if (lang === 'zh') return short ? c.shortNameZh : c.nameZh;
    if (lang === 'en') return short ? c.shortNameEn : c.nameEn;
    return short ? c.shortName : c.name;
  };

  const catNameBySlug = (slug: string) => {
    const found = techCompanyCategories.find((c) => c.slug === slug);
    return found ? catLabel(found, true) : slug;
  };

  const activeChips = [
    ...(filters.q
      ? [
          {
            key: 'q',
            label: `"${filters.q}"`,
            onRemove: () => {
              setSearchInput('');
              updateParams((p) => p.delete('q'));
            },
          },
        ]
      : []),
    ...filters.cat.map((v) => ({
      key: `cat-${v}`,
      label: catNameBySlug(v),
      onRemove: () => toggleListValue('cat', v),
    })),
    ...filters.city.map((v) => ({
      key: `city-${v}`,
      label: formatTechCity(v as TechCompanyCity, lang),
      onRemove: () => toggleListValue('city', v),
    })),
    ...filters.type.map((v) => ({
      key: `type-${v}`,
      label: formatTechCompanyType(v as TechCompanyType, lang, true),
      onRemove: () => toggleListValue('type', v),
    })),
    ...filters.size.map((v) => ({
      key: `size-${v}`,
      label: formatTechSize(v as TechCompanySize, lang),
      onRemove: () => toggleListValue('size', v),
    })),
    ...(['featured', 'fresher'] as FlagKey[])
      .filter((k) => filters[k])
      .map((k) => ({
        key: k,
        label: flagMeta[k].label,
        onRemove: () => toggleFlag(k),
      })),
  ];
  const hasActiveFilters = activeChips.length > 0;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore clipboard error */
    }
  };

  const clearGroup = (key: 'cat' | 'city' | 'type' | 'size') =>
    updateParams((p) => p.delete(key));

  const visibleCats = showAllCats
    ? techCompanyCategories
    : techCompanyCategories.filter((c, i) => i < 7 || filters.cat.includes(c.slug));

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: tx({
          vi: `Sàn Công Ty Công Nghệ & Phần Mềm Việt Nam (${techCompanies.length})`,
          en: `Vietnam Technology & Software Companies Directory (${techCompanies.length})`,
          zh: `越南科技与软件企业目录 (${techCompanies.length})`,
        }),
        description: tx({
          vi: `Tổng hợp ${techCompanies.length} công ty công nghệ, phần mềm, Cloud, AI, Fintech, An ninh mạng và trung tâm R&D nổi tiếng tại Việt Nam kèm thông tin giải pháp và website chính thức.`,
          en: `Curated directory of ${techCompanies.length} leading Vietnamese software outsourcing, enterprise SaaS, Cloud, AI, Fintech, Cybersecurity, and global R&D companies.`,
          zh: `精选 ${techCompanies.length} 家越南知名软件外包、企业 SaaS、云计算、AI、金融科技、网络安全及跨国研发中心资料与官网直链。`,
        }),
        url: `${SITE_ORIGIN}/san-cong-ty`,
        numberOfItems: techCompanies.length,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' }),
            item: `${SITE_ORIGIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: tx({
              vi: 'Sàn Công Ty Công Nghệ',
              en: 'Vietnam Tech Hub',
              zh: '越南科技企业目录',
            }),
            item: `${SITE_ORIGIN}/san-cong-ty`,
          },
        ],
      },
    ],
    [lang]
  );

  useSEO({
    title: tx({
      vi: `Sàn Công Ty Công Nghệ Việt Nam (${techCompanies.length} Công Ty Phần Mềm & Giải Pháp IT)`,
      en: `Vietnam Tech Hub (${techCompanies.length} Software, AI, Fintech & R&D Companies)`,
      zh: `越南科技企业目录 (${techCompanies.length} 家软件、AI、金融科技与研发中心)`,
    }),
    description: tx({
      vi: `Tra cứu ${techCompanies.length} công ty công nghệ, gia công phần mềm, SaaS doanh nghiệp, Cloud, AI, Fintech, bảo mật mạng và trung tâm R&D nổi tiếng tại Việt Nam kèm giới thiệu và website chính thức.`,
      en: `Explore ${techCompanies.length} top technology, software engineering, enterprise SaaS, Cloud, AI, Fintech, cybersecurity, and global R&D centers in Vietnam.`,
      zh: `按行业、城市、规模与校招通道检索 ${techCompanies.length} 家越南领先科技公司、软件外包企业、AI 实验室与跨国研发中心。`,
    }),
    canonicalUrl: `${SITE_ORIGIN}/san-cong-ty`,
    jsonLdSchemas: jsonLd,
  });

  const clearText = tx({ vi: 'Bỏ chọn', en: 'Clear', zh: '清除' });

  const FilterSidebar = (
    <div className="space-y-5 text-ink-800">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2 font-extrabold text-xs uppercase tracking-wider text-ink-900">
          <Filter className="w-4 h-4 text-brand-600" />
          <span>{tx({ vi: 'BỘ LỌC DOANH NGHIỆP', en: 'COMPANY FILTERS', zh: '企业筛选器' })}</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-[10px] font-bold text-rose-600 hover:underline"
          >
            {tx({ vi: 'Xóa tất cả', en: 'Reset all', zh: '全部重置' })}
          </button>
        )}
      </div>

      {/* Quick flags */}
      <div>
        <GroupTitle
          title={tx({ vi: 'Ưu Tiên Chọn Lọc', en: 'Highlights', zh: '重点筛选' })}
          clearLabel={clearText}
        />
        <div className="space-y-1 text-xs">
          {(['featured', 'fresher'] as FlagKey[]).map((k) => (
            <OptionRow
              key={k}
              on={filters[k]}
              count={counts[k]}
              onClick={() => toggleFlag(k)}
              title={flagMeta[k].hint}
              label={
                <span className="inline-flex items-center gap-1.5">
                  {flagMeta[k].icon}
                  {flagMeta[k].label}
                </span>
              }
            />
          ))}
        </div>
      </div>

      {/* Category */}
      <div className="pt-3 border-t border-slate-200">
        <GroupTitle
          title={tx({ vi: 'Lĩnh Vực Công Nghệ', en: 'Tech Domain', zh: '核心技术领域' })}
          selected={filters.cat.length}
          onClear={() => clearGroup('cat')}
          clearLabel={clearText}
        />
        <div className="space-y-1 text-xs">
          {visibleCats.map((c) => (
            <OptionRow
              key={c.id}
              on={filters.cat.includes(c.slug)}
              count={counts.cat[c.slug] || 0}
              onClick={() => toggleListValue('cat', c.slug)}
              title={catLabel(c)}
              label={catLabel(c)}
            />
          ))}
          {techCompanyCategories.length > 7 && (
            <button
              type="button"
              onClick={() => setShowAllCats((v) => !v)}
              className="w-full flex items-center gap-1 px-1.5 py-1 text-[11px] font-semibold text-brand-600 hover:underline"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showAllCats ? 'rotate-180' : ''}`}
              />
              {showAllCats
                ? tx({ vi: 'Thu gọn', en: 'Show less', zh: '收起' })
                : tx({
                    vi: `Xem đủ ${techCompanyCategories.length} lĩnh vực`,
                    en: `Show all ${techCompanyCategories.length} domains`,
                    zh: `查看全部 ${techCompanyCategories.length} 个领域`,
                  })}
            </button>
          )}
        </div>
      </div>

      {/* City */}
      <div className="pt-3 border-t border-slate-200">
        <GroupTitle
          title={tx({ vi: 'Địa Điểm Hoạt Động', en: 'City / Hub', zh: '办公城市' })}
          selected={filters.city.length}
          onClear={() => clearGroup('city')}
          clearLabel={clearText}
        />
        <div className="space-y-1 text-xs">
          {CITY_OPTIONS.map((c) => (
            <OptionRow
              key={c}
              on={filters.city.includes(c)}
              count={counts.city[c] || 0}
              onClick={() => toggleListValue('city', c)}
              label={
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                  {formatTechCity(c, lang)}
                </span>
              }
            />
          ))}
        </div>
      </div>

      {/* Company Type */}
      <div className="pt-3 border-t border-slate-200">
        <GroupTitle
          title={tx({ vi: 'Mô Hình Công Ty', en: 'Company Type', zh: '企业类型' })}
          selected={filters.type.length}
          onClear={() => clearGroup('type')}
          clearLabel={clearText}
        />
        <div className="space-y-1 text-xs">
          {TYPE_OPTIONS.map((tOpt) => (
            <OptionRow
              key={tOpt}
              on={filters.type.includes(tOpt)}
              count={counts.type[tOpt] || 0}
              onClick={() => toggleListValue('type', tOpt)}
              label={formatTechCompanyType(tOpt, lang, false)}
            />
          ))}
        </div>
      </div>

      {/* Company Size */}
      <div className="pt-3 border-t border-slate-200">
        <GroupTitle
          title={tx({ vi: 'Quy Mô Nhân Sự', en: 'Company Size', zh: '企业规模' })}
          selected={filters.size.length}
          onClear={() => clearGroup('size')}
          clearLabel={clearText}
        />
        <div className="space-y-1 text-xs">
          {SIZE_OPTIONS.map((s) => (
            <OptionRow
              key={s}
              on={filters.size.includes(s)}
              count={counts.size[s] || 0}
              onClick={() => toggleListValue('size', s)}
              label={
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3 h-3 text-ink-400 shrink-0" />
                  {formatTechSize(s, lang)}
                </span>
              }
            />
          ))}
        </div>
      </div>

      {/* Cross-links to sibling hubs */}
      <div className="pt-4 border-t border-slate-200 space-y-2.5">
        <Link
          to="/tai-nguyen"
          className="block p-3 rounded-xl bg-gradient-to-br from-brand-800 to-brand-600 text-white shadow-xs hover:opacity-95 transition-opacity space-y-1"
        >
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-sky-200" />
              <span>
                {tx({
                  vi: `Sàn Công Cụ Số (${RESOURCE_COUNT})`,
                  en: `Digital Tool Mall (${RESOURCE_COUNT})`,
                  zh: `数字工具商城 (${RESOURCE_COUNT})`,
                })}
              </span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-white" />
          </div>
          <p className="text-[11px] text-slate-100 leading-snug">
            {tx({
              vi: 'Khám phá hơn 1.100 công cụ mã nguồn mở về AI, DevOps, dữ liệu và tự động hóa.',
              en: 'Explore 1,100+ curated open-source tools for AI, DevOps, data, and workflows.',
              zh: '探索 1,100 余款涵盖 AI、DevOps、数据与自动化的精选开源工具。',
            })}
          </p>
        </Link>
        <Link
          to="/huong-dan"
          className="block p-3 rounded-xl bg-gradient-to-br from-slate-800 to-indigo-700 text-white shadow-xs hover:opacity-95 transition-opacity space-y-1"
        >
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {tx({
                  vi: `Hướng Dẫn Thực Hành (${GUIDE_COUNT})`,
                  en: `Practice Guides (${GUIDE_COUNT})`,
                  zh: `实战操作指南 (${GUIDE_COUNT})`,
                })}
              </span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-white" />
          </div>
          <p className="text-[11px] text-slate-200 leading-snug">
            {tx({
              vi: 'Quy trình thực hành từng bước với AI Agent, Docker và phát triển phần mềm.',
              en: 'Step-by-step hands-on guides for AI Agents, Docker, and modern engineering.',
              zh: '面向 AI Agent、Docker 与现代软件工程的分步实战指南。',
            })}
          </p>
        </Link>
      </div>
    </div>
  );

  const sortLabels: Record<SortKey, string> = {
    featured: tx({ vi: 'Tiêu biểu trước', en: 'Featured first', zh: '重点推荐' }),
    name: tx({ vi: 'Tên A–Z', en: 'Name A–Z', zh: '名称 A–Z' }),
    oldest: tx({ vi: 'Lâu đời nhất', en: 'Oldest first', zh: '成立最早' }),
    size: tx({ vi: 'Quy mô lớn nhất', en: 'Largest first', zh: '规模最大' }),
  };

  const popularKeywords = ['FPT', 'Viettel', 'VNG', 'MISA', 'MoMo', 'Rikkeisoft', 'Bosch', 'VinAI'];

  return (
    <div className="bg-surface-100 min-h-screen pb-16 text-ink-900">
      {/* Top Hero Banner */}
      <div className="bg-white border-b border-slate-200/90 py-5 sm:py-7 shadow-xs">
        <div className="w-full px-4 sm:px-6 lg:px-10">
          <nav className="flex items-center gap-1.5 text-xs text-ink-500 mb-3" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-brand-600 transition-colors">
              {tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' })}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-ink-900">
              {tx({
                vi: 'Sàn Công Ty Công Nghệ Việt Nam',
                en: 'Vietnam Tech Companies Hub',
                zh: '越南科技企业目录',
              })}
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-[11px] font-bold mb-2">
                <Building2 className="w-3.5 h-3.5" />
                <span>
                  {tx({
                    vi: `${techCompanies.length} Công Ty Công Nghệ • ${techCompanyCategories.length} Nhóm Lĩnh Vực`,
                    en: `${techCompanies.length} Verified Tech Companies • ${techCompanyCategories.length} Tech Domains`,
                    zh: `${techCompanies.length} 家精选科技企业 • ${techCompanyCategories.length} 大技术领域`,
                  })}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-ink-900 tracking-tight">
                {tx({
                  vi: 'Sàn Công Ty Công Nghệ, Phần Mềm & Giải Pháp IT Việt Nam',
                  en: 'Vietnam Technology, Software & IT Solutions Directory',
                  zh: '越南科技、软件与 IT 解决方案企业目录',
                })}
              </h1>
              <p className="text-xs sm:text-sm text-ink-600 mt-1.5 leading-relaxed">
                {tx({
                  vi: 'Tổng hợp các tập đoàn công nghệ, công ty gia công phần mềm, nền tảng SaaS, Cloud, AI, Fintech, an ninh mạng, bán dẫn và trung tâm R&D hàng đầu tại Việt Nam — kèm giới thiệu năng lực, định hướng nghề nghiệp và website chính thức.',
                  en: 'Curated directory of Vietnam’s leading tech corporations, software outsourcing providers, SaaS builders, Cloud, AI, Fintech, cybersecurity, semiconductor, and global R&D centers — with capability profiles and official links.',
                  zh: '系统梳理越南头部科技集团、软件外包服务商、SaaS 企业、云计算、AI、金融科技、网络安全、半导体及跨国研发中心，提供核心能力简介、校招通道与官网直链。',
                })}
              </p>
            </div>

            {/* Search input */}
            <div className="w-full lg:w-[380px] shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-ink-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={tx({
                    vi: 'Tìm tên công ty, giải pháp, công nghệ, TP...',
                    en: 'Search company, tech stack, solution, city...',
                    zh: '搜索企业名称、技术栈、解决方案、城市...',
                  })}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-brand-600 focus:ring-2 focus:ring-brand-100 text-xs sm:text-sm text-ink-900 placeholder:text-ink-400 outline-none transition-all"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      updateParams((p) => p.delete('q'));
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-400 hover:text-ink-700"
                    aria-label={tx({ vi: 'Xóa tìm kiếm', en: 'Clear search', zh: '清除搜索' })}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px] text-ink-500">
                <span className="font-semibold">
                  {tx({ vi: 'Phổ biến:', en: 'Popular:', zh: '热门搜索:' })}
                </span>
                {popularKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => setSearchInput(kw)}
                    className="px-2 py-0.5 rounded-full bg-slate-100 hover:bg-brand-50 hover:text-brand-700 font-medium transition-colors"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick horizontal specialty pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-4 mt-4 border-t border-slate-100 no-scrollbar">
            <button
              type="button"
              onClick={() => clearGroup('cat')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border ${
                filters.cat.length === 0
                  ? 'bg-ink-900 text-white border-ink-900'
                  : 'bg-white text-ink-700 border-slate-200 hover:border-brand-400 hover:text-brand-700'
              }`}
            >
              {tx({
                vi: `Tất cả (${techCompanies.length})`,
                en: `All (${techCompanies.length})`,
                zh: `全部 (${techCompanies.length})`,
              })}
            </button>
            {techCompanyCategories.map((c) => {
              const active = filters.cat.includes(c.slug);
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => toggleListValue('cat', c.slug)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors border ${
                    active
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-ink-700 border-slate-200 hover:border-brand-400 hover:text-brand-700'
                  }`}
                >
                  {catLabel(c, true)}
                  <span className={`ml-1 text-[10px] ${active ? 'text-brand-100' : 'text-ink-400'}`}>
                    {counts.cat[c.slug] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="w-full px-4 sm:px-6 lg:px-10 pt-6">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Desktop Left Facet Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-soft sticky top-24">
            {FilterSidebar}
          </aside>

          {/* Right Results Area */}
          <div className="flex-1 min-w-0 [overflow-anchor:none] w-full space-y-4">
            {/* Sort & Mobile Filter Toolbar */}
            <div className="bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-ink-800 hover:bg-slate-50"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-brand-600" />
                  <span>{tx({ vi: 'Bộ lọc', en: 'Filters', zh: '筛选' })}</span>
                  {activeChips.length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-brand-600 text-white text-[10px]">
                      {activeChips.length}
                    </span>
                  )}
                </button>
                <p className="text-xs text-ink-600">
                  {tx({ vi: 'Hiển thị ', en: 'Showing ', zh: '显示 ' })}
                  <strong className="text-ink-900 tabular-nums">{filteredCompanies.length}</strong>
                  {tx({
                    vi: ` / ${techCompanies.length} công ty`,
                    en: ` of ${techCompanies.length} companies`,
                    zh: ` / ${techCompanies.length} 家企业`,
                  })}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-[11px]">
                  {SORT_OPTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSort(s)}
                      className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                        sortBy === s
                          ? 'bg-white text-brand-700 shadow-2xs'
                          : 'text-ink-600 hover:text-ink-900'
                      }`}
                    >
                      {sortLabels[s]}
                    </button>
                  ))}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={copyLink}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-brand-400 text-[11px] font-semibold text-ink-700 hover:text-brand-700 bg-white transition-colors"
                    title={tx({
                      vi: 'Sao chép đường dẫn bộ lọc',
                      en: 'Copy filtered link',
                      zh: '复制当前筛选链接',
                    })}
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>
                      {copied
                        ? tx({ vi: 'Đã chép!', en: 'Copied!', zh: '已复制!' })
                        : tx({ vi: 'Chia sẻ', en: 'Share', zh: '分享' })}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-1.5">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-[11px] font-bold hover:bg-brand-100 transition-colors"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{tx({ vi: 'Xóa bộ lọc', en: 'Clear all', zh: '清除筛选' })}</span>
                </button>
              </div>
            )}

            {/* Grid of Tech Company Cards */}
            {paginatedCompanies.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {paginatedCompanies.map((company) => (
                  <TechCompanyCard key={company.id} company={company} />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
                <Globe2 className="w-10 h-10 text-slate-300 mx-auto" />
                <h3 className="text-base font-extrabold text-ink-900">
                  {tx({
                    vi: 'Không tìm thấy công ty phù hợp',
                    en: 'No matching companies found',
                    zh: '未找到匹配的科技企业',
                  })}
                </h3>
                <p className="text-xs text-ink-500 max-w-md mx-auto">
                  {tx({
                    vi: 'Hãy thử đổi từ khóa tìm kiếm hoặc bỏ bớt một số bộ lọc ở cột bên trái.',
                    en: 'Try broadening your search keywords or resetting some filters.',
                    zh: '请尝试更换搜索关键词或重置左侧的部分筛选条件。',
                  })}
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {tx({ vi: 'Đặt lại tất cả bộ lọc', en: 'Reset all filters', zh: '重置全部筛选' })}
                  </span>
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (() => {
              const pageItems: (number | 'ellipsis-left' | 'ellipsis-right')[] = [];
              if (totalPages <= 9) {
                for (let p = 1; p <= totalPages; p += 1) pageItems.push(p);
              } else {
                pageItems.push(1);
                const start = Math.max(2, currentPage - 2);
                const end = Math.min(totalPages - 1, currentPage + 2);
                if (start > 2) pageItems.push('ellipsis-left');
                for (let p = start; p <= end; p += 1) pageItems.push(p);
                if (end < totalPages - 1) pageItems.push('ellipsis-right');
                pageItems.push(totalPages);
              }
              return (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-4">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage(currentPage - 1)}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-ink-700 hover:border-brand-500 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {pageItems.map((item) =>
                    typeof item === 'number' ? (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setPage(item)}
                        className={`min-w-[36px] h-9 px-2.5 rounded-lg text-xs font-bold border transition-colors ${
                          item === currentPage
                            ? 'bg-brand-600 text-white border-brand-600'
                            : 'bg-white text-ink-700 border-slate-200 hover:border-brand-400'
                        }`}
                      >
                        {item}
                      </button>
                    ) : (
                      <span
                        key={item}
                        className="px-1.5 text-xs font-bold text-ink-400 select-none"
                        aria-hidden="true"
                      >
                        …
                      </span>
                    )
                  )}
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage(currentPage + 1)}
                    className="p-2 rounded-lg border border-slate-200 bg-white text-ink-700 hover:border-brand-500 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink-900/50 backdrop-blur-xs lg:hidden flex"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-extrabold text-sm text-ink-900">
                {tx({ vi: 'Lọc Công Ty Công Nghệ', en: 'Filter Tech Companies', zh: '筛选科技企业' })}
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-ink-600"
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterSidebar}
          </div>
        </div>
      )}
    </div>
  );
};
