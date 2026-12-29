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
import { CategoryCrossLinks } from '../components/InternalHubCrossLinks';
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
import {
  useTranslation,
  getLocalizedCategory,
  getBrandName,
  getLocaleCode,
  formatNumberLocalized,
} from '../core/i18n';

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
  const { lang, tx } = useTranslation();
  const [selectedProduct, setSelectedProduct] = useState<Resource | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const category = useMemo(() => {
    if (!slug) return undefined;
    const normalizedSlug = CATEGORY_SLUG_ALIASES[slug] || slug;
    return categories.find((c) => c.slug === normalizedSlug || c.id === normalizedSlug);
  }, [slug]);

  const locCategory = useMemo(
    () => (category ? getLocalizedCategory(category, lang) : undefined),
    [category, lang]
  );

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
  const brandName = getBrandName(lang);
  const currencyCode = lang === 'en' ? 'USD' : lang === 'zh' ? 'CNY' : 'VND';

  useSEO({
    title: locCategory
      ? tx({
          vi: `${locCategory.name}: ${categoryTotal} công cụ số tuyển chọn | VibeLab Việt`,
          en: `${locCategory.name}: ${categoryTotal} Curated Tools | VibeLab Viet`,
          zh: `${locCategory.name}：${categoryTotal} 款精选工具 | VibeLab Viet`,
        })
      : tx({ vi: 'Danh mục công cụ', en: 'Tool Category', zh: '工具分类' }),
    description:
      locCategory?.description ||
      tx({
        vi: 'Khám phá các công cụ và phần mềm chọn lọc theo danh mục tại VibeLab Việt.',
        en: 'Explore curated open-source software and AI tools by category at VibeLab Viet.',
        zh: '在 VibeLab Viet 按分类探索精选开源软件与 AI 工具。',
      }),
    canonicalUrl: locCategory
      ? `https://store.vneconomics.com/danh-muc/${locCategory.slug}`
      : 'https://store.vneconomics.com/tai-nguyen',
    keywords: locCategory
      ? [
          locCategory.name,
          tx({ vi: 'công cụ số', en: 'digital tools', zh: '数字工具' }),
          tx({ vi: 'phần mềm mã nguồn mở', en: 'open-source software', zh: '开源软件' }),
          brandName,
        ]
      : [],
    jsonLdSchemas: locCategory
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: locCategory.name,
            description: locCategory.description,
            inLanguage: getLocaleCode(lang),
            url: `https://store.vneconomics.com/danh-muc/${locCategory.slug}`,
            hasPart: filteredItems.slice(0, 50).map((e) => ({
              '@type': 'SoftwareApplication',
              name: e.resource.title,
              url: `https://store.vneconomics.com/san-pham/${e.resource.slug}`,
              applicationCategory: locCategory.name,
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: currencyCode,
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
                name: tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' }),
                item: 'https://store.vneconomics.com/',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: tx({ vi: 'Sàn công cụ', en: 'Tool Mall', zh: '工具商城' }),
                item: 'https://store.vneconomics.com/tai-nguyen',
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: locCategory.name,
                item: `https://store.vneconomics.com/danh-muc/${locCategory.slug}`,
              },
            ],
          },
        ]
      : [],
  });

  if (!category || !locCategory) {
    return (
      <div className="bg-surface-100 min-h-[70vh] py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-white p-12 rounded-xl shadow-soft border border-slate-200">
            <ShoppingBag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-ink-900">
              {tx({
                vi: 'Không tìm thấy danh mục yêu cầu',
                en: 'Requested category not found',
                zh: '未找到所请求的分类',
              })}
            </h2>
            <p className="mt-2 text-sm text-ink-500">
              {tx({
                vi: 'Danh mục bạn đang tìm kiếm không tồn tại hoặc đã được cập nhật.',
                en: 'The category you are looking for does not exist or has been updated.',
                zh: '您查找的分类不存在或已更新。',
              })}
            </p>
            <Link
              to="/tai-nguyen"
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-brand-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-700 transition-colors shadow-xs"
            >
              <span>{tx({ vi: 'Về Sàn Công Cụ VibeLab', en: 'Back to VibeLab Mall', zh: '返回 VibeLab 工具商城' })}</span>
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
      <div className="bg-white border-b border-slate-200/90 py-7 shadow-xs">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center gap-2 text-xs text-ink-500 mb-3">
            <Link to="/" className="text-brand-600 hover:underline">
              {tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' })}
            </Link>
            <span>›</span>
            <Link to="/tai-nguyen" className="text-brand-600 hover:underline">
              {tx({ vi: 'Sàn công cụ', en: 'Tool Mall', zh: '工具商城' })}
            </Link>
            <span>›</span>
            <span className="text-ink-800 font-bold">{locCategory.name}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-ink-700 border border-slate-200">
                  {tx({ vi: 'CHUYÊN MỤC TUYỂN CHỌN', en: 'CURATED CATEGORY', zh: '精选专题分类' })}
                </span>
                <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  {tx({
                    vi: 'Biên tập theo tiêu chí VibeLab',
                    en: 'Curated to VibeLab criteria',
                    zh: '按 VibeLab 标准编审',
                  })}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-900">
                {locCategory.name}
              </h1>
              <p className="text-xs sm:text-sm text-ink-600 mt-1 max-w-2xl leading-relaxed">
                {locCategory.description}
              </p>
            </div>

            <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 self-start md:self-auto shadow-2xs">
              <div className="text-center px-2">
                <div className="text-lg font-black text-ink-900">{categoryTotal}</div>
                <div className="text-[10px] uppercase text-ink-500 font-bold">
                  {tx({ vi: 'Tuyển chọn', en: 'Curated', zh: '精选收录' })}
                </div>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="text-center px-2">
                <div className="text-lg font-black text-emerald-600">{facetCounts.activity['6m']}</div>
                <div
                  className="text-[10px] uppercase text-ink-500 font-bold"
                  title={tx({
                    vi: 'Số công cụ có cập nhật mã nguồn trên GitHub trong 6 tháng gần nhất',
                    en: 'Tools with GitHub code updates in the past 6 months',
                    zh: '近 6 个月在 GitHub 有代码更新的工具数',
                  })}
                >
                  {tx({ vi: 'Còn cập nhật', en: 'Active 6m', zh: '近期更新' })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 pt-6">
        <div className="flex flex-col lg:flex-row items-start gap-4 sm:gap-6">
          <aside className="hidden lg:block w-64 xl:w-72 shrink-0 bg-white p-4 rounded-xl shadow-soft border border-slate-200 sticky top-24 max-h-[calc(100vh-112px)] overflow-y-auto">
            {sidebarNode}
          </aside>

          <div className="lg:hidden w-full flex items-center justify-between bg-white border border-slate-200/90 p-3 rounded-xl shadow-soft">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 text-white font-bold text-xs rounded-lg"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>
                {tx({ vi: 'BỘ LỌC ĐA CHIỀU', en: 'FACETED FILTERS', zh: '多维筛选' })}{' '}
                {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </span>
            </button>
            <span className="text-xs text-ink-600 font-semibold tabular-nums">
              {formatNumberLocalized(filteredItems.length, lang)}{' '}
              {tx({ vi: 'công cụ', en: 'tools', zh: '款工具' })}
            </span>
          </div>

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
                    <span className="font-bold text-sm text-brand-600">
                      {tx({ vi: 'BỘ LỌC CÔNG CỤ', en: 'TOOL FILTERS', zh: '工具筛选器' })}
                    </span>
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
                    {tx({
                      vi: `Xem ${filteredItems.length} công cụ`,
                      en: `View ${filteredItems.length} tools`,
                      zh: `查看 ${filteredItems.length} 款工具`,
                    })}
                  </button>
                </div>
              </div>
            </div>
          )}

          <main className="flex-1 min-w-0 [overflow-anchor:none] w-full space-y-4">
            {category.name === 'Marketing, CRM và chăm sóc khách hàng' && (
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
              lockedCategoryName={locCategory.name}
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
                <h3 className="text-sm font-bold text-ink-800">
                  {tx({ vi: 'Không tìm thấy công cụ phù hợp', en: 'No matching tools found', zh: '未找到符合条件的工具' })}
                </h3>
                <p className="text-xs text-ink-500 mt-1">
                  {tx({
                    vi: 'Hãy thử xóa bớt bộ lọc hoặc chọn tiêu chí khác.',
                    en: 'Try clearing some filters or choosing other criteria.',
                    zh: '请尝试清除部分筛选条件或选择其他条件。',
                  })}
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-4 px-4 py-2 bg-brand-600 text-white text-xs font-bold rounded uppercase tracking-wider hover:bg-brand-700 transition-colors"
                >
                  {tx({ vi: 'XÓA BỘ LỌC', en: 'CLEAR FILTERS', zh: '清除筛选' })}
                </button>
              </div>
            )}

            <SmartPagination
              currentPage={state.page}
              totalPages={totalPages}
              onPageChange={(page) => updateState({ page }, false)}
            />

            <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 mt-8 space-y-6 text-ink-800 shadow-soft">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-brand-700 bg-brand-50 px-2.5 py-1 rounded border border-brand-200">
                  {tx({
                    vi: 'TIÊU CHÍ BIÊN TẬP & ĐÁNH GIÁ CHUYÊN MÔN',
                    en: 'EDITORIAL & TECHNICAL EVALUATION CRITERIA',
                    zh: '编辑规范与专业技术评估标准',
                  })}
                </span>
                <h2 className="text-lg font-bold text-ink-900 mt-2">
                  {tx({
                    vi: `Tổng quan thẩm định & Hướng dẫn sử dụng ngành ${locCategory.name}`,
                    en: `Editorial Overview & Usage Guide for ${locCategory.name}`,
                    zh: `${locCategory.name} 领域评估概览与使用指南`,
                  })}
                </h2>
                <p className="text-xs text-ink-600 mt-1 leading-relaxed">
                  {tx({
                    vi: `Tất cả công cụ thuộc danh mục ${locCategory.name} trên sàn VibeLab Việt đều tuân thủ nguyên tắc minh bạch mã nguồn, xác thực đường dẫn tác giả trên GitHub và phân tích rõ điều kiện môi trường chạy.`,
                    en: `All tools listed under ${locCategory.name} at VibeLab Viet follow strict source-code transparency, verified GitHub author attribution, and explicit runtime condition breakdowns.`,
                    zh: `VibeLab Viet 收录的 ${locCategory.name} 分类工具均严格遵守源码透明原则、核验 GitHub 原作者仓库直链并明晰列出运行环境要求。`,
                  })}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <FileCheck2 className="w-4 h-4 text-brand-600" />
                    <span>{tx({ vi: 'Minh Bạch Giấy Phép', en: 'License Transparency', zh: '开源协议透明' })}</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    {tx({
                      vi: 'Ưu tiên các công cụ phát hành theo giấy phép mở (MIT, Apache 2.0, GPL), phân biệt rõ quyền dùng cá nhân và doanh nghiệp.',
                      en: 'Highlights open-source licenses (MIT, Apache 2.0, GPL) so personal and enterprise usage rights are clear upfront.',
                      zh: '清晰标注 MIT、Apache 2.0、GPL 等开源许可证，便于个人与企业用户快速评估商用合规性。',
                    })}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>{tx({ vi: 'Cảnh Báo Phần Cứng', en: 'Hardware Notes', zh: '硬件需求提示' })}</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    {tx({
                      vi: 'Ghi rõ yêu cầu RAM, GPU VRAM, phiên bản Python hoặc Node.js để người dùng đánh giá trước khi cài đặt.',
                      en: 'Documents RAM, GPU VRAM, Python, or Node.js requirements before you spend time installing.',
                      zh: '明确列出内存、GPU 显存及 Python/Node.js 版本需求，帮助您在安装前做好充分评估。',
                    })}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>{tx({ vi: 'Chuẩn SEO, AEO & GEO', en: 'SEO, AEO & GEO Ready', zh: '结构化数据标准' })}</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    {tx({
                      vi: 'Dữ liệu có cấu trúc CollectionPage, SoftwareApplication và BreadcrumbList hỗ trợ các công cụ tìm kiếm và mô hình ngôn ngữ lớn (LLMs).',
                      en: 'Structured Schema.org CollectionPage, SoftwareApplication, and BreadcrumbList metadata built for search engines and LLMs.',
                      zh: '内置 CollectionPage、SoftwareApplication 与 BreadcrumbList 结构化数据，全面适配搜索引擎与大语言模型检索。',
                    })}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 text-xs text-ink-400 flex items-center justify-between">
                <span>
                  {tx({
                    vi: 'Danh mục cập nhật lần cuối: 2026-12-10',
                    en: 'Category last updated: 2026-12-10',
                    zh: '分类最近更新：2026-12-10',
                  })}
                </span>
                <span className="font-semibold text-ink-700">
                  {tx({
                    vi: 'Ban Biên Tập VibeLab Việt',
                    en: 'VibeLab Viet Editorial Desk',
                    zh: 'VibeLab Viet 编辑部',
                  })}
                </span>
              </div>
            </div>

            <CategoryCrossLinks categorySlug={category.slug} />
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
