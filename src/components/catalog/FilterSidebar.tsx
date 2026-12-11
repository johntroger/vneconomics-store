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

function formatViDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return y && m && d ? `${d}/${m}/${y}` : iso;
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
  const [tagSearch, setTagSearch] = useState('');
  const [showAllLanguages, setShowAllLanguages] = useState(false);

  // Danh sách ngôn ngữ lấy từ dữ liệu, xếp theo số công cụ; mục đang chọn luôn hiện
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
    tagSearch.trim() ? opt.label.toLowerCase().includes(tagSearch.toLowerCase()) : true
  );

  return (
    <div className="space-y-4 text-ink-800">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2 font-extrabold text-xs uppercase tracking-wider text-ink-900">
          <Filter className="w-4 h-4 text-brand-600" />
          <span>BỘ LỌC ĐA CHIỀU</span>
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-[11px] font-semibold text-brand-600 hover:text-brand-800 hover:underline flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Đặt lại ({activeFilterCount})</span>
          </button>
        )}
      </div>

      {/* 1. Danh mục chính */}
      <AccordionSection
        title="Danh mục"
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
              <span>Tất cả danh mục</span>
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
              <span>Tất cả danh mục</span>
              <span className="text-[11px] text-ink-400 font-semibold tabular-nums">
                {facetCounts.totalAll}
              </span>
            </button>
          )}

          {categories.map((c) => {
            const count = facetCounts.category[c.name] || 0;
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
                  <span className="truncate pr-2">{c.name}</span>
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
                <span className="truncate pr-2">{c.name}</span>
                <span className="text-[11px] text-ink-400 font-medium tabular-nums shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* 2. Cách dùng & Nền tảng */}
      <AccordionSection
        title="Nền tảng & Cách dùng"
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
                title={opt.description}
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
                  <span className="truncate">{opt.label}</span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </label>
            );
          })}
        </div>
      </AccordionSection>

      {/* 3. Chuyên đề / Tác vụ cụ thể */}
      <AccordionSection
        title="Tác vụ chuyên sâu"
        icon={<Tags className="w-3.5 h-3.5 text-brand-600" />}
        defaultOpen={true}
        badgeCount={state.subTags.length}
      >
        <input
          type="text"
          value={tagSearch}
          onChange={(e) => setTagSearch(e.target.value)}
          placeholder="Tìm nhanh tác vụ..."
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
                  <span className="truncate">{opt.label}</span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </label>
            );
          })}
        </div>
      </AccordionSection>

      {/* 4. Yêu cầu phần cứng */}
      <AccordionSection
        title="Phần cứng"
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
                title={opt.description}
                onClick={() => onUpdateState({ hardware: selected ? '' : opt.key })}
                className={`w-full flex items-center justify-between gap-2 py-1.5 px-2 rounded text-left transition-colors ${
                  selected
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : count === 0
                    ? 'text-ink-400 opacity-50 hover:bg-slate-50'
                    : 'text-ink-700 hover:bg-slate-50'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </button>
            );
          })}
        </div>
      </AccordionSection>

      {/* Tình trạng phát triển (dữ liệu GitHub) */}
      <AccordionSection
        title="Tình trạng phát triển"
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
                title={opt.description}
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
                  <span className="truncate">{opt.label}</span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </button>
            );
          })}
          {REPO_FACTS_DATE && (
            <p className="px-2 pt-1 text-[10px] text-ink-400 leading-snug">
              Theo dữ liệu GitHub ngày {formatViDate(REPO_FACTS_DATE)}.
            </p>
          )}
        </div>
      </AccordionSection>

      {/* 5. Giấy phép bản quyền */}
      <AccordionSection
        title="Giấy phép mã nguồn"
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
                title={opt.description}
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
                  <span className="truncate">{opt.label}</span>
                </span>
                <span className="text-[11px] text-ink-400 tabular-nums shrink-0">{count}</span>
              </label>
            );
          })}
        </div>
      </AccordionSection>

      {/* 6. Hệ sinh thái ngôn ngữ */}
      <AccordionSection
        title="Ngôn ngữ lập trình"
        icon={<Code2 className="w-3.5 h-3.5 text-brand-600" />}
        defaultOpen={false}
        badgeCount={state.languages.length}
      >
        <div className="space-y-1 text-xs">
          {visibleLanguageKeys.map((key) => {
            const opt = { key, label: languageLabel(key) };
            const checked = state.languages.includes(opt.key);
            const count = facetCounts.languages[opt.key] || 0;
            return (
              <label
                key={opt.key}
                onClick={(e) => {
                  e.preventDefault();
                  onToggleArrayItem('languages', opt.key);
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
                  <span className="truncate">{opt.label}</span>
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
                {showAllLanguages ? 'Thu gọn' : `Xem thêm ${languageKeys.length - visibleLanguageKeys.length} ngôn ngữ`}
              </button>
            )
          ) : null}
        </div>
      </AccordionSection>

      {/* 7. Quy mô cộng đồng GitHub */}
      <AccordionSection
        title="Quy mô GitHub Stars"
        icon={<Star className="w-3.5 h-3.5 text-amber-500" />}
        defaultOpen={true}
        badgeCount={state.minStars > 0 ? 1 : 0}
      >
        <div className="space-y-1 text-xs">
          {[
            { label: 'Mọi quy mô', val: 0 },
            { label: 'Từ 1k ★', val: 1000 },
            { label: 'Từ 5k ★ (Phổ biến)', val: 5000 },
            { label: 'Từ 25k ★ (Rộng rãi)', val: 25000 },
            { label: 'Từ 50k ★ (Đầu ngành)', val: 50000 },
            { label: 'Từ 100k ★ (Huyền thoại)', val: 100000 },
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

      {/* Clear All CTA */}
      {activeFilterCount > 0 && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onClearAll}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-xs transition-colors flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Xóa tất cả ({activeFilterCount})</span>
          </button>
        </div>
      )}
    </div>
  );
};
