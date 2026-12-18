import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Filter,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Star,
  Check,
  Monitor,
  Code2,
  Scale,
  Cpu,
  Tags,
  Activity,
} from 'lucide-react';
import { categories } from '../../data/categories';
import {
  PLATFORM_OPTIONS,
  LICENSE_OPTIONS,
  ACTIVITY_OPTIONS,
  REPO_FACTS_DATE,
  languageLabel,
  ActivityKey,
  HARDWARE_OPTIONS,
  SUBTAG_OPTIONS,
  PlatformKey,
  LanguageKey,
  LicenseGroupKey,
  HardwareKey,
  SubTagKey,
} from '../../utils/facetExtractor';
import { CatalogFilterState } from '../../hooks/useResourceCatalog';
import {
  useTranslation,
  getCategoryLabel,
  getPlatformLabel,
  getPlatformDesc,
  getSubTagLabel,
  getHardwareLabel,
  getHardwareDesc,
  getActivityLabel,
  getActivityDesc,
  getLicenseGroupLabel,
  getLicenseGroupDesc,
  getSpecialLanguageLabel,
  formatDateLocalized,
} from '../../core/i18n';

interface FacetCounts {
  totalAll: number;
  category: Record<string, number>;
  platforms: Record<PlatformKey, number>;
  languages: Record<LanguageKey, number>;
  licenses: Record<LicenseGroupKey, number>;
  hardware: Record<HardwareKey, number>;
  subTags: Record<SubTagKey, number>;
  activity: Record<ActivityKey, number>;
}

const LANGUAGE_PREVIEW = 8;

interface FilterSidebarProps {
  state: CatalogFilterState;
  facetCounts: FacetCounts;
  activeFilterCount: number;
  lockedCategorySlug?: string;
  onUpdateState: (patch: Partial<CatalogFilterState>) => void;
  onToggleArrayItem: <K extends 'platforms' | 'languages' | 'licenses' | 'subTags'>(
    key: K,
    value: CatalogFilterState[K][number]
  ) => void;
  onClearAll: () => void;
}

interface AccordionSectionProps {
  title: string;
  icon: React.ReactNode;
  defaultOpen?: boolean;
  badgeCount?: number;
  children: React.ReactNode;
}

