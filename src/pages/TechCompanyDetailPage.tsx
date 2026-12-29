import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ExternalLink,
  ArrowLeft,
  Building2,
  MapPin,
  Users,
  Calendar,
  Globe2,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Tag,
  Briefcase,
  BookOpen,
  ShieldCheck,
  ChevronRight,
  Cpu,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { TECH_COMPANY_COUNT } from '../data/tech-companies/summary';
import { companyPages, usePageData } from '../utils/pageData';
import { PageLoadError } from '../components/PageLoadError';
import { InlineLinkedText } from '../components/InlineLinkedText';
import {
  TechCompanyCard,
  TechCompanyLogo,
  formatTechCity,
  formatTechCompanyType,
  formatTechSize,
} from '../components/TechCompanyCard';
import { DeferredReviewSection } from '../components/DeferredReviewSection';
import { useSEO } from '../utils/useSEO';
import { useTranslation, SITE_ORIGIN } from '../core/i18n';

export const TechCompanyDetailPage: React.FC = () => {
  const { lang, tx } = useTranslation();
  const { slug = '' } = useParams<{ slug: string }>();

  const { data, status, retry } = usePageData(companyPages, slug, lang);
  const company = data?.company;
  const relatedCompanies = data?.related ?? [];

  const canonicalUrl = company
    ? `${SITE_ORIGIN}/san-cong-ty/${company.slug}`
    : `${SITE_ORIGIN}/san-cong-ty`;

  const {
    name: displayName = '',
    category: categoryLabel = '',
    tagline = '',
    excerpt = '',
    description = '',
    solutions = [],
    strengths = [],
    careerOpportunity = '',
    headquarters: hq = '',
  } = company ?? {};

  const jsonLd = useMemo(() => {
    if (!company) return [];
    const org: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: displayName,
      description,
      url: company.officialUrl,
      mainEntityOfPage: canonicalUrl,
      foundingDate: company.foundedYear ? String(company.foundedYear) : undefined,
      areaServed: 'VN',
      address: {
        '@type': 'PostalAddress',
        addressLocality: hq,
        addressCountry: 'VN',
      },
      knowsAbout: solutions,
    };

    const breadcrumb = {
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
        {
          '@type': 'ListItem',
          position: 3,
          name: categoryLabel,
          item: `${SITE_ORIGIN}/san-cong-ty?cat=${company.categorySlug}`,
        },
        { '@type': 'ListItem', position: 4, name: displayName, item: canonicalUrl },
      ],
    };

    return [org, breadcrumb];
  }, [company, displayName, description, canonicalUrl, hq, solutions, categoryLabel, lang]);

  useSEO({
    title: company
      ? tx({
          vi: `${displayName} — Giới Thiệu, Giải Pháp Công Nghệ & Website Chính Thức`,
          en: `${displayName} — ${categoryLabel} in Vietnam`,
          zh: `${displayName} — 越南${categoryLabel}企业档案与官网`,
        })
      : tx({
          vi: 'Không tìm thấy Công ty Công nghệ',
          en: 'Tech Company Not Found',
          zh: '未找到该科技企业',
        }),
    description: company
      ? tx({
          vi: `${displayName}: ${excerpt} Xem chi tiết giải pháp công nghệ, mảng chuyên sâu, cơ hội nghề nghiệp và link website chính thức.`,
          en: `${displayName}: ${excerpt} Explore core solutions, tech domains, career pathways, and official website.`,
          zh: `${displayName}：${excerpt} 查看核心产品与技术栈、竞争优势、校招机会与官方网站。`,
        })
      : tx({
          vi: 'Khám phá các công ty công nghệ, phần mềm và giải pháp IT hàng đầu Việt Nam.',
          en: 'Explore Vietnam’s leading technology, software, and IT solutions companies.',
          zh: '探索越南领先的科技、软件与 IT 解决方案企业。',
        }),
    canonicalUrl,
    jsonLdSchemas: jsonLd,
  });

  if (status === 'loading') return <div className="min-h-[70vh]" aria-busy="true" />;
  if (status === 'error') return <PageLoadError onRetry={retry} />;
  if (!company) {
    return (
      <div className="bg-surface-100 min-h-[60vh] flex items-center justify-center px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-soft">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto" />
          <h1 className="text-xl font-black text-ink-900">
            {tx({
              vi: 'Không tìm thấy Công ty này',
              en: 'Tech Company Not Found',
              zh: '未找到该科技企业',
            })}
          </h1>
          <p className="text-xs text-ink-600 leading-relaxed">
            {tx({
              vi: 'Hồ sơ doanh nghiệp bạn tìm có thể chưa tồn tại hoặc đã thay đổi đường dẫn. Hãy quay lại Sàn Công Ty Công Nghệ để tra cứu.',
              en: 'The company profile may have been moved or removed. Browse all verified companies in our Vietnam Tech Hub.',
              zh: '您访问的企业档案可能已调整或不存在，请返回越南科技企业目录重新检索。',
            })}
          </p>
          <Link
            to="/san-cong-ty"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {tx({
                vi: 'Quay lại Sàn Công Ty Công Nghệ',
                en: 'Back to Tech Hub',
                zh: '返回科技企业目录',
              })}
            </span>
          </Link>
        </div>
      </div>
    );
  }

  let displayHost = company.officialUrl;
  try {
    displayHost = new URL(company.officialUrl).hostname.replace(/^www\./, '');
  } catch {
    /* keep raw url */
  }

  const localizedCities = company.cities.map((c) => formatTechCity(c, lang));
  const usedInlineHrefs = new Set<string>([`/san-cong-ty/${company.slug}`]);
  const relatedTools = data?.relatedTools ?? [];
  const relatedGuides = data?.relatedGuides ?? [];
  const domainHub = data?.domainHub;
  const aiMarketLink = Boolean(data?.aiMarketLink);

  return (
    <div className="bg-surface-100 min-h-screen pb-16 text-ink-900">
      {/* Top Hero Header */}
      <div className="bg-white border-b border-slate-200/90 py-6 sm:py-8 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500 mb-4"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="hover:text-brand-600 transition-colors">
              {tx({ vi: 'Trang chủ', en: 'Home', zh: '首页' })}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link to="/san-cong-ty" className="hover:text-brand-600 transition-colors">
              {tx({ vi: 'Sàn Công Ty Công Nghệ', en: 'Tech Hub', zh: '科技企业目录' })}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link
              to={`/san-cong-ty?cat=${company.categorySlug}`}
              className="hover:text-brand-600 transition-colors"
            >
              {categoryLabel}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-ink-900">{displayName}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
            <div className="flex items-start gap-4">
              <TechCompanyLogo
                name={displayName}
                slug={company.slug}
                url={company.officialUrl}
                size="lg"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    to={`/san-cong-ty?cat=${company.categorySlug}`}
                    className="px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-[11px] font-bold hover:bg-brand-100 transition-colors"
                  >
                    {categoryLabel}
                  </Link>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-ink-700 text-[11px] font-bold">
                    {formatTechCompanyType(company.companyType, lang, false)}
                  </span>
                  {company.featured && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-600 text-white text-[11px] font-bold">
                      <Sparkles className="w-3 h-3" />
                      {tx({ vi: 'Tiêu biểu', en: 'Featured', zh: '重点推荐' })}
                    </span>
                  )}
                  {company.hiringFreshers && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[11px] font-bold">
                      <GraduationCap className="w-3 h-3" />
                      {tx({
                        vi: 'Có tuyển Thực tập / Fresher',
                        en: 'Hiring Interns / Freshers',
                        zh: '开放校招 / 实习',
                      })}
                    </span>
                  )}
                  {company.stockTicker && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                      <TrendingUp className="w-3 h-3" />
                      {company.stockTicker}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-ink-900 tracking-tight">
                  {displayName}
                </h1>
                <p className="text-sm text-ink-600 leading-relaxed max-w-2xl">{tagline}</p>
              </div>
            </div>

            {/* Primary CTA: Official Website */}
            <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
              <a
                href={company.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors"
              >
                <Globe2 className="w-4 h-4" />
                <span>
                  {tx({
                    vi: 'Truy cập Website Chính thức',
                    en: 'Visit Official Website',
                    zh: '访问官方网站',
                  })}
                </span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <span className="text-[11px] text-ink-500 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>{displayHost}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left 2 Columns */}
          <div className="lg:col-span-2 space-y-5">
            {/* Overview */}
            <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-soft space-y-3">
              <h2 className="text-base sm:text-lg font-extrabold text-ink-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-brand-600" />
                <span>
                  {tx({
                    vi: `Giới thiệu tổng quan về ${displayName}`,
                    en: `About ${displayName}`,
                    zh: `关于 ${displayName}`,
                  })}
                </span>
              </h2>
              <p className="text-sm text-ink-700 leading-relaxed">
                <InlineLinkedText
                  text={description}
                  links={data?.inlineLinks}
                  usedHrefs={usedInlineHrefs}
                  maxInBlock={3}
                />
              </p>
            </section>

            {/* Core Solutions */}
            <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-soft space-y-3.5">
              <h2 className="text-base sm:text-lg font-extrabold text-ink-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-brand-600" />
                <span>
                  {tx({
                    vi: 'Sản phẩm, Giải pháp & Năng lực Cốt lõi',
                    en: 'Core Products, Solutions & Capabilities',
                    zh: '核心产品、解决方案与技术能力',
                  })}
                </span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {solutions.map((srv) => (
                  <span
                    key={srv}
                    className="px-3 py-1.5 rounded-xl bg-brand-50/80 text-brand-800 border border-brand-200/80 text-xs font-bold"
                  >
                    {srv}
                  </span>
                ))}
              </div>
            </section>

            {/* Tech Domains */}
            {company.techDomains.length > 0 && (
              <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-soft space-y-3.5">
                <h2 className="text-base sm:text-lg font-extrabold text-ink-900 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-indigo-600" />
                  <span>
                    {tx({
                      vi: 'Mảng Công nghệ & Ngăn xếp Kỹ thuật',
                      en: 'Technology Stack & Engineering Domains',
                      zh: '核心技术栈与专业领域',
                    })}
                  </span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {company.techDomains.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-lg bg-slate-100 text-ink-800 border border-slate-200 text-xs font-semibold"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Key Strengths */}
            <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-soft space-y-3.5">
              <h2 className="text-base sm:text-lg font-extrabold text-ink-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>
                  {tx({
                    vi: 'Thế mạnh Nổi bật & Dấu ấn Thị trường',
                    en: 'Key Strengths & Market Footprint',
                    zh: '核心优势与行业影响力',
                  })}
                </span>
              </h2>
              <ul className="space-y-2.5">
                {strengths.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Career & Internship Guide */}
            <section className="bg-gradient-to-br from-brand-50 via-white to-teal-50/60 border border-brand-200/90 rounded-2xl p-5 sm:p-6 shadow-soft space-y-2.5">
              <h2 className="text-base sm:text-lg font-extrabold text-ink-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-teal-600" />
                <span>
                  {tx({
                    vi: 'Cơ hội Nghề nghiệp & Thực tập Công nghệ',
                    en: 'Engineering Careers & Internship Pathways',
                    zh: '技术职业发展与实习校招通道',
                  })}
                </span>
              </h2>
              <p className="text-sm text-ink-700 leading-relaxed">
                <InlineLinkedText
                  text={careerOpportunity}
                  links={data?.inlineLinks}
                  usedHrefs={usedInlineHrefs}
                  maxInBlock={2}
                />
              </p>
            </section>

            {/* Cross-Silo Open-Source Tools & Practice Guides */}
            {(relatedTools.length > 0 || relatedGuides.length > 0 || domainHub || aiMarketLink) && (
              <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-soft space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-extrabold text-ink-900 flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-brand-600" />
                    <span>
                      {tx({
                        vi: 'Công cụ Mã nguồn mở & Cẩm nang Thực hành Cùng Lĩnh vực',
                        en: 'Related Open-Source Tools & Hands-on Practice Guides',
                        zh: '同技术领域开源工具与实战指南推荐',
                      })}
                    </span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {domainHub && (
                      <Link
                        to={domainHub.href}
                        className="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-[11px] font-bold transition-colors"
                      >
                        {domainHub.name}
                      </Link>
                    )}
                    {aiMarketLink && (
                      <Link
                        to="/thi-truong-ai"
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-brand-700 text-white text-[11px] font-bold transition-colors"
                      >
                        {tx({ vi: 'Thị trường Model AI →', en: 'AI Model Market →', zh: 'AI 模型市场 →' })}
                      </Link>
                    )}
                  </div>
                </div>

                {relatedTools.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {relatedTools.map((tool) => (
                      <Link
                        key={tool.slug}
                        to={`/san-pham/${tool.slug}`}
                        className="p-3 rounded-xl bg-slate-50 hover:bg-brand-50/50 border border-slate-200 hover:border-brand-400 transition-colors space-y-1"
                      >
                        <p className="text-xs font-bold text-ink-900 line-clamp-1">
                          {tool.title.split(/[:：]/)[0].trim()}
                        </p>
                        <p className="text-[11px] text-ink-500 line-clamp-2">{tool.excerpt}</p>
                      </Link>
                    ))}
                  </div>
                )}

                {relatedGuides.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <p className="text-xs font-bold text-ink-700 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-brand-600" />
                      <span>
                        {tx({
                          vi: 'Bài thực hành kỹ năng liên quan trên VibeLab',
                          en: 'Hands-on Skill Guides on VibeLab',
                          zh: 'VibeLab 关联技能实操教程',
                        })}
                      </span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {relatedGuides.map((g) => (
                        <Link
                          key={g.slug}
                          to={`/huong-dan/${g.slug}`}
                          className="p-3 rounded-xl bg-brand-50/40 hover:bg-brand-50 border border-brand-200/70 hover:border-brand-400 transition-colors space-y-0.5"
                        >
                          <p className="text-xs font-bold text-ink-900 line-clamp-1">{g.title}</p>
                          <p className="text-[11px] text-ink-500 line-clamp-1">{g.readTime}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Community Reviews */}
            <DeferredReviewSection
              productSlug={`company-${company.slug}`}
              productTitle={displayName}
            />
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-soft space-y-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-ink-900 pb-2.5 border-b border-slate-100">
                {tx({
                  vi: 'Thông Tin Nhanh Doanh Nghiệp',
                  en: 'Company Profile Summary',
                  zh: '企业核心档案',
                })}
              </h3>

              <dl className="space-y-3 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-ink-500 flex items-center gap-1.5 shrink-0">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    <span>{tx({ vi: 'Trụ sở chính', en: 'Headquarters', zh: '总部所在地' })}</span>
                  </dt>
                  <dd className="font-bold text-ink-900 text-right">{hq}</dd>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <dt className="text-ink-500 flex items-center gap-1.5 shrink-0">
                    <Globe2 className="w-3.5 h-3.5 text-sky-600" />
                    <span>{tx({ vi: 'Khu vực', en: 'Locations', zh: '办公城市' })}</span>
                  </dt>
                  <dd className="font-bold text-ink-900 text-right">
                    {localizedCities.join(', ')}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <dt className="text-ink-500 flex items-center gap-1.5 shrink-0">
                    <Users className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{tx({ vi: 'Quy mô', en: 'Company Size', zh: '企业规模' })}</span>
                  </dt>
                  <dd className="font-bold text-ink-900 text-right">
                    {formatTechSize(company.companySize, lang)}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <dt className="text-ink-500 flex items-center gap-1.5 shrink-0">
                    <Building2 className="w-3.5 h-3.5 text-brand-600" />
                    <span>{tx({ vi: 'Mô hình', en: 'Type', zh: '企业类型' })}</span>
                  </dt>
                  <dd className="font-bold text-ink-900 text-right">
                    {formatTechCompanyType(company.companyType, lang, false)}
                  </dd>
                </div>

                {company.parentGroup && (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-ink-500 shrink-0">
                      {tx({ vi: 'Tập đoàn mẹ', en: 'Parent Group', zh: '所属集团' })}
                    </dt>
                    <dd className="font-bold text-ink-900 text-right">{company.parentGroup}</dd>
                  </div>
                )}

                {company.stockTicker && (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-ink-500 shrink-0">
                      {tx({ vi: 'Niêm yết', en: 'Stock Ticker', zh: '股票代码' })}
                    </dt>
                    <dd className="font-bold text-ink-900 text-right">{company.stockTicker}</dd>
                  </div>
                )}

                {company.foundedYear && (
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-ink-500 flex items-center gap-1.5 shrink-0">
                      <Calendar className="w-3.5 h-3.5 text-amber-600" />
                      <span>{tx({ vi: 'Thành lập', en: 'Founded', zh: '成立年份' })}</span>
                    </dt>
                    <dd className="font-bold text-ink-900 text-right">{company.foundedYear}</dd>
                  </div>
                )}
              </dl>

              {/* Notable Products / Clients */}
              {company.notableProductsOrClients.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-ink-700">
                    {tx({
                      vi: 'Sản phẩm / Khách hàng tiêu biểu',
                      en: 'Notable Products & Clients',
                      zh: '代表产品与客户',
                    })}
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {company.notableProductsOrClients.map((item) => (
                      <span
                        key={item}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-ink-700 text-[11px] font-semibold"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {company.tags.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-ink-700 flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    <span>{tx({ vi: 'Từ khóa', en: 'Tags', zh: '标签' })}</span>
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {company.tags.map((tag) => (
                      <Link
                        key={tag}
                        to={`/san-cong-ty?q=${encodeURIComponent(tag)}`}
                        className="px-2 py-0.5 rounded-full bg-slate-50 hover:bg-brand-50 text-ink-600 hover:text-brand-700 border border-slate-200 text-[10px] font-semibold transition-colors"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100">
                <a
                  href={company.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-ink-900 hover:bg-brand-600 text-white text-xs font-bold transition-colors"
                >
                  <span>
                    {tx({
                      vi: 'Mở Website Chính thức',
                      en: 'Open Official Website',
                      zh: '打开官方网站',
                    })}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <Link
              to="/san-cong-ty"
              className="flex items-center justify-center gap-1.5 w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 hover:border-brand-400 text-xs font-bold text-ink-700 hover:text-brand-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>
                {tx({
                  vi: `Xem toàn bộ ${TECH_COMPANY_COUNT} Công ty`,
                  en: `Back to all ${TECH_COMPANY_COUNT} Companies`,
                  zh: `查看全部 ${TECH_COMPANY_COUNT} 家企业`,
                })}
              </span>
            </Link>
          </aside>
        </div>

        {/* Related Companies */}
        {relatedCompanies.length > 0 && (
          <section className="mt-10 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-ink-900">
                {tx({
                  vi: `Các Công ty cùng lĩnh vực ${categoryLabel}`,
                  en: `More ${categoryLabel} Companies`,
                  zh: `同领域 ${categoryLabel} 推荐企业`,
                })}
              </h2>
              <Link
                to={`/san-cong-ty?cat=${company.categorySlug}`}
                className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
              >
                <span>{tx({ vi: 'Xem tất cả', en: 'View all', zh: '查看全部' })}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {relatedCompanies.map((rel) => (
                <TechCompanyCard key={rel.id} company={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
