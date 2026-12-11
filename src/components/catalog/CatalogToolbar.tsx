import React from 'react';
import {
  Search,
  X,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { CatalogFilterState, SortMode, ViewMode } from '../../hooks/useResourceCatalog';
import {
  PLATFORM_OPTIONS,
  ACTIVITY_OPTIONS,
  USE_CASE_OPTIONS,
  languageLabel,
  LICENSE_OPTIONS,
  HARDWARE_OPTIONS,
  SUBTAG_OPTIONS,
} from '../../utils/facetExtractor';
import { DOMAIN_OPTIONS } from '../../utils/domainClassifier';

interface CatalogToolbarProps {
  state: CatalogFilterState;
  totalResults: number;
  totalPages: number;
  activeFilterCount: number;
  lockedCategoryName?: string;
  lockedDomainName?: string;
  onUpdateState: (patch: Partial<CatalogFilterState>, resetPage?: boolean, replace?: boolean) => void;
  onToggleArrayItem: <K extends 'platforms' | 'languages' | 'licenses' | 'subTags' | 'useCases'>(
    key: K,
    value: CatalogFilterState[K][number]
  ) => void;
  onClearAll: () => void;
}

const labelLookup = <T extends string>(options: { key: T; label: string }[], key: T) =>
  options.find((o) => o.key === key)?.label || key;

export const CatalogToolbar: React.FC<CatalogToolbarProps> = ({
  state,
  totalResults,
  totalPages,
  activeFilterCount,
  lockedCategoryName,
  lockedDomainName,
  onUpdateState,
  onToggleArrayItem,
  onClearAll,
}) => {
  const sortOptions: { key: SortMode; label: string; show?: boolean }[] = [
    { key: 'relevance', label: 'Phù hợp nhất', show: Boolean(state.q.trim()) },
    { key: 'stars', label: 'Nhiều sao nhất', show: true },
    { key: 'updated', label: 'Mới cập nhật mã (GitHub)', show: true },
    { key: 'latest', label: 'Mới biên tập', show: true },
    { key: 'name', label: 'Tên A–Z', show: true },
  ];

  return (
    <div className="space-y-3">
      {/* Instant Search + Result Counter */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-3 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-md flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={state.q}
            onChange={(e) => {
              const val = e.target.value;
              onUpdateState(
                {
                  q: val,
                  sort: val.trim() ? 'relevance' : state.sort === 'relevance' ? 'stars' : state.sort,
                },
                true,
                true
              );
            }}
            placeholder="Tìm theo tên công cụ, nhu cầu (VD: đọc văn bản, OCR, offline, Zotero)..."
            className="w-full pl-9 pr-8 py-2 text-xs border border-slate-200 rounded-lg text-ink-900 focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
          />
          {state.q && (
            <button
              type="button"
              onClick={() =>
                onUpdateState({ q: '', sort: state.sort === 'relevance' ? 'stars' : state.sort })
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              title="Xóa từ khóa"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto text-xs">
          <div className="flex items-center gap-2 text-ink-500 font-medium">
            <span>Tìm thấy:</span>
            <span className="font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-md border border-brand-200/70 tabular-nums">
              {totalResults} công cụ
            </span>
          </div>

          {/* Grid / List View Switcher */}
          <div className="inline-flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
            <button
              type="button"
              onClick={() => onUpdateState({ view: 'grid' as ViewMode }, false)}
              title="Xem dạng lưới"
              className={`p-1.5 rounded-md transition-colors ${
                state.view === 'grid'
                  ? 'bg-white text-brand-600 shadow-2xs'
                  : 'text-ink-500 hover:text-ink-800'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onUpdateState({ view: 'list' as ViewMode }, false)}
              title="Xem dạng bảng gọn"
              className={`p-1.5 rounded-md transition-colors ${
                state.view === 'list'
                  ? 'bg-white text-brand-600 shadow-2xs'
                  : 'text-ink-500 hover:text-ink-800'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Sort Bar + Per Page + Mini Pagination */}
      <div className="bg-slate-200/70 p-2.5 sm:p-3 rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <label htmlFor="catalog-sort-mobile" className="text-ink-600 font-medium mr-1">Sắp xếp:</label>
          {/* Điện thoại: dùng ô chọn cho gọn, tránh 4 nút chiếm 3 hàng */}
          <select
            id="catalog-sort-mobile"
            value={state.sort}
            onChange={(e) => onUpdateState({ sort: e.target.value as SortMode }, true)}
            className="sm:hidden bg-white border border-slate-300 rounded px-2 py-1.5 text-xs font-semibold text-ink-800 focus:outline-none focus:border-brand-600"
          >
            {sortOptions
              .filter((o) => o.show)
              .map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
          </select>
          {sortOptions
            .filter((o) => o.show)
            .map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => onUpdateState({ sort: opt.key }, true)}
                className={`hidden sm:inline-block px-3 py-1.5 rounded font-semibold shadow-2xs transition-all ${
                  state.sort === opt.key
                    ? 'bg-brand-600 text-white'
                    : 'bg-white text-ink-800 hover:bg-white/90'
                }`}
              >
                {opt.label}
              </button>
            ))}
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {/* Per Page Selector */}
          <div className="hidden sm:flex items-center gap-1.5 text-ink-600">
            <span>Hiển thị:</span>
            <select
              value={state.perPage}
              onChange={(e) =>
                onUpdateState({ perPage: Number(e.target.value) as 20 | 40 | 60 }, true)
              }
              className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-semibold text-ink-800 focus:outline-none focus:border-brand-600"
            >
              <option value={20}>20 / trang</option>
              <option value={40}>40 / trang</option>
              <option value={60}>60 / trang</option>
            </select>
          </div>

          {/* Mini Pagination */}
          <div className="flex items-center gap-2">
            <span className="tabular-nums">
              <span className="text-brand-600 font-bold">{state.page}</span>
              <span className="text-ink-400">/{totalPages}</span>
            </span>
            <div className="flex items-center border border-slate-300 rounded overflow-hidden bg-white">
              <button
                type="button"
                disabled={state.page <= 1}
                onClick={() => onUpdateState({ page: Math.max(1, state.page - 1) }, false)}
                className="p-1.5 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white"
                aria-label="Trang trước"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <div className="w-[1px] h-4 bg-slate-200" />
              <button
                type="button"
                disabled={state.page >= totalPages}
                onClick={() => onUpdateState({ page: Math.min(totalPages, state.page + 1) }, false)}
                className="p-1.5 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white"
                aria-label="Trang sau"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 bg-white p-2.5 rounded-lg border border-slate-200 text-xs">
          <span className="text-ink-500 font-medium mr-1">Đang lọc:</span>

          {state.q.trim() && (
            <button
              type="button"
              onClick={() =>
                onUpdateState({ q: '', sort: state.sort === 'relevance' ? 'stars' : state.sort })
              }
              className="inline-flex items-center gap-1 border border-slate-300 text-ink-800 bg-slate-50 hover:bg-slate-100 px-2 py-0.5 rounded"
            >
              <span>Từ khóa: "{state.q.trim()}"</span>
              <X className="w-3 h-3" />
            </button>
          )}

          {!lockedDomainName && state.domain && (
            <button
              type="button"
              onClick={() => onUpdateState({ domain: '' })}
              className="inline-flex items-center gap-1 border border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 px-2 py-0.5 rounded font-semibold"
            >
              <span>
                Lĩnh vực: {DOMAIN_OPTIONS.find((d) => d.key === state.domain)?.shortLabel || state.domain}
              </span>
              <X className="w-3 h-3" />
            </button>
          )}

          {!lockedCategoryName && state.category && (
            <button
              type="button"
              onClick={() => onUpdateState({ category: '' })}
              className="inline-flex items-center gap-1 border border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 px-2 py-0.5 rounded"
            >
              <span>{state.category}</span>
              <X className="w-3 h-3" />
            </button>
          )}

          {state.platforms.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onToggleArrayItem('platforms', p)}
              className="inline-flex items-center gap-1 border border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 px-2 py-0.5 rounded"
            >
              <span>{labelLookup(PLATFORM_OPTIONS, p)}</span>
              <X className="w-3 h-3" />
            </button>
          ))}

          {state.subTags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onToggleArrayItem('subTags', t)}
              className="inline-flex items-center gap-1 border border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 px-2 py-0.5 rounded"
            >
              <span>{labelLookup(SUBTAG_OPTIONS, t)}</span>
              <X className="w-3 h-3" />
            </button>
          ))}

          {state.hardware && (
            <button
              type="button"
              onClick={() => onUpdateState({ hardware: '' })}
              className="inline-flex items-center gap-1 border border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 px-2 py-0.5 rounded"
            >
              <span>{labelLookup(HARDWARE_OPTIONS, state.hardware)}</span>
              <X className="w-3 h-3" />
            </button>
          )}

          {state.licenses.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onToggleArrayItem('licenses', l)}
              className="inline-flex items-center gap-1 border border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 px-2 py-0.5 rounded"
            >
              <span>{labelLookup(LICENSE_OPTIONS, l)}</span>
              <X className="w-3 h-3" />
            </button>
          ))}

          {state.languages.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onToggleArrayItem('languages', lang)}
              className="inline-flex items-center gap-1 border border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 px-2 py-0.5 rounded"
            >
              <span>{languageLabel(lang)}</span>
              <X className="w-3 h-3" />
            </button>
          ))}

          {state.activity && (
            <button
              type="button"
              onClick={() => onUpdateState({ activity: '' })}
              className="inline-flex items-center gap-1 border border-emerald-200 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded"
            >
              <span>{labelLookup(ACTIVITY_OPTIONS, state.activity)}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {state.useCases.map((uc) => (
            <button
              key={uc}
              type="button"
              onClick={() => onToggleArrayItem('useCases', uc)}
              className="inline-flex items-center gap-1 border border-pink-200 text-pink-800 bg-pink-50 hover:bg-pink-100 px-2 py-0.5 rounded"
            >
              <span>{labelLookup(USE_CASE_OPTIONS, uc)}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          {state.minStars > 0 && (
            <button
              type="button"
              onClick={() => onUpdateState({ minStars: 0 })}
              className="inline-flex items-center gap-1 border border-amber-200 text-amber-800 bg-amber-50 hover:bg-amber-100 px-2 py-0.5 rounded"
            >
              <span>≥ {(state.minStars / 1000).toLocaleString()}k ★</span>
              <X className="w-3 h-3" />
            </button>
          )}

          <button
            type="button"
            onClick={onClearAll}
            className="ml-auto inline-flex items-center gap-1 text-ink-500 hover:text-brand-600 font-semibold underline text-[11px]"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Xóa tất cả</span>
          </button>
        </div>
      )}
    </div>
  );
};