const AccordionSection: React.FC<AccordionSectionProps> = ({
  title,
  icon,
  defaultOpen = true,
  badgeCount = 0,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="pt-3.5 border-t border-slate-200/90 first:border-t-0 first:pt-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between py-1 text-left group"
      >
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-900 group-hover:text-brand-600 transition-colors">
          {icon}
          <span>{title}</span>
          {badgeCount > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-brand-100 text-brand-700 text-[10px] font-extrabold">
              {badgeCount}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-ink-400 transition-transform duration-150 ${
            open ? 'rotate-0' : '-rotate-90'
          }`}
        />
      </button>
      {open && <div className="mt-2.5">{children}</div>}
    </div>
  );
};

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  state,
  facetCounts,
  activeFilterCount,
  lockedCategorySlug,
  onUpdateState,
  onToggleArrayItem,
  onClearAll,
}) => {
  const { lang, tx } = useTranslation();
  const [tagSearch, setTagSearch] = useState('');
  const [showAllLanguages, setShowAllLanguages] = useState(false);

  const languageKeys = Array.from(
    new Set([...state.languages, ...Object.keys(facetCounts.languages)])
  ).sort((a, b) => {
    if (a === 'khac' || a === 'khong-ma') return 1;
    if (b === 'khac' || b === 'khong-ma') return -1;
    return (facetCounts.languages[b] || 0) - (facetCounts.languages[a] || 0);
  });
  const visibleLanguageKeys =
    showAllLanguages || languageKeys.length <= LANGUAGE_PREVIEW + 2
      ? languageKeys
      : Array.from(new Set([...languageKeys.slice(0, LANGUAGE_PREVIEW), ...state.languages]));

  const visibleSubTags = SUBTAG_OPTIONS.filter((opt) =>
    tagSearch.trim()
      ? getSubTagLabel(opt.key, lang).toLowerCase().includes(tagSearch.toLowerCase()) ||
        opt.label.toLowerCase().includes(tagSearch.toLowerCase())
      : true
  );

  return (
    <div className="space-y-4 text-ink-800">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2 font-extrabold text-xs uppercase tracking-wider text-ink-900">
          <Filter className="w-4 h-4 text-brand-600" />
          <span>{tx({ vi: 'BỘ LỌC ĐA CHIỀU', en: 'FACETED FILTERS', zh: '多维筛选器' })}</span>
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-[11px] font-semibold text-brand-600 hover:text-brand-800 hover:underline flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>
              {tx({ vi: `Đặt lại (${activeFilterCount})`, en: `Reset (${activeFilterCount})`, zh: `重置 (${activeFilterCount})` })}
            </span>
          </button>
        )}
      </div>

      {/* 1. Categories */}
      <AccordionSection
        title={tx({ vi: 'Danh mục', en: 'Categories', zh: '分类' })}
        icon={<ChevronRight className="w-3.5 h-3.5 text-brand-600" />}
        defaultOpen={true}
        badgeCount={!lockedCategorySlug && state.category ? 1 : 0}
      >
        <div className="space-y-0.5 text-xs">
          {lockedCategorySlug ? (
            <Link
              to="/tai-nguyen"
              className="w-full flex items-center justify-between py-1.5 px-2 rounded text-left transition-colors text-ink-600 hover:text-brand-600 hover:bg-slate-50"
            >
              <span>{tx({ vi: 'Tất cả danh mục', en: 'All categories', zh: '全部分类' })}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onUpdateState({ category: '' })}
              className={`w-full flex items-center justify-between py-1.5 px-2 rounded text-left transition-colors ${
                !state.category
                  ? 'text-brand-700 font-bold bg-brand-50'
                  : 'text-ink-600 hover:text-brand-600 hover:bg-slate-50'
              }`}
            >
              <span>{tx({ vi: 'Tất cả danh mục', en: 'All categories', zh: '全部分类' })}</span>
              <span className="text-[11px] text-ink-400 font-semibold tabular-nums">
                {facetCounts.totalAll}
              </span>
            </button>
          )}

          {categories.map((c) => {
            const count = facetCounts.category[c.name] || 0;
            const label = getCategoryLabel(c.slug, lang);
            const isSelected = lockedCategorySlug
              ? c.slug === lockedCategorySlug
              : state.category.toLowerCase() === c.name.toLowerCase();

            if (lockedCategorySlug) {
              return (
                <Link
                  key={c.id}
                  to={`/danh-muc/${c.slug}`}
                  className={`w-full flex items-center justify-between py-1.5 px-2 rounded text-left transition-colors ${
                    isSelected
                      ? 'text-brand-700 font-bold bg-brand-50'
                      : 'text-ink-600 hover:text-brand-600 hover:bg-slate-50'
                  }`}
                >
                  <span className="truncate pr-2">{label}</span>
                  {isSelected && <ChevronRight className="w-3.5 h-3.5 text-brand-600 shrink-0" />}
                </Link>
              );
            }

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onUpdateState({ category: isSelected ? '' : c.name })}
                className={`w-full flex items-center justify-between py-1.5 px-2 rounded text-left transition-colors ${
                  isSelected
                    ? 'text-brand-700 font-bold bg-brand-50'
                    : count === 0
                    ? 'text-ink-400 opacity-55 hover:bg-slate-50'
                    : 'text-ink-600 hover:text-brand-600 hover:bg-slate-50'
                }`}
              >
                <span className="truncate pr-2">{label}</span>
                <span className="text-[11px] text-ink-400 font-medium tabular-nums shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* 2. Platforms */}
      <AccordionSection
        title={tx({ vi: 'Nền tảng & Cách dùng', en: 'Platforms & Usage', zh: '运行平台与部署' })}
        icon={<Monitor className="w-3.5 h-3.5 text-brand-600" />}
        defaultOpen={true}
        badgeCount={state.platforms.length}
      >
        <div className="space-y-1 text-xs">
          {PLATFORM_OPTIONS.map((opt) => {
            const checked = state.platforms.includes(opt.key);
            const count = facetCounts.platforms[opt.key] || 0;
            return (
              <label
                key={opt.key}
                title={getPlatformDesc(opt.key, lang)}
                onClick={(e) => {
                  e.preventDefault();
                  onToggleArrayItem('platforms', opt.key);
                }}
                className={`flex items-center justify-between gap-2 py-1.5 px-2 rounded cursor-pointer transition-colors ${
                  checked
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : count === 0
                    ? 'text-ink-400 opacity-50 hover:bg-slate-50'
                    : 'text-ink-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-3.5 h-3.5 border rounded flex items-center justify-center shrink-0 ${
                      checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span className="truncate">{getPlatformLabel(opt.key, lang)}</span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </label>
            );
          })}
        </div>
      </AccordionSection>

      {/* 3. SubTags */}
      <AccordionSection
        title={tx({ vi: 'Tác vụ chuyên sâu', en: 'Task Tags', zh: '细分任务标签' })}
        icon={<Tags className="w-3.5 h-3.5 text-brand-600" />}
        defaultOpen={true}
        badgeCount={state.subTags.length}
      >
        <input
          type="text"
          value={tagSearch}
          onChange={(e) => setTagSearch(e.target.value)}
          placeholder={tx({ vi: 'Tìm nhanh tác vụ...', en: 'Filter tasks...', zh: '快速筛选标签...' })}
          className="w-full mb-2 px-2.5 py-1.5 text-[11px] border border-slate-200 rounded-md focus:outline-none focus:border-brand-500"
        />
        <div className="space-y-1 text-xs max-h-52 overflow-y-auto pr-1">
          {visibleSubTags.map((opt) => {
            const checked = state.subTags.includes(opt.key);
            const count = facetCounts.subTags[opt.key] || 0;
            return (
              <label
                key={opt.key}
                onClick={(e) => {
                  e.preventDefault();
                  onToggleArrayItem('subTags', opt.key);
                }}
                className={`flex items-center justify-between gap-2 py-1 px-2 rounded cursor-pointer transition-colors ${
                  checked
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : count === 0
                    ? 'text-ink-400 opacity-50 hover:bg-slate-50'
                    : 'text-ink-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-3.5 h-3.5 border rounded flex items-center justify-center shrink-0 ${
                      checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span className="truncate">{getSubTagLabel(opt.key, lang)}</span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </label>
            );
          })}
        </div>
      </AccordionSection>

      {/* 4. Hardware */}
      <AccordionSection
        title={tx({ vi: 'Phần cứng', en: 'Hardware', zh: '硬件要求' })}
        icon={<Cpu className="w-3.5 h-3.5 text-brand-600" />}
        defaultOpen={true}
        badgeCount={state.hardware ? 1 : 0}
      >
        <div className="space-y-1 text-xs">
          {HARDWARE_OPTIONS.map((opt) => {
            const selected = state.hardware === opt.key;
            const count = facetCounts.hardware[opt.key] || 0;
            return (
              <button
                key={opt.key}
                type="button"
                title={getHardwareDesc(opt.key, lang)}
                onClick={() => onUpdateState({ hardware: selected ? '' : opt.key })}
                className={`w-full flex items-center justify-between gap-2 py-1.5 px-2 rounded text-left transition-colors ${
                  selected
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : count === 0
                    ? 'text-ink-400 opacity-50 hover:bg-slate-50'
                    : 'text-ink-700 hover:bg-slate-50'
                }`}
              >
                <span className="truncate">{getHardwareLabel(opt.key, lang)}</span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* Activity */}
      <AccordionSection
        title={tx({ vi: 'Tình trạng phát triển', en: 'Development Activity', zh: '项目活跃状态' })}
        icon={<Activity className="w-3.5 h-3.5 text-brand-600" />}
        defaultOpen={true}
        badgeCount={state.activity ? 1 : 0}
      >
        <div className="space-y-1 text-xs">
          {ACTIVITY_OPTIONS.map((opt) => {
            const selected = state.activity === opt.key;
            const count = facetCounts.activity[opt.key] || 0;
            return (
              <button
                key={opt.key}
                type="button"
                title={getActivityDesc(opt.key, lang)}
                onClick={() => onUpdateState({ activity: selected ? '' : opt.key })}
                className={`w-full flex items-center justify-between gap-2 py-1.5 px-2 rounded text-left transition-colors ${
                  selected
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : count === 0
                    ? 'text-ink-400 opacity-50 hover:bg-slate-50'
                    : 'text-ink-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      opt.key === '30d' || opt.key === '6m'
                        ? 'bg-emerald-500'
                        : opt.key === '1y'
                        ? 'bg-lime-500'
                        : opt.key === 'stale'
                        ? 'bg-amber-500'
                        : 'bg-slate-400'
                    }`}
                  />
                  <span className="truncate">{getActivityLabel(opt.key, lang)}</span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </button>
            );
          })}
          {REPO_FACTS_DATE && (
            <p className="px-2 pt-1 text-[10px] text-ink-400 leading-snug">
              {tx({
                vi: `Theo dữ liệu GitHub ngày ${formatDateLocalized(REPO_FACTS_DATE, 'vi')}.`,
                en: `Based on GitHub snapshot from ${formatDateLocalized(REPO_FACTS_DATE, 'en')}.`,
                zh: `数据同步自 GitHub（${formatDateLocalized(REPO_FACTS_DATE, 'zh')}）。`,
              })}
            </p>
          )}
        </div>
      </AccordionSection>

      {/* 5. Licenses */}
      <AccordionSection
        title={tx({ vi: 'Giấy phép mã nguồn', en: 'Open-Source License', zh: '开源协议类型' })}
        icon={<Scale className="w-3.5 h-3.5 text-brand-600" />}
        defaultOpen={false}
        badgeCount={state.licenses.length}
      >
        <div className="space-y-1 text-xs">
          {LICENSE_OPTIONS.map((opt) => {
            const checked = state.licenses.includes(opt.key);
            const count = facetCounts.licenses[opt.key] || 0;
            return (
              <label
                key={opt.key}
                title={getLicenseGroupDesc(opt.key, lang)}
                onClick={(e) => {
                  e.preventDefault();
                  onToggleArrayItem('licenses', opt.key);
                }}
                className={`flex items-center justify-between gap-2 py-1.5 px-2 rounded cursor-pointer transition-colors ${
                  checked
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : count === 0
                    ? 'text-ink-400 opacity-50 hover:bg-slate-50'
                    : 'text-ink-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-3.5 h-3.5 border rounded flex items-center justify-center shrink-0 ${
                      checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span className="truncate">{getLicenseGroupLabel(opt.key, lang)}</span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </label>
            );
          })}
        </div>
      </AccordionSection>

      {/* 6. Programming Languages */}
      <AccordionSection
        title={tx({ vi: 'Ngôn ngữ lập trình', en: 'Code Language', zh: '主要编程语言' })}
        icon={<Code2 className="w-3.5 h-3.5 text-brand-600" />}
        defaultOpen={false}
        badgeCount={state.languages.length}
      >
        <div className="space-y-1 text-xs">
          {visibleLanguageKeys.map((key) => {
            const label = getSpecialLanguageLabel(key, languageLabel(key), lang);
            const checked = state.languages.includes(key);
            const count = facetCounts.languages[key] || 0;
            return (
              <label
                key={key}
                onClick={(e) => {
                  e.preventDefault();
                  onToggleArrayItem('languages', key);
                }}
                className={`flex items-center justify-between gap-2 py-1.5 px-2 rounded cursor-pointer transition-colors ${
                  checked
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : count === 0
                    ? 'text-ink-400 opacity-50 hover:bg-slate-50'
                    : 'text-ink-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-3.5 h-3.5 border rounded flex items-center justify-center shrink-0 ${
                      checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span className="truncate">{label}</span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </label>
            );
          })}
          {languageKeys.length > visibleLanguageKeys.length || showAllLanguages ? (
            languageKeys.length > LANGUAGE_PREVIEW + 2 && (
              <button
                type="button"
                onClick={() => setShowAllLanguages((v) => !v)}
                className="w-full text-left px-2 py-1 text-[11px] font-semibold text-brand-600 hover:underline"
              >
                {showAllLanguages
                  ? tx({ vi: 'Thu gọn', en: 'Show less', zh: '收起' })
                  : tx({
                      vi: `Xem thêm ${languageKeys.length - visibleLanguageKeys.length} ngôn ngữ`,
                      en: `Show ${languageKeys.length - visibleLanguageKeys.length} more languages`,
                      zh: `展开其余 ${languageKeys.length - visibleLanguageKeys.length} 种语言`,
                    })}
              </button>
            )
          ) : null}
        </div>
      </AccordionSection>

      {/* 7. GitHub Stars */}
      <AccordionSection
        title={tx({ vi: 'Quy mô GitHub Stars', en: 'GitHub Stars', zh: 'GitHub 星标规模' })}
        icon={<Star className="w-3.5 h-3.5 text-amber-500" />}
        defaultOpen={true}
        badgeCount={state.minStars > 0 ? 1 : 0}
      >
        <div className="space-y-1 text-xs">
          {[
            { label: tx({ vi: 'Mọi quy mô', en: 'Any star count', zh: '不限星标数' }), val: 0 },
            { label: tx({ vi: 'Từ 1k ★', en: '1k+ ★', zh: '1k ★ 以上' }), val: 1000 },
            { label: tx({ vi: 'Từ 5k ★ (Phổ biến)', en: '5k+ ★ (Popular)', zh: '5k ★ 以上（热门）' }), val: 5000 },
            { label: tx({ vi: 'Từ 25k ★ (Rộng rãi)', en: '25k+ ★ (Widely Adopted)', zh: '25k ★ 以上（广泛使用）' }), val: 25000 },
            { label: tx({ vi: 'Từ 50k ★ (Đầu ngành)', en: '50k+ ★ (Industry Leaders)', zh: '50k ★ 以上（行业标杆）' }), val: 50000 },
            { label: tx({ vi: 'Từ 100k ★ (Huyền thoại)', en: '100k+ ★ (Iconic)', zh: '100k ★ 以上（现象级）' }), val: 100000 },
          ].map((item) => {
            const active = state.minStars === item.val;
            return (
              <button
                key={item.val}
                type="button"
                onClick={() => onUpdateState({ minStars: active && item.val > 0 ? 0 : item.val })}
                className={`w-full flex items-center gap-2 py-1.5 px-2 rounded text-left transition-colors ${
                  active
                    ? 'bg-brand-50 text-brand-700 font-bold'
                    : 'text-ink-700 hover:bg-slate-50 hover:text-brand-600'
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 shrink-0 ${
                    item.val > 0 ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {activeFilterCount > 0 && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onClearAll}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {tx({
                vi: `Xóa tất cả (${activeFilterCount})`,
                en: `Clear all (${activeFilterCount})`,
                zh: `全部清除 (${activeFilterCount})`,
              })}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
