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
import { DomainCrossLinks } from '../components/InternalHubCrossLinks';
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
  getLocalizedDomain,
  getBrandName,
  getLocaleCode,
  formatNumberLocalized,
} from '../core/i18n';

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
  const { lang, tx } = useTranslation();
  const [selectedProduct, setSelectedProduct] = useState<Resource | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const domain = useMemo(() => {
    if (!slug) return undefined;
    const normalized = DOMAIN_SLUG_ALIASES[slug] || slug;
    return DOMAIN_OPTIONS.find((d) => d.slug === normalized || d.key === normalized);
  }, [slug]);

  const locDomain = useMemo(
    () => (domain ? getLocalizedDomain(domain, lang) : undefined),
    [domain, lang]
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
  } = useResourceCatalog({ lockedDomainKey: domain?.key });

  const domainTotal = domain ? facetCounts.domains[domain.key] || filteredItems.length : 0;
  const brandName = getBrandName(lang);
  const currencyCode = lang === 'en' ? 'USD' : lang === 'zh' ? 'CNY' : 'VND';

  useSEO({
    title: locDomain
      ? tx({
          vi: `Công cụ mã nguồn mở ngành ${locDomain.name} | VibeLab Việt`,
          en: `Open-Source Tools for ${locDomain.name} | VibeLab Viet`,
          zh: `${locDomain.name} 开源数字工具 | VibeLab Viet`,
        })
      : tx({ vi: 'Lĩnh vực công cụ', en: 'Industry Domain', zh: '行业领域' }),
    description:
      locDomain?.description ||
      tx({
        vi: 'Tuyển chọn các công cụ mã nguồn mở miễn phí theo từng lĩnh vực và ngành nghề tại VibeLab Việt.',
        en: 'Curated free open-source tools organized by industry domain at VibeLab Viet.',
        zh: 'VibeLab Viet 按不同行业与专业领域精选的免费开源工具集。',
      }),
    canonicalUrl: locDomain
      ? `https://store.vneconomics.com/linh-vuc/${locDomain.slug}`
      : 'https://store.vneconomics.com/tai-nguyen',
    keywords: locDomain
      ? [
          locDomain.name,
          locDomain.shortLabel,
          tx({ vi: 'phần mềm mã nguồn mở', en: 'open-source software', zh: '开源软件' }),
          tx({ vi: 'công cụ chuyên ngành', en: 'industry tools', zh: '行业专用工具' }),
          brandName,
        ]
      : [],
    jsonLdSchemas: locDomain
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: tx({
              vi: `Công cụ cho ${locDomain.name}`,
              en: `Tools for ${locDomain.name}`,
              zh: `${locDomain.name} 精选工具`,
            }),
            description: locDomain.description,
            inLanguage: getLocaleCode(lang),
            url: `https://store.vneconomics.com/linh-vuc/${locDomain.slug}`,
            hasPart: filteredItems.slice(0, 50).map((e) => ({
              '@type': 'SoftwareApplication',
              name: e.resource.title,
              url: `https://store.vneconomics.com/san-pham/${e.resource.slug}`,
              applicationCategory: locDomain.name,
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
                name: locDomain.name,
                item: `https://store.vneconomics.com/linh-vuc/${locDomain.slug}`,
              },
            ],
          },
        ]
      : [],
  });

  if (!domain || !locDomain) {
    return (
      <div className="bg-surface-100 min-h-[70vh] py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-white p-12 rounded-xl shadow-soft border border-slate-200">
            <ShoppingBag className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-ink-900">
              {tx({
                vi: 'Không tìm thấy lĩnh vực yêu cầu',
                en: 'Requested domain not found',
                zh: '未找到所请求的行业领域',
              })}
            </h2>
            <p className="mt-2 text-sm text-ink-500">
              {tx({
                vi: 'Lĩnh vực bạn đang tìm kiếm không tồn tại hoặc đã được cập nhật.',
                en: 'The domain you are looking for does not exist or has been updated.',
                zh: '您查找的行业领域不存在或已更新。',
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
            <span className="text-ink-800 font-bold">{locDomain.name}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
                  {tx({ vi: 'LĨNH VỰC CHUYÊN NGÀNH', en: 'INDUSTRY DOMAIN', zh: '行业专题领域' })}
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
                {tx({
                  vi: `Công cụ cho ngành ${locDomain.name}`,
                  en: `Open-Source Tools for ${locDomain.name}`,
                  zh: `${locDomain.name} 精选工具集`,
                })}
              </h1>
              <p className="text-xs sm:text-sm text-ink-600 mt-1 max-w-2xl leading-relaxed">
                {locDomain.description}
              </p>
            </div>

            <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200 self-start md:self-auto shadow-2xs">
              <div className="text-center px-2">
                <div className="text-lg font-black text-ink-900">{domainTotal}</div>
                <div className="text-[10px] uppercase text-ink-500 font-bold">
                  {tx({ vi: 'Công cụ', en: 'Tools', zh: '款工具' })}
                </div>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="text-center px-2">
                <div className="text-lg font-black text-emerald-600">{facetCounts.activity['6m']}</div>
                <div
                  className="text-[10px] uppercase text-ink-500 font-bold"
                  title={tx({
                    vi: 'Số công cụ có cập nhật mã nguồn trên GitHub trong 6 tháng gần nhất',
                    en: 'Tools updated on GitHub within the last 6 months',
                    zh: '近 6 个月在 GitHub 有更新的工具数量',
                  })}
                >
                  {tx({ vi: 'Còn cập nhật', en: 'Active 6m', zh: '近期更新' })}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold text-ink-500 shrink-0 mr-1">
              {tx({ vi: 'Chuyển nhanh ngành:', en: 'Switch domain:', zh: '快速切换领域:' })}
            </span>
            {DOMAIN_OPTIONS.map((d) => {
              const ld = getLocalizedDomain(d, lang);
              return (
                <Link
                  key={d.key}
                  to={`/linh-vuc/${d.slug}`}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
                    d.key === domain.key
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-slate-50 text-ink-700 border-slate-200 hover:border-brand-300 hover:bg-brand-50'
                  }`}
                >
                  {ld.shortLabel}
                </Link>
              );
            })}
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
            {domain.key === 'marketing-ban-hang' && (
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
              lockedDomainName={locDomain.name}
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
                    vi: 'TIÊU CHÍ BIÊN TẬP & ĐÁNH GIÁ CHUYÊN NGÀNH',
                    en: 'DOMAIN EDITORIAL & TECHNICAL STANDARDS',
                    zh: '行业领域编审与评估标准',
                  })}
                </span>
                <h2 className="text-lg font-bold text-ink-900 mt-2">
                  {tx({
                    vi: `Ứng dụng phần mềm mã nguồn mở trong lĩnh vực ${locDomain.name}`,
                    en: `Open-Source Adoption in ${locDomain.name}`,
                    zh: `${locDomain.name} 领域的开源软件实践`,
                  })}
                </h2>
                <p className="text-xs text-ink-600 mt-1 leading-relaxed">
                  {tx({
                    vi: `Danh sách công cụ dành cho ngành ${locDomain.name} được sắp xếp ưu tiên các phần mềm chuyên ngành trực tiếp lên đầu, kết hợp cùng các công cụ hỗ trợ nghiệp vụ (xử lý tài liệu, dữ liệu, tự động hóa) đã qua đối chiếu nguồn gốc GitHub.`,
                    en: `Tools curated for ${locDomain.name} prioritize specialized core software first, paired with supporting productivity, data, and automation utilities verified against their GitHub source.`,
                    zh: `面向 ${locDomain.name} 领域的工具清单优先展示核心行业软件，并结合经 GitHub 官方源头核验的文档、数据与自动化辅助工具。`,
                  })}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <FileCheck2 className="w-4 h-4 text-brand-600" />
                    <span>{tx({ vi: 'Chủ Quyền Dữ Liệu', en: 'Data Sovereignty', zh: '数据主权与隐私' })}</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    {tx({
                      vi: 'Ưu tiên các giải pháp tự lưu trữ (Self-hosted) hoặc chạy ngoại tuyến, bảo vệ dữ liệu nhạy cảm của doanh nghiệp và khách hàng.',
                      en: 'Prioritizes self-hosted and offline-capable solutions to protect sensitive business and customer records.',
                      zh: '优先收录支持自托管 (Self-hosted) 或本地离线运行的方案，全力保障企业与客户敏感数据安全。',
                    })}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>{tx({ vi: 'Minh Bạch Bản Quyền', en: 'License Clarity', zh: '授权协议清晰' })}</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    {tx({
                      vi: 'Ghi rõ giấy phép sử dụng (MIT, Apache 2.0, GPL, MPL) giúp bộ phận IT và pháp chế dễ dàng thẩm định trước khi đưa vào vận hành.',
                      en: 'Explicitly lists MIT, Apache 2.0, GPL, and MPL licenses so IT and legal teams can evaluate deployment early.',
                      zh: '清晰标注 MIT、Apache 2.0、GPL、MPL 等协议，助力 IT 与法务团队在部署前快速合规评审。',
                    })}
                  </p>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-1.5 font-bold text-ink-900 mb-1">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>{tx({ vi: 'Chuẩn SEO, AEO & GEO', en: 'SEO, AEO & GEO Ready', zh: '结构化数据规范' })}</span>
                  </div>
                  <p className="text-ink-600 leading-normal">
                    {tx({
                      vi: 'Cấu trúc dữ liệu Schema.org CollectionPage và SoftwareApplication hỗ trợ tra cứu chính xác theo ngành nghề.',
                      en: 'Schema.org CollectionPage and SoftwareApplication markup structured for accurate industry lookup.',
                      zh: '采用 Schema.org CollectionPage 与 SoftwareApplication 结构化数据，支持按行业精准索引。',
                    })}
                  </p>
                </div>
              </div>
            </div>

            <DomainCrossLinks domainKey={domain.key} />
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
