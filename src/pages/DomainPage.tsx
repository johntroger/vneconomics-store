import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DOMAIN_OPTIONS, DomainKey } from '../utils/domainClassifier';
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

const DOMAIN_SLUG_ALIASES: Record<string, DomainKey> = {
  marketing: 'marketing-ban-hang',
  'tai-chinh': 'tai-chinh-ke-toan-ngan-hang',
  'ke-toan': 'tai-chinh-ke-toan-ngan-hang',
  'ngan-hang': 'tai-chinh-ke-toan-ngan-hang',
  'tai-chinh-ke-toan': 'tai-chinh-ke-toan-ngan-hang',
  'thiet-ke': 'thiet-ke-sang-tao',
  media: 'media-video-am-thanh',
  'giao-duc': 'giao-duc-nghien-cuu',
  'nghien-cuu': 'giao-duc-nghien-cuu',
  'phap-ly': 'quan-tri-nhan-su-phap-ly',
  'nhan-su': 'quan-tri-nhan-su-phap-ly',
  'du-lieu': 'du-lieu-phan-tich',
  'y-te': 'y-te-suc-khoe',
  'lap-trinh': 'lap-trinh-ai-it',
  logistics: 'logistics-chuoi-cung-ung-xnk',
  'chuoi-cung-ung': 'logistics-chuoi-cung-ung-xnk',
  'xuat-nhap-khau': 'logistics-chuoi-cung-ung-xnk',
  xnk: 'logistics-chuoi-cung-ung-xnk',
};

export const DomainPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [selectedProduct, setSelectedProduct] = useState<Resource | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const domain = useMemo(() => {
    if (!slug) return undefined;
    const normalized = DOMAIN_SLUG_ALIASES[slug] || slug;
    return DOMAIN_OPTIONS.find((d) => d.slug === normalized || d.key === normalized);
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
  } = useResourceCatalog({ lockedDomainKey: domain?.key });

  const domainTotal = domain ? facetCounts.domains[domain.key] || filteredItems.length : 0;

  useSEO({
    title: domain
      ? `Công cụ mã nguồn mở ngành ${domain.name} | VibeLab Việt`
      : 'Lĩnh vực công cụ',
    description:
      domain?.description ||
      'Tuyển chọn các công cụ mã nguồn mở miễn phí theo từng lĩnh vực và ngành nghề tại VibeLab Việt.',
    canonicalUrl: domain
      ? `https://store.vneconomics.com/linh-vuc/${domain.slug}`
      : 'https://store.vneconomics.com/tai-nguyen',
    keywords: domain
      ? [domain.name, domain.shortLabel, 'phần mềm mã nguồn mở', 'công cụ chuyên ngành', 'VibeLab Việt']
      : [],
    jsonLdSchemas: domain
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: `Công cụ cho ${domain.name}`,
            description: domain.description,
            url: `https://store.vneconomics.com/linh-vuc/${domain.slug}`,
            hasPart: filteredItems.slice(0, 50).map((e) => ({
              '@type': 'SoftwareApplication',
              name: e.resource.title,
              url: `https://store.vneconomics.com/san-pham/${e.resource.slug}`,
              applicationCategory: domain.name,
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
                name: domain.name,
                item: `https://store.vneconomics.com/linh-vuc/${domain.slug}`,
              },
            ],
          },
        ]
      : [],
  });

  if (!domain) {
    return (
      <div className="bg-surface-100 min-h-[70vh] py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-white p-12 rounded-xl shadow-soft border border-slate-200">
            <ShoppingBag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-ink-900">Không tìm thấy lĩnh vực yêu cầu</h2>
            <p className="mt-2 text-sm text-ink-500">
              Lĩnh vực bạn đang tìm kiếm không tồn tại hoặc đã được cập nhật.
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
      onUpdateState={(patch) => updateState(patch)}
      onToggleArrayItem={toggleArrayItem}
      onClearAll={clearAllFilters}
    />
  );

  return (
    <div className="bg-surface-100 min-h-screen pb-20 text-ink-900">
      {/* Domain Top Banner */}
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
            <span className="text-ink-800 font-bold">{domain.name}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
                  LĨNH VỰC CHUYÊN NGÀNH
                </span>
                <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Biên tập theo tiêu chí VibeLab
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900">
                Công cụ cho ngành {domain.name}
              </h1>
              <p className="text-xs sm:text-sm text-ink-600 mt-1 max-w-2xl leading-relaxed">
                {domain.description}
              </p>
            </div>

            <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 self-start md:self-auto shadow-2xs">
              <div className="text-center px-2">
                <div className="text-lg font-black text-ink-900">{domainTotal}</div>
                <div className="text-[10px] uppercase text-ink-500 font-bold">Công cụ</div>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="text-center px-2">
                <div className="text-lg font-black text-emerald-600">{facetCounts.activity['6m']}</div>
                <div className="text-[10px] uppercase text-ink-500 font-bold" title="Số công cụ có cập nhật mã nguồn trên GitHub trong 6 tháng gần nhất">Còn cập nhật</div>
              </div>
            </div>
          </div>

          {/* Quick Cross-Domain Links */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold text-ink-500 shrink-0 mr-1">Chuyển nhanh ngành:</span>
            {DOMAIN_OPTIONS.map((d) => (
              <Link
                key={d.key}
                to={`/linh-vuc/${d.slug}`}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
                  d.key === domain.key
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-slate-50 text-ink-700 border-slate-200 hover:border-brand-300 hover:bg-brand-50'
                }`}
              >
                {d.shortLabel}
              </Link>
            ))}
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
            {(domain.key === 'marketing-ban-hang') && (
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
              lockedDomainName={domain.name}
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

            {/* Tổng quan lĩnh vực */}
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 mt-8 space-y-6 text-ink-800 shadow-soft">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-1 rounded border border-brand-200">
                  TIÊU CHÍ BIÊN TẬP & ĐÁNH GIÁ CHUYÊN NGÀNH
                </span>
                <h2 className="text-lg font-bold text-ink-900 mt-2">
                  Ứng dụng phần mềm mã nguồn mở trong lĩnh vực {domain.name}
                </h2>
                <p className="text-xs text-ink-600 mt-1 leading-relaxed">
                  Danh sách công cụ dành cho ngành <strong>{domain.name}</strong> được sắp xếp ưu
                  tiên các phần mềm chuyên ngành trực tiếp lên đầu, kết hợp cùng các công cụ hỗ trợ
                  nghiệp vụ (xử lý tài liệu, dữ liệu, tự động hóa) đã qua đối chiếu nguồn gốc GitHub.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <FileCheck2 className="w-4 h-4 text-brand-600" />
                    <span>Chủ Quyền Dữ Liệu</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    Ưu tiên các giải pháp tự lưu trữ (Self-hosted) hoặc chạy ngoại tuyến, bảo vệ dữ
                    liệu nhạy cảm của doanh nghiệp, khách hàng và bệnh nhân.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Minh Bạch Bản Quyền</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    Ghi rõ giấy phép sử dụng (MIT, Apache 2.0, GPL, MPL) giúp bộ phận IT và pháp chế
                    dễ dàng thẩm định trước khi đưa vào vận hành.
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>Chuẩn SEO, AEO & GEO</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    Cấu trúc dữ liệu Schema.org CollectionPage và SoftwareApplication hỗ trợ tra cứu
                    chính xác theo ngành nghề.
                  </p>
                </div>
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
