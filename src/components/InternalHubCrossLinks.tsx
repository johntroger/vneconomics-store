import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Building2, Compass, Cpu, Layers, Sparkles, Wrench } from 'lucide-react';
import { hubLinks, useLazyData } from '../utils/lazyData';
import { useTranslation } from '../core/i18n';

export const CategoryCrossLinks: React.FC<{ categorySlug: string }> = ({ categorySlug }) => {
  const { lang, tx } = useTranslation();
  const { data } = useLazyData(hubLinks, lang, true);
  const info = data?.categories[categorySlug];
  if (!info) return null;

  return (
    <section className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 mt-6 space-y-5 shadow-soft">
      <div className="flex items-center gap-2">
        <Compass className="w-4 h-4 text-brand-600 shrink-0" />
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-900">
          {tx({
            vi: 'Khám phá Lĩnh vực & Cẩm nang Thực hành Liên quan',
            en: 'Explore Related Domains & Hands-on Guides',
            zh: '探索关联行业领域与实战操作指南',
          })}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {info.domains.length > 0 && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <p className="font-bold text-ink-800 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-brand-600" />
              <span>
                {tx({
                  vi: 'Ứng dụng theo ngành nghề',
                  en: 'Industry Domains',
                  zh: '适用行业领域',
                })}
              </span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {info.domains.map((d) => (
                <Link
                  key={d.slug}
                  to={d.href}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-brand-500 text-ink-800 hover:text-brand-700 font-semibold transition-colors"
                >
                  {d.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {info.siblingCategories.length > 0 && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <p className="font-bold text-ink-800 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {tx({
                  vi: 'Danh mục công cụ bổ trợ',
                  en: 'Complementary Tool Categories',
                  zh: '互补工具分类推荐',
                })}
              </span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {info.siblingCategories.map((c) => (
                <Link
                  key={c.slug}
                  to={c.href}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-brand-500 text-ink-800 hover:text-brand-700 font-semibold transition-colors"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {info.guides.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <p className="text-xs font-bold text-ink-800 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-brand-600" />
            <span>
              {tx({
                vi: 'Cẩm nang thực hành từng bước',
                en: 'Step-by-Step Practice Guides',
                zh: '分步实战教程推荐',
              })}
            </span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {info.guides.map((g) => (
              <Link
                key={g.slug}
                to={`/huong-dan/${g.slug}`}
                className="p-3 rounded-xl bg-brand-50/40 hover:bg-brand-50 border border-brand-200/70 hover:border-brand-400 transition-colors space-y-1"
              >
                <p className="text-xs font-bold text-ink-900 line-clamp-1">{g.title}</p>
                <p className="text-[11px] text-ink-500 line-clamp-1">{g.readTime}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export const DomainCrossLinks: React.FC<{ domainKey: string }> = ({ domainKey }) => {
  const { lang, tx } = useTranslation();
  const { data } = useLazyData(hubLinks, lang, true);
  const info = data?.domains[domainKey];
  if (!info) return null;

  return (
    <section className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 mt-6 space-y-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-brand-600 shrink-0" />
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-ink-900">
            {tx({
              vi: 'Hệ sinh thái Danh mục, Doanh nghiệp & Hướng dẫn Liên quan',
              en: 'Related Categories, Tech Companies & Guides',
              zh: '关联工具分类、科技企业与实战指南',
            })}
          </h2>
        </div>
        <Link
          to={info.companyHubHref}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold transition-colors"
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>{info.companyHubLabel}</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {info.categories.length > 0 && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <p className="font-bold text-ink-800 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-brand-600" />
              <span>
                {tx({
                  vi: 'Nhóm công cụ cốt lõi trong ngành',
                  en: 'Core Tool Categories in This Domain',
                  zh: '该领域核心工具分类',
                })}
              </span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {info.categories.map((c) => (
                <Link
                  key={c.slug}
                  to={c.href}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-brand-500 text-ink-800 hover:text-brand-700 font-semibold transition-colors"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {info.siblingDomains.length > 0 && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <p className="font-bold text-ink-800 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {tx({
                  vi: 'Các lĩnh vực chuyên ngành khác',
                  en: 'Other Industry Domains',
                  zh: '其他行业应用领域',
                })}
              </span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {info.siblingDomains.map((d) => (
                <Link
                  key={d.slug}
                  to={d.href}
                  className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-brand-500 text-ink-800 hover:text-brand-700 font-semibold transition-colors"
                >
                  {d.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {info.guides.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <p className="text-xs font-bold text-ink-800 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-brand-600" />
            <span>
              {tx({
                vi: 'Bài hướng dẫn thực hành áp dụng ngay',
                en: 'Hands-on Guides Ready to Apply',
                zh: '可直接上手的分步实战指南',
              })}
            </span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {info.guides.map((g) => (
              <Link
                key={g.slug}
                to={`/huong-dan/${g.slug}`}
                className="p-3 rounded-xl bg-brand-50/40 hover:bg-brand-50 border border-brand-200/70 hover:border-brand-400 transition-colors space-y-1"
              >
                <p className="text-xs font-bold text-ink-900 line-clamp-1">{g.title}</p>
                <p className="text-[11px] text-ink-500 line-clamp-1">{g.readTime}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export const AiMarketCrossLinks: React.FC = () => {
  const { lang, tx } = useTranslation();
  const { data } = useLazyData(hubLinks, lang, true);
  const info = data?.aiMarket;
  if (!info) return null;

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-soft space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-brand-600 shrink-0" />
          <h2 className="text-sm sm:text-base font-extrabold text-ink-900">
            {tx({
              vi: 'Hệ sinh thái Công cụ Mở, Cẩm nang & Doanh nghiệp AI Thực tế',
              en: 'Open-Source AI Runtimes, Guides & Vietnam AI Companies',
              zh: '开源 AI 运行工具、实战教程与越南 AI 企业生态',
            })}
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {info.categories.map((cat) => (
            <Link
              key={cat.slug}
              to={cat.href}
              className="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-[11px] font-bold transition-colors"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>

      {info.tools.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-ink-700 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>
              {tx({
                vi: 'Công cụ mã nguồn mở chạy & tích hợp các Model AI này',
                en: 'Open-Source Tools to Run & Orchestrate These AI Models',
                zh: '支持本地部署与编排上述 AI 模型的开源工具',
              })}
            </span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {info.tools.map((t) => (
              <Link
                key={t.slug}
                to={`/san-pham/${t.slug}`}
                className="p-3 rounded-xl bg-slate-50 hover:bg-brand-50/50 border border-slate-200 hover:border-brand-400 transition-colors space-y-1"
              >
                <p className="text-xs font-bold text-ink-900 line-clamp-1">
                  {t.title.split(/[:：]/)[0].trim()}
                </p>
                <p className="text-[11px] text-ink-500 line-clamp-1">{t.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
        {info.guides.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-ink-700 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-brand-600" />
              <span>
                {tx({
                  vi: 'Hướng dẫn thực hành AI & Agent từng bước',
                  en: 'Step-by-Step AI & Agent Practice Guides',
                  zh: 'AI 与智能体分步实战指南',
                })}
              </span>
            </p>
            <div className="space-y-1.5">
              {info.guides.map((g) => (
                <Link
                  key={g.slug}
                  to={`/huong-dan/${g.slug}`}
                  className="block p-2.5 rounded-xl bg-brand-50/40 hover:bg-brand-50 border border-brand-200/70 text-xs font-bold text-ink-900 hover:text-brand-700 transition-colors line-clamp-1"
                >
                  {g.title}
                </Link>
              ))}
            </div>
          </div>
        )}

        {info.companies.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-ink-700 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                <span>
                  {tx({
                    vi: 'Doanh nghiệp AI & Phân tích dữ liệu tại Việt Nam',
                    en: 'AI & Data Analytics Companies in Vietnam',
                    zh: '越南 AI 与数据分析代表企业',
                  })}
                </span>
              </p>
              <Link
                to="/san-cong-ty?cat=ai-data-analytics"
                className="text-[11px] font-bold text-brand-600 hover:underline shrink-0"
              >
                {tx({ vi: 'Xem tất cả →', en: 'View all →', zh: '查看全部 →' })}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {info.companies.map((c) => (
                <Link
                  key={c.slug}
                  to={`/san-cong-ty/${c.slug}`}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-300 transition-colors"
                >
                  <p className="text-xs font-bold text-ink-900 line-clamp-1">{c.name}</p>
                  <p className="text-[11px] text-ink-500 line-clamp-1">{c.tagline}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
