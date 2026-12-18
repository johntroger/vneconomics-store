import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ResourceDetailModal } from '../components/ResourceDetailModal';
import { FilterSidebar } from '../components/catalog/FilterSidebar';
import { DomainPillsBar } from '../components/catalog/DomainPillsBar';
import { QuickPresetsBar } from '../components/catalog/QuickPresetsBar';
import { CatalogToolbar } from '../components/catalog/CatalogToolbar';
import { UseCaseChips } from '../components/catalog/UseCaseChips';
import { SmartPagination } from '../components/catalog/SmartPagination';
import { ProductListRow } from '../components/catalog/ProductListRow';
import { CompareDrawer } from '../components/catalog/CompareDrawer';
import { useResourceCatalog } from '../hooks/useResourceCatalog';
import { Resource } from '../types';
import { useSEO } from '../utils/useSEO';
import { resources } from '../data/resources';

export const CatalogPage: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<Resource | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const {
    state,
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
    clearCompare,
  } = useResourceCatalog();

  // SEO (canonical always points to clean /tai-nguyen to avoid faceted duplicate indexing)
  const catalogSchemas = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Sàn Công Cụ Số Có Biên Tập — VibeLab Việt',
        url: 'https://store.vneconomics.com/tai-nguyen',
        inLanguage: 'vi-VN',
        isPartOf: { '@type': 'WebSite', name: 'VibeLab Việt', url: 'https://store.vneconomics.com/' },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: resources.length,
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: 'https://store.vneconomics.com/' },
          { '@type': 'ListItem', position: 2, name: 'Sàn công cụ số', item: 'https://store.vneconomics.com/tai-nguyen' },
        ],
      },
    ],
    []
  );

  useSEO({
    jsonLdSchemas: catalogSchemas,
    title: state.q.trim()
      ? `Tìm kiếm "${state.q.trim()}" — Sàn Công Cụ Số | VibeLab Việt`
      : 'Sàn Công Cụ Số Có Biên Tập — VibeLab Việt',
    description:
      `Tra cứu ${resources.length.toLocaleString('vi-VN')} công cụ số, AI tools và phần mềm mã nguồn mở có biên tập tiếng Việt. Lọc theo lĩnh vực, nền tảng, tác vụ, giấy phép và cấu hình máy.`,
    canonicalUrl: 'https://store.vneconomics.com/tai-nguyen',
    keywords: [
      'vibelab việt',
      'sàn công cụ số',
      'thư viện công cụ số',
      'phần mềm miễn phí',
      'mã nguồn mở',
      'vneconomics',
    ],
  });

  const sidebarNode = (
    <FilterSidebar
      state={state}
      facetCounts={facetCounts}
      activeFilterCount={activeFilterCount}
      onUpdateState={(patch) => updateState(patch)}
      onToggleArrayItem={toggleArrayItem}
      onClearAll={clearAllFilters}
    />
  );

  return (
    <div className="bg-surface-100 min-h-screen py-5 text-ink-900 pb-20">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Breadcrumbs */}
        <div className="text-xs text-ink-500 mb-4 flex items-center gap-1.5">
          <Link to="/" className="text-brand-600 hover:underline">
            Trang chủ
          </Link>
          <ChevronRight className="w-3 h-3 text-ink-400" />
          <span className="text-ink-600">Sàn Công Cụ Số</span>
          {state.category && (
            <>
              <ChevronRight className="w-3 h-3 text-ink-400" />
              <span className="text-ink-900 font-semibold">{state.category}</span>
            </>
          )}
        </div>

        <h1 className="text-lg sm:text-xl font-bold text-ink-900 mb-4">
          Sàn Công Cụ Số Có Biên Tập{' '}
          <span className="text-sm font-medium text-ink-500">
            · {resources.length.toLocaleString('vi-VN')} công cụ mã nguồn mở, tóm tắt bằng tiếng Việt
          </span>
        </h1>

        {/* 2-COLUMN MARKETPLACE LAYOUT */}
        <div className="flex flex-col lg:flex-row items-start gap-4 sm:gap-6">
          {/* LEFT COLUMN: FILTER SIDEBAR (Desktop) */}
          <aside className="hidden lg:block w-64 xl:w-72 shrink-0 bg-white border border-slate-200/90 p-4 rounded-xl shadow-soft sticky top-24 max-h-[calc(100vh-112px)] overflow-y-auto">
            {sidebarNode}
          </aside>

          {/* Mobile Filter Toggle Button */}
          <div className="lg:hidden w-full flex items-center justify-between bg-white border border-slate-200/90 p-3 rounded-xl shadow-soft">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 text-white font-bold text-xs rounded-lg"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>BỘ LỌC ĐA CHIỀU {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
            </button>
            <span className="text-xs text-ink-600 font-semibold tabular-nums">
              {filteredItems.length} công cụ
            </span>
          </div>

          {/* Mobile Slide Drawer */}
          {mobileFilterOpen && (
            <div
              className="fixed inset-0 z-50 bg-black/60 flex justify-end"
              onClick={() => setMobileFilterOpen(false)}
            >
              <div
                className="w-full max-w-xs bg-white h-full p-5 overflow-y-auto shadow-2xl flex flex-col justify-between"
                onClick={(e) => e.stopPropagation()}
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
                    <span className="font-bold text-sm text-brand-600">BỘ LỌC CÔNG CỤ</span>
                    <button
                      type="button"
                      onClick={() => setMobileFilterOpen(false)}
                      className="p-1"
                    >
                      <X className="w-5 h-5 text-slate-500" />
                    </button>
                  </div>
                  {sidebarNode}
                </div>
                <div className="pt-3 border-t mt-4 sticky bottom-0 bg-white">
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(false)}
                    className="w-full py-2.5 bg-brand-600 text-white font-bold text-xs uppercase rounded-lg"
                  >
                    Xem {filteredItems.length} công cụ
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* RIGHT COLUMN: CONTENT & PRODUCTS */}
          <section className="flex-1 min-w-0 w-full space-y-3">
            {/* Phương án UX 1: Domain Filter Bar */}
            <DomainPillsBar
              selectedDomain={state.domain}
              domainCounts={facetCounts.domains}
              totalCount={facetCounts.totalDomainsAll}
              onSelectDomain={(domain) => updateState({ domain })}
            />

            {/* 1-Click Quick Presets */}
            <QuickPresetsBar state={state} onApplyPreset={applyPreset} />

            {/* Toolbar: Instant Search, Sort, View Mode, Per Page, Active Chips */}
            {(state.domain === 'marketing-ban-hang' || state.category === 'Marketing, CRM và chăm sóc khách hàng') && (
              <UseCaseChips
                selected={state.useCases}
                counts={facetCounts.useCases}
                onToggle={(key) => toggleArrayItem('useCases', key)}
                onClear={() => updateState({ useCases: [] })}
              />
            )}
            <CatalogToolbar
              state={state}
              totalResults={filteredItems.length}
              totalPages={totalPages}
              activeFilterCount={activeFilterCount}
              onUpdateState={updateState}
              onToggleArrayItem={toggleArrayItem}
              onClearAll={clearAllFilters}
            />

            {/* Product Grid or Compact List */}
            {paginatedItems.length > 0 ? (
              state.view === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-2.5 sm:gap-3">
                  {paginatedItems.map((enriched) => (
                    <ProductCard
                      key={enriched.resource.id}
                      product={enriched.resource}
                      onQuickView={setSelectedProduct}
                      onToggleCompare={toggleCompare}
                      isCompared={compareIds.includes(enriched.resource.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {paginatedItems.map((enriched) => (
                    <ProductListRow
                      key={enriched.resource.id}
                      enriched={enriched}
                      onQuickView={setSelectedProduct}
                      onToggleCompare={toggleCompare}
                      isCompared={compareIds.includes(enriched.resource.id)}
                    />
                  ))}
                </div>
              )
            ) : (
              /* Empty State */
              <div className="text-center py-20 bg-white border border-slate-200 rounded-xl p-8 shadow-soft">
                <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mx-auto text-brand-600 mb-4">
                  <Search className="w-10 h-10" />
                </div>
                <h3 className="text-sm font-bold text-ink-900">Không tìm thấy công cụ phù hợp</h3>
                <p className="mt-1 text-xs text-ink-500 max-w-sm mx-auto">
                  Hãy thử tìm bằng từ khóa ngắn hơn hoặc bỏ bớt một vài tiêu chí lọc bên trái.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-4 px-6 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold uppercase rounded-lg shadow-xs"
                >
                  Xóa toàn bộ bộ lọc
                </button>
              </div>
            )}

            {/* Smart Ellipsis Pagination */}
            <SmartPagination
              currentPage={state.page}
              totalPages={totalPages}
              onPageChange={(page) => updateState({ page }, false)}
            />
          </section>
        </div>
      </div>

      {/* Modal Quick View */}
      <ResourceDetailModal
        resource={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* Side-by-Side Comparison Bar & Modal */}
      <CompareDrawer
        items={compareItems}
        onRemove={toggleCompare}
        onClear={clearCompare}
      />
    </div>
  );
};
