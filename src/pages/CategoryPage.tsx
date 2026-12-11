import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { categories } from '../data/categories';
import { ProductCard } from '../components/ProductCard';
import { ResourceDetailModal } from '../components/ResourceDetailModal';
import { FilterSidebar } from '../components/catalog/FilterSidebar';
import { CatalogToolbar } from '../components/catalog/CatalogToolbar';
import { UseCaseChips } from '../components/catalog/UseCaseChips';
import { SmartPagination } from '../components/catalog/SmartPagination';
import { ProductListRow } from '../components/catalog/ProductListRow';
import { CompareDrawer } from '../components/catalog/CompareDrawer';
import { useResourceCatalog } from '../hooks/useResourceCatalog';
import { useSEO } from '../utils/useSEO';
import { Resource } from '../types';
import {
  ShieldCheck,
  ShoppingBag,
  FileCheck2,
  Award,
  SlidersHorizontal,
  X,
} from 'lucide-react';

const CATEGORY_SLUG_ALIASES: Record<string, string> = {
  'chuyen-doi-tai-lieu': 'tai-lieu-va-cong-viec-van-phong',
  'tai-lieu-van-phong': 'tai-lieu-va-cong-viec-van-phong',
  'ghi-chu-tri-thuc': 'ghi-chu-va-tri-thuc-ca-nhan',
  'to-chuc-ghi-chu': 'ghi-chu-va-tri-thuc-ca-nhan',
  'tu-dong-hoa-cong-viec': 'workflow-va-ung-dung-truc-quan',
  workflow: 'workflow-va-ung-dung-truc-quan',
  'ai-tren-may': 'ai-tren-may-va-khong-gian-tro-chuyen',
  'chon-moi-truong-ai': 'ai-tren-may-va-khong-gian-tro-chuyen',
  'coding-agent': 'coding-agent-va-cach-lam-du-an',
  'lam-viec-voi-coding-agent': 'coding-agent-va-cach-lam-du-an',
  'chon-skills-va-quy-trinh': 'skills-va-phuong-phap-lam-viec',
  skills: 'skills-va-phuong-phap-lam-viec',
  'thiet-ke-noi-dung-truc-quan': 'thiet-ke-va-hinh-anh',
  'xu-ly-noi-dung-da-phuong-tien': 'am-thanh-va-video',
  'trinh-bay-du-lieu': 'du-lieu-va-giao-dien-ung-dung',
  'quan-ly-tep-va-ung-dung': 'luu-tru-va-cong-cu-ca-nhan',
};

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [selectedProduct, setSelectedProduct] = useState<Resource | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const category = useMemo(() => {
    if (!slug) return undefined;
    const normalizedSlug = CATEGORY_SLUG_ALIASES[slug] || slug;
    return categories.find((c) => c.slug === normalizedSlug || c.id === normalizedSlug);
  }, [slug]);

  const {
    state,
    updateState,
    toggleArrayItem,
    clearAllFilters,
    filteredItems,
    paginatedItems,
    totalPages,
    facetCounts,
    activeFilterCount,
    compareIds,
    compareItems,
    toggleCompare,
    clearCompare,
  } = useResourceCatalog({ lockedCategoryName: category?.name });

  const categoryTotal = category ? facetCounts.category[category.name] || filteredItems.length : 0;

  useSEO({
    title: category
      ? `${category.name}: ${categoryTotal} công cụ số tuyển chọn | VibeLab Việt`
      : 'Danh mục công cụ',
    description:
      category?.description ||
      'Khám phá các công cụ và phần mềm chọn lọc theo danh mục tại VibeLab Việt.',
    canonicalUrl: category
      ? `https://store.vneconomics.com/danh-muc/${category.slug}`
      : 'https://store.vneconomics.com/tai-nguyen',
    keywords: category
      ? [category.name, 'công cụ số', 'phần mềm mã nguồn mở', 'kho thư viện', 'VibeLab Việt']
      : [],
    jsonLdSchemas: category
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: category.name,
            description: category.description,
            url: `https://store.vneconomics.com/danh-muc/${category.slug}`,
            hasPart: filteredItems.slice(0, 50).map((e) => ({
              '@type': 'SoftwareApplication',
              name: e.resource.title,
              url: `https://store.vneconomics.com/san-pham/${e.resource.slug}`,
              applicationCategory: category.name,
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'VND',
              },
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Trang chủ',
                item: 'https://store.vneconomics.com/',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Sàn công cụ',
                item: 'https://store.vneconomics.com/tai-nguyen',
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: category.name,
                item: `https://store.vneconomics.com/danh-muc/${category.slug}`,
              },
            ],
          },
        ]
      : [],
  });

  if (!category) {
    return (
      <div className="bg-surface-100 min-h-[70vh] py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-white p-12 rounded-xl shadow-soft border border-slate-200">
            <ShoppingBag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-ink-900">Không tìm thấy danh mục yêu cầu</h2>
            <p className="mt-2 text-sm text-ink-500">
              Danh mục bạn đang tìm kiếm không tồn tại hoặc đã được cập nhật.
            </p>
            <Link
              to="/tai-nguyen"
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-brand-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-700 transition-colors shadow-xs"
            >
              <span>Về Sàn Công Cụ VibeLab</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sidebarNode = (
    <FilterSidebar
      state={state}
      facetCounts={facetCounts}
      activeFilterCount={activeFilterCount}
      lockedCategorySlug={category.slug}
      onUpdateState={(patch) => updateState(patch)}
      onToggleArrayItem={toggleArrayItem}
      onClearAll={clearAllFilters}
    />
  );

  return (
    <div className="bg-surface-100 min-h-screen pb-20 text-ink-900">
      {/* Category Top Banner */}
      <div className="bg-white border-b border-slate-200/90 py-7 shadow-xs">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center gap-2 text-xs text-ink-500 mb-3">
            <Link to="/" className="text-brand-600 hover:underline">
              Trang chủ
            </Link>
            <span>›</span>
            <Link to="/tai-nguyen" className="text-brand-600 hover:underline">
              Sàn công cụ
            </Link>
            <span>›</span>
            <span className="text-ink-800 font-bold">{category.name}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-ink-700 border border-slate-200">
                  CHUYÊN MỤC TUYỂN CHỌN
                </span>
                <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Biên tập theo tiêu chí VibeLab
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900">
                {category.name}
              </h1>
              <p className="text-xs sm:text-sm text-ink-600 mt-1 max-w-2xl leading-relaxed">
                {category.description}
              </p>
            </div>

            <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 self-start md:self-auto shadow-2xs">
              <div className="text-center px-2">
                <div className="text-lg font-black text-ink-900">{categoryTotal}</div>
                <div className="text-[10px] uppercase text-ink-500 font-bold">Tuyển chọn</div>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="text-center px-2">
                <div className="text-lg font-black text-emerald-600">{facetCounts.activity['6m']}</div>
                <div className="text-[10px] uppercase text-ink-500 font-bold" title="Số công cụ có cập nhật mã nguồn trên GitHub trong 6 tháng gần nhất">Còn cập nhật</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Marketplace Body */}
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 pt-6">
        <div className="flex flex-col lg:flex-row items-start gap-4 sm:gap-6">
          {/* LEFT SIDEBAR */}
          <aside className="hidden lg:block w-64 xl:w-72 shrink-0 bg-white p-4 rounded-xl shadow-soft border border-slate-200 sticky top-24 max-h-[calc(100vh-112px)] overflow-y-auto">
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

          {/* Mobile Drawer */}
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
                    <button type="button" onClick={() => setMobileFilterOpen(false)} className="p-1">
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

          {/* RIGHT CONTENT */}
          <main className="flex-1 min-w-0 w-full space-y-4">
            {(category.name === 'Marketing, CRM và chăm sóc khách hàng') && (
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
              lockedCategoryName={category.name}
              onUpdateState={updateState}
              onToggleArrayItem={toggleArrayItem}
              onClearAll={clearAllFilters}
            />

            {paginatedItems.length > 0 ? (
              state.view === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3">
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
              <div className="bg-white p-12 text-center rounded-xl border border-slate-200 shadow-soft">
                <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-ink-800">Không tìm thấy công cụ phù hợp</h3>
                <p className="text-xs text-ink-500 mt-1">
                  Hãy thử xóa bớt bộ lọc hoặc chọn tiêu chí khác.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-4 px-4 py-2 bg-brand-600 text-white text-xs font-bold rounded uppercase tracking-wider hover:bg-brand-700 transition-colors"
                >
                  XÓA BỘ LỌC
                </button>
              </div>
            )}

            <SmartPagination
              currentPage={state.page}
              totalPages={totalPages}
              onPageChange={(page) => updateState({ page }, false)}
            />

            {/* Hướng dẫn tổng quan danh mục */}
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 mt-8 space-y-6 text-ink-800 shadow-soft">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-1 rounded border border-brand-200">
                  TIÊU CHÍ BIÊN TẬP & ĐÁNH GIÁ CHUYÊN MÔN
                </span>
                <h2 className="text-lg font-bold text-ink-900 mt-2">
                  Tổng quan thẩm định & Hướng dẫn sử dụng ngành {category.name}
                </h2>
                <p className="text-xs text-ink-600 mt-1 leading-relaxed">
                  Tất cả công cụ thuộc danh mục <strong>{category.name}</strong> trên sàn VibeLab
                  Việt đều tuân thủ nguyên tắc kiểm định nghiêm ngặt: minh bạch mã nguồn, xác thực
                  đường dẫn tác giả trên GitHub, phân tích điều kiện môi trường chạy và không chứa
                  mã độc.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <FileCheck2 className="w-4 h-4 text-brand-600" />
                    <span>Minh Bạch Giấy Phép</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    Chỉ tuyển chọn các công cụ phát hành theo giấy phép mở (MIT, Apache 2.0, GPL),
                    cho phép sử dụng miễn phí cho mục đích cá nhân lẫn doanh nghiệp.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Cảnh Báo Phần Cứng</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    Ghi rõ yêu cầu RAM, GPU VRAM, phiên bản Python hoặc Node.js để người dùng đánh
                    giá trước khi cài đặt, tránh lãng phí tài nguyên.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>Chuẩn SEO, AEO & GEO</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    Dữ liệu có cấu trúc CollectionPage, SoftwareApplication và BreadcrumbList hỗ
                    trợ các công cụ tìm kiếm và mô hình ngôn ngữ lớn (LLMs).
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 text-xs text-ink-400 flex items-center justify-between">
                <span>Danh mục cập nhật lần cuối: 2026-11-08</span>
                <span className="font-semibold text-ink-700">Ban Biên Tập VibeLab Việt</span>
              </div>
            </div>
          </main>
        </div>
      </div>

      <ResourceDetailModal
        resource={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <CompareDrawer
        items={compareItems}
        onRemove={toggleCompare}
        onClear={clearCompare}
      />
    </div>
  );
};
