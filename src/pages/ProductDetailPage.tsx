import React, { useMemo, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import {
  Star,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  HelpCircle,
  Download,
  ArrowLeft,
  Truck,
  ShieldCheck,
  RotateCcw,
  Bookmark,
  Building2,
  Cpu,
  Heart,
  Layers,
  Store,
  MessageCircle,
} from 'lucide-react';
import { DeferredReviewSection } from '../components/DeferredReviewSection';
import { RESOURCE_COUNT } from 'virtual:vne-stats';
import { categories } from '../data/categories';
import { getProductCover } from '../utils/imageGenerator';
import { ProductCard } from '../components/ProductCard';
import { useSEO } from '../utils/useSEO';
import { resourceSlugAliases } from '../data/resourceAliases';
import { ResourceContent } from '../components/ResourceContent';
import { PageLoadError } from '../components/PageLoadError';
import { toolPages, usePageData } from '../utils/pageData';
import { peekTool } from '../utils/lazyData';
import {
  useTranslation,
  getLocalizedCategory,
  getNeedLabel,
  getBrandName,
  getLocaleCode,
  formatNumberLocalized,
  formatDateLocalized,
} from '../core/i18n';

const SITE = 'https://store.vneconomics.com';

export const ProductDetailPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { lang, tx } = useTranslation();
  const [selectedEnv, setSelectedEnv] = useState<'All' | 'Windows' | 'macOS' | 'Linux'>('All');
  const [isLiked, setIsLiked] = useState(false);

  const { data, status, retry } = usePageData(toolPages, slug, lang);
  // Đi từ sàn hoặc trang chủ sang: hiện ngay phần đã có trong bộ nhớ, phần còn lại tới sau
  const inMemory = useMemo(() => peekTool(slug, lang), [slug, lang]);
  const product = data?.resource ?? inMemory;
  const relatedProducts = data?.related ?? [];
  const relatedGuides = data?.guides ?? [];
  const relatedDomains = data?.domains ?? [];
  const relatedCompanies = data?.relatedCompanies ?? [];
  const aiMarketLink = Boolean(data?.aiMarketLink);

  const categoryObj = useMemo(() => {
    if (!product) return null;
    const found = categories.find((c) => c.name.toLowerCase() === product.category.toLowerCase());
    return found ? getLocalizedCategory(found, lang) : null;
  }, [product, lang]);

  const coverUrl = product
    ? getProductCover({
        title: product.title,
        category: product.category,
        need: product.need,
        stars: product.stars,
        slug: product.slug,
      })
    : '';

  const brandName = getBrandName(lang);
  const currencyCode = lang === 'en' ? 'USD' : lang === 'zh' ? 'CNY' : 'VND';

  const formatStarCount = (stars: number | null) => {
    if (!stars) return tx({ vi: 'Chưa có số liệu', en: 'No data yet', zh: '暂无数据' });
    return stars >= 1000 ? `${(stars / 1000).toFixed(1)}k` : formatNumberLocalized(stars, lang);
  };

  const faqItems = useMemo(() => {
    if (!product) return [];
    const shortTitle = product.title.split(/[:：]/)[0].trim();
    const needLabel = getNeedLabel(product.need, lang);
    const observedText = formatDateLocalized(product.observed_at, lang);
    return [
      {
        q: tx({
          vi: `Công cụ ${shortTitle} dùng để làm gì?`,
          en: `What is ${shortTitle} used for?`,
          zh: `${shortTitle} 主要用于什么场景？`,
        }),
        a: tx({
          vi: `${product.excerpt} Mục đích chính là phục vụ nhu cầu "${needLabel}".`,
          en: `${product.excerpt} Its primary use case is "${needLabel}".`,
          zh: `${product.excerpt} 核心适用场景为“${needLabel}”。`,
        }),
      },
      {
        q: tx({
          vi: 'Điều kiện và môi trường cài đặt như thế nào?',
          en: 'What are the installation requirements and supported environments?',
          zh: '安装前提条件与运行环境要求是什么？',
        }),
        a:
          product.requirements ||
          tx({
            vi: 'Yêu cầu môi trường chạy phù hợp với tài liệu tác giả. Khuyến nghị kiểm tra kỹ README.',
            en: 'Check the official repository README for exact runtime and OS dependencies.',
            zh: '请参阅原作者仓库 README 文档以了解具体运行环境与系统依赖。',
          }),
      },
      {
        q: tx({
          vi: 'Giấy phép và chi phí sử dụng có miễn phí không?',
          en: 'What is the license and is it free to use?',
          zh: '开源许可证及使用费用情况如何？',
        }),
        a:
          product.license ||
          tx({
            vi: 'Mã nguồn mở miễn phí 100%, phân phối theo giấy phép của tác giả trên kho GitHub chính thức.',
            en: 'Distributed under the author’s open-source license on the official GitHub repository.',
            zh: '基于原作者在官方 GitHub 仓库发布的开源协议免费提供。',
          }),
      },
      {
        q: tx({
          vi: 'Mức độ kiểm chứng và an toàn của phần mềm này ra sao?',
          en: 'How is this tool verified for authenticity and safety?',
          zh: '该软件的核验方式与安全性如何保障？',
        }),
        a: tx({
          vi: `Ban biên tập đã đối chiếu thông tin với kho mã nguồn gốc của tác giả vào ngày ${observedText}. VibeLab Việt chỉ dẫn link về kho chính thức, không phân phối lại bản cài đặt. Bạn vẫn nên đọc README, kiểm tra giấy phép và chỉ tải bản phát hành từ nguồn gốc của tác giả.`,
          en: `Our editorial team verified repository metadata against the author's official source on ${observedText}. VibeLab Viet links directly to the upstream repo and never re-hosts binaries. Always inspect the README and LICENSE before installing.`,
          zh: `编辑团队已于 ${observedText} 与原作者官方代码仓库完成信息核对。VibeLab Viet 仅提供直连官方仓库的链接，不重新托管安装包。安装前请务必自行阅读 README 与 LICENSE。`,
        }),
      },
    ];
  }, [product, lang]);

  const shortTitle = product ? product.title.split(/[:：]/)[0].trim() : '';

  useSEO({
    title: product
      ? tx({
          vi: `${shortTitle}: công dụng, cài đặt, giấy phép | VibeLab Việt`,
          en: `${shortTitle}: Features, Setup & License | VibeLab Viet`,
          zh: `${shortTitle}：功能摘要、安装条件与开源协议 | VibeLab Viet`,
        })
      : tx({ vi: 'Chi tiết công cụ', en: 'Tool Details', zh: '工具详情' }),
    description:
      product?.excerpt ||
      tx({
        vi: 'Đánh giá chi tiết, thông số kỹ thuật và hướng dẫn sử dụng công cụ.',
        en: 'Detailed overview, runtime specs, and documentation links for this tool.',
        zh: '查看该开源工具的详细功能说明、运行环境参数与官方文档直链。',
      }),
    canonicalUrl: product ? `${SITE}/san-pham/${product.slug}` : `${SITE}/tai-nguyen`,
    ogType: 'article',
    publishedTime: product?.observed_at,
    modifiedTime: product?.observed_at,
    keywords: product
      ? [
          shortTitle,
          categoryObj?.name || product.category,
          getNeedLabel(product.need, lang),
          tx({ vi: 'công cụ AI', en: 'AI tool', zh: 'AI 工具' }),
          tx({ vi: 'mã nguồn mở', en: 'open-source', zh: '开源软件' }),
          brandName,
        ]
      : [],
    jsonLdSchemas: product
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: product.title,
            description: product.excerpt,
            inLanguage: getLocaleCode(lang),
            url: `${SITE}/san-pham/${product.slug}`,
            applicationCategory: categoryObj?.name || product.category,
            operatingSystem: product.requirements || 'Windows, macOS, Linux',
            license: product.license,
            sameAs: product.source_url,
            dateModified: product.observed_at,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: currencyCode,
              availability: 'https://schema.org/InStock',
            },
            author: {
              '@type': 'Organization',
              name:
                product.source_url.replace(/^https?:\/\/(www\.)?github\.com\//, '').split('/')[0] ||
                tx({ vi: 'Tác giả mã nguồn mở', en: 'Open-Source Author', zh: '开源作者' }),
              url: product.source_url,
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' }),
                item: `${SITE}/`,
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: categoryObj?.name || product.category,
                item: categoryObj
                  ? `${SITE}/danh-muc/${categoryObj.slug}`
                  : `${SITE}/tai-nguyen`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: product.title,
                item: `${SITE}/san-pham/${product.slug}`,
              },
            ],
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqItems.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: {
                '@type': 'Answer',
                text: f.a,
              },
            })),
          },
        ]
      : [],
  });

  if (!product) {
    const aliasTarget = resourceSlugAliases[slug];
    if (aliasTarget) return <Navigate to={`/san-pham/${aliasTarget}`} replace />;
    if (status === 'loading') return <div className="min-h-[70vh]" aria-busy="true" />;
    if (status === 'error') return <PageLoadError onRetry={retry} />;
    return (
      <div className="bg-surface-100 min-h-[70vh] py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-white p-12 rounded-xl shadow-soft border border-slate-200">
            <h2 className="text-xl font-bold text-ink-900">
              {tx({ vi: 'Không tìm thấy sản phẩm', en: 'Tool not found', zh: '未找到该工具' })}
            </h2>
            <p className="mt-2 text-sm text-ink-500">
              {tx({
                vi: 'Sản phẩm bạn đang tìm kiếm không tồn tại hoặc đã được cập nhật đường dẫn.',
                en: 'The tool you are looking for does not exist or its URL has changed.',
                zh: '您查找的工具不存在或链接已更新。',
              })}
            </p>
            <Link
              to="/tai-nguyen"
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-brand-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-700 transition-colors shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{tx({ vi: 'Về Sàn Công Cụ VibeLab', en: 'Back to VibeLab Mall', zh: '返回 VibeLab 工具商城' })}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-100 min-h-screen py-5 text-ink-900">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 space-y-4">
        <nav className="flex items-center gap-2 text-xs text-ink-500 flex-wrap">
          <Link to="/" className="text-brand-600 hover:underline">
            {tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' })}
          </Link>
          <span>›</span>
          <Link to="/tai-nguyen" className="text-brand-600 hover:underline">
            {tx({ vi: 'Sàn công cụ', en: 'Tool Mall', zh: '工具商城' })}
          </Link>
          <span>›</span>
          {categoryObj ? (
            <Link to={`/danh-muc/${categoryObj.slug}`} className="text-brand-600 hover:underline">
              {categoryObj.name}
            </Link>
          ) : (
            <span>{product.category}</span>
          )}
          <span>›</span>
          <span className="text-ink-800 font-semibold truncate max-w-md">{product.title}</span>
        </nav>

        <div className="bg-white rounded-xl shadow-soft border border-slate-200 p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-50 group">
                <img
                  src={coverUrl}
                  alt={product.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                  <span className="bg-brand-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs">
                    {tx({ vi: 'Tuyển Chọn+', en: 'Curated+', zh: '精选+' })}
                  </span>
                  <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>{tx({ vi: 'Đã biên tập', en: 'Reviewed', zh: '已编审' })}</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((idx) => (
                  <div
                    key={idx}
                    className={`aspect-video rounded overflow-hidden border-2 cursor-pointer transition-all ${
                      idx === 1 ? 'border-brand-600' : 'border-slate-200 hover:border-brand-400'
                    }`}
                  >
                    <img src={coverUrl} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-ink-500">
                <div className="flex items-center gap-3">
                  <span className="font-medium text-ink-700">
                    {tx({ vi: 'Chia sẻ:', en: 'Share:', zh: '分享:' })}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">
                      f
                    </button>
                    <button className="w-6 h-6 rounded-full bg-cyan-600 text-white flex items-center justify-center font-bold text-[10px]">
                      t
                    </button>
                    <button className="w-6 h-6 rounded-full bg-slate-700 text-white flex items-center justify-center font-bold text-[10px]">
                      m
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => setIsLiked(!isLiked)}
                  className="flex items-center gap-1 text-ink-600 hover:text-brand-600 transition-colors"
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                  <span>
                    {isLiked
                      ? tx({ vi: 'Đã thích', en: 'Liked', zh: '已喜欢' })
                      : tx({ vi: 'Thích', en: 'Like', zh: '喜欢' })}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-[11px] text-ink-600">
                <div className="flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                  <span>{tx({ vi: 'Mã mở 100%', en: '100% Open', zh: '100% 开源' })}</span>
                </div>
                <div className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{tx({ vi: 'Có biên tập', en: 'Curated', zh: '人工编审' })}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                  <span>{tx({ vi: 'Nhận link tức thì', en: 'Direct Repo', zh: '官方直链' })}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div>
                <div className="flex items-start gap-2">
                  <span className="bg-brand-600 text-white text-[11px] font-black px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                    {tx({ vi: 'Tuyển Chọn+', en: 'Curated+', zh: '精选+' })}
                  </span>
                  <h1 className="text-lg sm:text-xl font-bold text-ink-900 leading-snug">
                    {product.title}
                  </h1>
                </div>

                <div className="flex items-center gap-4 mt-2.5 text-xs text-ink-500 pb-3 border-b border-slate-100 flex-wrap">
                  <div className="flex items-center gap-1 border-r border-slate-200 pr-4">
                    <Star className="w-3.5 h-3.5 fill-current text-amber-500" />
                    <span className="font-bold text-ink-800">{formatStarCount(product.stars)}</span>
                    <span className="text-ink-500 ml-1">
                      {tx({ vi: 'sao GitHub', en: 'GitHub stars', zh: 'GitHub 星标' })}
                    </span>
                  </div>
                  <div className="border-r border-slate-200 pr-4">
                    <span className="text-ink-500">
                      {tx({ vi: 'Đối chiếu ngày ', en: 'Verified ', zh: '核验于 ' })}
                    </span>
                    <span className="font-bold text-ink-800">
                      {formatDateLocalized(product.observed_at, lang)}
                    </span>
                  </div>
                  <span className="text-ink-400 text-[11px]">
                    {tx({
                      vi: 'Số sao lấy từ GitHub tại ngày đối chiếu',
                      en: 'Star count snapshot from GitHub on verification date',
                      zh: '星标数记录自上述核验日期的 GitHub 实时快照',
                    })}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200/90 rounded-lg p-4 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-ink-500 font-medium">
                      {tx({ vi: 'Bản quyền:', en: 'License:', zh: '开源协议:' })}
                    </span>
                    <span className="text-xs font-bold text-ink-900 bg-white border border-slate-200 px-2 py-0.5 rounded">
                      {product.license || tx({ vi: 'Mã Nguồn Mở Tự Do', en: 'Open-Source License', zh: '开源软件协议' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{tx({ vi: 'Nguồn gốc chính thức', en: 'Official Source', zh: '官方原版仓库' })}</span>
                  </div>
                </div>
                <p className="text-xs text-ink-600 leading-relaxed">
                  {tx({
                    vi: 'Ban biên tập VibeLab Việt tóm tắt công dụng, điều kiện và giới hạn bằng tiếng Việt, kèm link về kho lưu trữ gốc của tác giả.',
                    en: 'The VibeLab Viet editorial desk summarizes features, prerequisites, and limits alongside a direct link to the author repository.',
                    zh: 'VibeLab Viet 编辑团队为您梳理核心功能、运行前提与使用限制，并附上原作者官方仓库直连地址。',
                  })}
                </p>
              </div>

              <div className="grid grid-cols-12 gap-3 text-xs items-start pt-2 border-t border-slate-100">
                <div className="col-span-3 text-ink-500">
                  {tx({ vi: 'Phân phối', en: 'Distribution', zh: '分发来源' })}
                </div>
                <div className="col-span-9 space-y-1">
                  <div className="flex items-center gap-2 text-ink-800 font-semibold">
                    <Truck className="w-4 h-4 text-brand-600" />
                    <span>
                      {tx({
                        vi: 'Kho lưu trữ GitHub chính thức',
                        en: 'Official GitHub Repository',
                        zh: '官方 GitHub 开源仓库',
                      })}
                    </span>
                  </div>
                  <div className="text-ink-500 text-[11px]">
                    {tx({ vi: 'Khả dụng:', en: 'Availability:', zh: '获取方式:' })}{' '}
                    <span className="text-emerald-700 font-semibold">
                      {tx({
                        vi: 'Mã nguồn mở, truy cập trực tiếp',
                        en: 'Open-source, direct upstream access',
                        zh: '开源开放，直连原仓库获取',
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-3 text-xs items-center pt-2 border-t border-slate-100">
                <div className="col-span-3 text-ink-500">
                  {tx({ vi: 'Nhu Cầu', en: 'Use Case', zh: '适用场景' })}
                </div>
                <div className="col-span-9">
                  <span className="px-3 py-1 bg-slate-100 rounded font-semibold text-ink-800">
                    {getNeedLabel(product.need, lang)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-3 text-xs items-center">
                <div className="col-span-3 text-ink-500">
                  {tx({ vi: 'Hệ Điều Hành', en: 'OS Support', zh: '操作系统' })}
                </div>
                <div className="col-span-9 flex items-center gap-2 flex-wrap">
                  {(['All', 'Windows', 'macOS', 'Linux'] as const).map((env) => (
                    <button
                      key={env}
                      onClick={() => setSelectedEnv(env)}
                      className={`px-3 py-1.5 rounded border text-xs font-semibold transition-all ${
                        selectedEnv === env
                          ? 'border-brand-600 text-brand-600 bg-brand-50'
                          : 'border-slate-200 text-ink-700 hover:border-slate-300'
                      }`}
                    >
                      {env}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setIsLiked(!isLiked)}
                  className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-ink-700 hover:text-brand-600 hover:border-brand-400 font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-2xs"
                >
                  <Bookmark className={`w-4 h-4 ${isLiked ? 'fill-brand-600 text-brand-600' : ''}`} />
                  <span>
                    {isLiked
                      ? tx({ vi: 'Đã lưu', en: 'Saved', zh: '已收藏' })
                      : tx({ vi: 'Lưu công cụ', en: 'Save tool', zh: '收藏工具' })}
                  </span>
                </button>

                <a
                  href={product.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-2xs transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {tx({
                      vi: 'MỞ KHO MÃ NGUỒN GITHUB',
                      en: 'OPEN OFFICIAL GITHUB REPO',
                      zh: '打开官方 GITHUB 仓库',
                    })}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-ink-600">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold text-ink-800">
                  {tx({ vi: 'Cam Kết Vneconomics:', en: 'Vneconomics Commitment:', zh: 'Vneconomics 承诺:' })}
                </span>
                <span className="text-ink-500">
                  {tx({
                    vi: 'Chỉ dẫn link về kho gốc của tác giả, không phân phối lại bản cài',
                    en: 'Links strictly to the original author repo; never re-hosts binaries',
                    zh: '仅直连原作者官方仓库，绝不二次打包分发安装文件',
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Shop / Publisher Profile Bar */}
        <div className="bg-white rounded-xl shadow-soft border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-slate-800 text-white flex items-center justify-center font-black text-xl shadow-xs">
                VNE
              </div>
              <span className="absolute -bottom-1 -right-1 bg-brand-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded">
                STORE
              </span>
            </div>
            <div>
              <h3 className="font-bold text-ink-900 text-sm flex items-center gap-1.5">
                <span>
                  {tx({
                    vi: 'Ban Biên Tập VibeLab Việt',
                    en: 'VibeLab Viet Editorial Desk',
                    zh: 'VibeLab Viet 编辑部',
                  })}
                </span>
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 fill-brand-600" />
              </h3>
              <p className="text-[11px] text-ink-400 mt-0.5">
                {tx({
                  vi: 'Biên tập độc lập • Vneconomics',
                  en: 'Independent Curation • Vneconomics',
                  zh: '独立编审 • Vneconomics',
                })}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <a
                  href="https://github.com/johntroger/vneconomics-store"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 rounded border border-brand-600 text-brand-700 bg-brand-50 text-[11px] font-bold flex items-center gap-1 hover:bg-brand-100 transition-colors"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>{tx({ vi: 'Đóng Góp Repo', en: 'Contribute on Repo', zh: '参与开源贡献' })}</span>
                </a>
                <Link
                  to="/tai-nguyen"
                  className="px-3 py-1 rounded border border-slate-300 text-ink-700 bg-white text-[11px] font-medium flex items-center gap-1 hover:bg-slate-50 transition-colors"
                >
                  <Store className="w-3 h-3" />
                  <span>{tx({ vi: 'Xem Toàn Bộ Sàn', en: 'Browse Full Mall', zh: '浏览全部工具' })}</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 text-xs text-ink-600 border-t md:border-t-0 md:border-l border-slate-200 pt-4 md:pt-0 md:pl-6">
            <div>
              <span className="text-ink-400 block text-[11px]">
                {tx({ vi: 'Biên Tập', en: 'Language', zh: '语言版本' })}
              </span>
              <span className="font-bold text-brand-600 text-sm">
                {tx({ vi: 'Tiếng Việt', en: 'English', zh: '简体中文' })}
              </span>
            </div>
            <div>
              <span className="text-ink-400 block text-[11px]">
                {tx({ vi: 'Sản Phẩm', en: 'Catalog', zh: '收录规模' })}
              </span>
              <span className="font-bold text-brand-600 text-sm">
                {formatNumberLocalized(RESOURCE_COUNT, lang)}{' '}
                {tx({ vi: 'công cụ', en: 'tools', zh: '款工具' })}
              </span>
            </div>
            <div>
              <span className="text-ink-400 block text-[11px]">
                {tx({ vi: 'Tỉ Lệ Minh Bạch', en: 'Transparency', zh: '透明率' })}
              </span>
              <span className="font-bold text-emerald-600 text-sm">100%</span>
            </div>
            <div>
              <span className="text-ink-400 block text-[11px]">
                {tx({ vi: 'Cập Nhật', en: 'Verified', zh: '最近核验' })}
              </span>
              <span className="font-bold text-ink-800 text-sm">
                {formatDateLocalized(product.observed_at, lang)}
              </span>
            </div>
            <div>
              <span className="text-ink-400 block text-[11px]">
                {tx({ vi: 'Chính Sách', en: 'Policy', zh: '开源政策' })}
              </span>
              <span className="font-bold text-ink-800 text-sm">
                {tx({ vi: 'Mã nguồn mở', en: 'Open-source', zh: '开源优先' })}
              </span>
            </div>
            <div>
              <span className="text-ink-400 block text-[11px]">
                {tx({ vi: 'Môi Trường Thử Nghiệm', en: 'Test Environment', zh: '测试环境' })}
              </span>
              <span className="font-bold text-ink-800 text-sm">Windows, Ubuntu</span>
            </div>
          </div>
        </div>

        {/* Specifications & Description Card */}
        <div className="bg-white rounded-xl shadow-soft border border-slate-200 p-6 space-y-8">
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider bg-slate-50 p-3 rounded text-ink-900 border-l-4 border-brand-600">
              {tx({
                vi: 'CHI TIẾT CÔNG CỤ & THÔNG SỐ KỸ THUẬT',
                en: 'TOOL DETAILS & TECHNICAL SPECIFICATIONS',
                zh: '工具详情与技术规格参数',
              })}
            </h2>
            <div className="space-y-2.5 text-xs">
              <div className="grid grid-cols-12 py-1">
                <span className="col-span-3 text-ink-400">
                  {tx({ vi: 'Danh Mục', en: 'Category', zh: '所属分类' })}
                </span>
                <span className="col-span-9 text-brand-600 font-medium">
                  <Link to="/" className="hover:underline">
                    {brandName}
                  </Link>{' '}
                  ›{' '}
                  <Link to="/tai-nguyen" className="hover:underline">
                    {tx({ vi: 'Sàn Công Cụ', en: 'Tool Mall', zh: '工具商城' })}
                  </Link>{' '}
                  ›{' '}
                  {categoryObj ? (
                    <Link to={`/danh-muc/${categoryObj.slug}`} className="hover:underline">
                      {categoryObj.name}
                    </Link>
                  ) : (
                    product.category
                  )}
                </span>
              </div>
              {relatedDomains.length > 0 && (
                <div className="grid grid-cols-12 py-1 items-center">
                  <span className="col-span-3 text-ink-400">
                    {tx({ vi: 'Lĩnh vực ứng dụng', en: 'Industry Domains', zh: '适用行业领域' })}
                  </span>
                  <span className="col-span-9 flex flex-wrap gap-1.5">
                    {relatedDomains.map((dom) => (
                      <Link
                        key={dom.slug}
                        to={dom.href}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 font-semibold transition-colors"
                      >
                        <Layers className="w-3 h-3" />
                        <span>{dom.name}</span>
                      </Link>
                    ))}
                  </span>
                </div>
              )}
              <div className="grid grid-cols-12 py-1">
                <span className="col-span-3 text-ink-400">
                  {tx({ vi: 'Tình trạng kho', en: 'Status', zh: '获取状态' })}
                </span>
                <span className="col-span-9 text-ink-800 font-medium">
                  {tx({ vi: 'Sẵn sàng phân phối', en: 'Available upstream', zh: '可正常访问获取' })}
                </span>
              </div>
              <div className="grid grid-cols-12 py-1">
                <span className="col-span-3 text-ink-400">
                  {tx({ vi: 'Nguồn gốc', en: 'Source', zh: '项目来源' })}
                </span>
                <span className="col-span-9 text-ink-800 font-medium">
                  {tx({
                    vi: 'Kho chính thức của tác giả',
                    en: 'Official author repository',
                    zh: '原作者官方代码库',
                  })}
                </span>
              </div>
              <div className="grid grid-cols-12 py-1">
                <span className="col-span-3 text-ink-400">
                  {tx({ vi: 'Nhu cầu giải quyết', en: 'Primary Need', zh: '解决需求' })}
                </span>
                <span className="col-span-9 text-ink-800 font-medium">
                  {getNeedLabel(product.need, lang)}
                </span>
              </div>
              <div className="grid grid-cols-12 py-1">
                <span className="col-span-3 text-ink-400">
                  {tx({ vi: 'Giấy phép phát hành', en: 'License', zh: '发行许可证' })}
                </span>
                <span className="col-span-9 text-ink-800 font-medium">
                  {product.license || tx({ vi: 'Mã nguồn mở miễn phí', en: 'Free Open-Source', zh: '免费开源协议' })}
                </span>
              </div>
              <div className="grid grid-cols-12 py-1">
                <span className="col-span-3 text-ink-400">
                  {tx({ vi: 'Yêu cầu phần cứng & chạy', en: 'Runtime Requirements', zh: '硬件与运行要求' })}
                </span>
                <span className="col-span-9 text-ink-800 font-medium">
                  {product.requirements ||
                    tx({ vi: 'Theo tài liệu tác giả', en: 'Per official docs', zh: '参见原作者文档' })}
                </span>
              </div>
              <div className="grid grid-cols-12 py-1">
                <span className="col-span-3 text-ink-400">
                  {tx({ vi: 'Thời điểm thẩm định', en: 'Verification Date', zh: '核验日期' })}
                </span>
                <span className="col-span-9 text-ink-800 font-medium">
                  {formatDateLocalized(product.observed_at, lang)}
                </span>
              </div>
              <div className="grid grid-cols-12 py-1">
                <span className="col-span-3 text-ink-400">
                  {tx({ vi: 'Kho lưu trữ tác giả', en: 'Author Repository', zh: '作者代码库' })}
                </span>
                <span className="col-span-9 text-brand-600 truncate font-medium">
                  <a href={product.source_url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {product.source_url}
                  </a>
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h2 className="text-sm font-bold uppercase tracking-wider bg-slate-50 p-3 rounded text-ink-900 border-l-4 border-brand-600">
              {tx({
                vi: 'MÔ TẢ CHI TIẾT & HƯỚNG DẪN THỰC HIỆN',
                en: 'DETAILED OVERVIEW & IMPLEMENTATION GUIDE',
                zh: '详细介绍与使用指南',
              })}
            </h2>

            {product.requirements && (
              <div className="p-4 rounded bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                <div className="flex items-center gap-2 font-bold text-amber-800">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>
                    {tx({
                      vi: 'Lưu ý kỹ thuật quan trọng trước khi cài đặt:',
                      en: 'Important Technical Prerequisites Before Installing:',
                      zh: '安装前的重要技术提示：',
                    })}
                  </span>
                </div>
                <p className="pl-6 text-amber-800/90 leading-relaxed">{product.requirements}</p>
              </div>
            )}

            <ResourceContent
              resource={product}
              className="article-prose text-xs sm:text-sm text-ink-700 leading-relaxed pt-2"
            />
            {relatedGuides.length > 0 && (
              <div className="mt-6 p-4 rounded-xl bg-brand-50/70 border border-brand-200 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-brand-800">
                  <Bookmark className="w-4 h-4 text-brand-600" />
                  <span>
                    {tx({
                      vi: 'Bài hướng dẫn thực hành liên quan trên VibeLab',
                      en: 'Related step-by-step practice guides on VibeLab',
                      zh: 'VibeLab 关联分步实战教程',
                    })}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {relatedGuides.map((g) => (
                    <Link
                      key={g.id}
                      to={`/huong-dan/${g.slug}`}
                      className="p-3 rounded-lg bg-white border border-brand-200/80 hover:border-brand-500 transition-colors"
                    >
                      <p className="text-xs font-bold text-ink-900 line-clamp-1">{g.title}</p>
                      <p className="text-[11px] text-ink-500 line-clamp-1 mt-0.5">{g.readTime}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h2 className="text-sm font-bold uppercase tracking-wider bg-slate-50 p-3 rounded text-ink-900 border-l-4 border-brand-600">
              {tx({ vi: 'CÂU HỎI THƯỜNG GẶP', en: 'FREQUENTLY ASKED QUESTIONS', zh: '常见问题解答' })}
            </h2>
            <div className="space-y-3">
              {faqItems.map((f, fIdx) => (
                <div key={fIdx} className="border border-slate-200 rounded p-4 bg-slate-50/50 text-xs">
                  <h4 className="font-bold text-ink-900 flex items-center gap-2 text-xs sm:text-sm">
                    <HelpCircle className="w-4 h-4 text-brand-600 shrink-0" />
                    {f.q}
                  </h4>
                  <p className="mt-2 text-ink-600 pl-6 leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {(aiMarketLink || relatedCompanies.length > 0) && (
          <section className="bg-white rounded-xl shadow-soft border border-slate-200 p-5 sm:p-6 space-y-4">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-ink-900 border-l-4 border-brand-600 pl-3">
              {tx({
                vi: 'HỆ SINH THÁI DOANH NGHIỆP & MODEL AI LIÊN QUAN',
                en: 'RELATED TECH COMPANIES & AI MODEL ECOSYSTEM',
                zh: '关联科技企业与 AI 模型生态',
              })}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {aiMarketLink && (
                <div
                  className={`${
                    relatedCompanies.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12'
                  } p-4 rounded-xl bg-gradient-to-br from-slate-900 to-brand-900 text-white flex flex-col justify-between gap-3`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
                      <Cpu className="w-4 h-4" />
                      <span>
                        {tx({
                          vi: 'Thị trường & So sánh Model AI Realtime',
                          en: 'Realtime AI Model Market & Comparison',
                          zh: '实时 AI 模型市场与参数对比',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {tx({
                        vi: 'Tra cứu context window, điểm benchmark và chi phí token của hơn 480 model AI mở & thương mại tương thích với công cụ này.',
                        en: 'Inspect context windows, benchmark scores, and live token pricing for 480+ open and commercial AI models compatible with this tool.',
                        zh: '查询与此工具兼容的 480+ 款开源及商用 AI 模型的上下文长度、基准评分与实时价格。',
                      })}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to="/thi-truong-ai"
                      className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold transition-colors"
                    >
                      {tx({ vi: 'Bảng xếp hạng Model AI →', en: 'AI Model Leaderboard →', zh: '查看 AI 模型榜 →' })}
                    </Link>
                    <Link
                      to="/thi-truong-ai/so-sanh"
                      className="px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-400 text-xs font-bold transition-colors"
                    >
                      {tx({ vi: 'So sánh trực tiếp →', en: 'Compare Models →', zh: '直接对比模型 →' })}
                    </Link>
                  </div>
                </div>
              )}

              {relatedCompanies.length > 0 && (
                <div
                  className={`${
                    aiMarketLink ? 'lg:col-span-7' : 'lg:col-span-12'
                  } space-y-2.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink-800 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-indigo-600" />
                      <span>
                        {tx({
                          vi: 'Doanh nghiệp công nghệ Việt Nam cùng mảng kỹ thuật',
                          en: 'Vietnam Tech Companies in Matching Engineering Domains',
                          zh: '同技术领域的越南科技企业',
                        })}
                      </span>
                    </span>
                    <Link
                      to="/san-cong-ty"
                      className="text-xs font-bold text-brand-600 hover:underline shrink-0"
                    >
                      {tx({ vi: 'Xem Sàn Công Ty ›', en: 'Tech Hub ›', zh: '企业目录 ›' })}
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {relatedCompanies.map((comp) => (
                      <Link
                        key={comp.slug}
                        to={`/san-cong-ty/${comp.slug}`}
                        className="p-3 rounded-xl bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-300 transition-colors space-y-1"
                      >
                        <p className="text-xs font-bold text-ink-900 line-clamp-1">{comp.name}</p>
                        <p className="text-[10px] font-semibold text-indigo-700 line-clamp-1">
                          {comp.category}
                        </p>
                        <p className="text-[11px] text-ink-500 line-clamp-2">{comp.tagline}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        <DeferredReviewSection productSlug={product.slug} productTitle={product.title} />

        {relatedProducts.length > 0 && (
          <div className="space-y-3 pt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink-800">
                {tx({
                  vi: 'CÔNG CỤ TƯƠNG ĐỒNG & THAY THẾ GỢI Ý',
                  en: 'RELATED & ALTERNATIVE OPEN-SOURCE TOOLS',
                  zh: '相似与替代开源工具推荐',
                })}
              </h3>
              <Link
                to={categoryObj ? `/danh-muc/${categoryObj.slug}` : '/tai-nguyen'}
                className="text-xs text-brand-600 font-bold hover:underline"
              >
                {tx({ vi: 'Xem Tất Cả ›', en: 'View All ›', zh: '查看全部 ›' })}
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
