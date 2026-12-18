import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ExternalLink,
  MapPin,
  GraduationCap,
  Users,
  Globe2,
  Building2,
} from 'lucide-react';
import { TechCompany, TechCompanyCity, TechCompanyType } from '../types';
import { useTranslation } from '../core/i18n';
import type { SupportedLanguage } from '../core/i18n';

interface TechCompanyCardProps {
  company: TechCompany;
}

const typeBadgeColors: Record<TechCompanyType, string> = {
  'Tech Corporation': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Global Tech & R&D Center': 'bg-sky-50 text-sky-700 border-sky-200',
  'IT Services & Outsourcing': 'bg-amber-50 text-amber-800 border-amber-200',
  'Product & Startup': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const monogramColors = [
  'bg-brand-600',
  'bg-emerald-600',
  'bg-indigo-600',
  'bg-rose-600',
  'bg-amber-600',
  'bg-teal-600',
  'bg-violet-600',
  'bg-sky-700',
];

const hashSlug = (s: string) =>
  s.split('').reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

const getHost = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
};

export function formatTechCity(city: TechCompanyCity, lang: SupportedLanguage): string {
  if (lang === 'en') {
    if (city === 'TP.HCM') return 'Ho Chi Minh City';
    if (city === 'Hà Nội') return 'Hanoi';
    if (city === 'Đà Nẵng') return 'Da Nang';
    return 'Nationwide';
  }
  if (lang === 'zh') {
    if (city === 'TP.HCM') return '胡志明市';
    if (city === 'Hà Nội') return '河内';
    if (city === 'Đà Nẵng') return '岘港';
    return '越南全国';
  }
  return city;
}

export function formatTechCompanyType(
  type: TechCompanyType,
  lang: SupportedLanguage,
  compact = false
): string {
  if (lang === 'en') return type;
  if (lang === 'zh') {
    if (type === 'Tech Corporation') return compact ? '科技集团' : '大型科技集团';
    if (type === 'Global Tech & R&D Center') return compact ? '跨国研发中心' : '跨国研发与技术中心';
    if (type === 'IT Services & Outsourcing') return compact ? '软件外包服务' : 'IT 服务与软件外包';
    return compact ? '产品与初创' : '自研产品与科技企业';
  }
  if (type === 'Tech Corporation') return compact ? 'Tập đoàn CN' : 'Tập đoàn Công nghệ';
  if (type === 'Global Tech & R&D Center') return compact ? 'R&D Toàn cầu' : 'Trung tâm R&D Toàn cầu';
  if (type === 'IT Services & Outsourcing') return compact ? 'IT & Gia công' : 'Dịch vụ CNTT & Gia công';
  return compact ? 'Product & Startup' : 'Công ty Sản phẩm & Startup';
}

export function formatTechSize(size: TechCompany['companySize'], lang: SupportedLanguage): string {
  if (lang === 'en') return size;
  if (lang === 'zh') {
    if (size === 'Enterprise (1,000+)') return '大型集团 (1,000+ 人)';
    if (size === 'Large (200–1,000)') return '规模企业 (200–1,000 人)';
    if (size === 'Mid-size (50–200)') return '中型企业 (50–200 人)';
    return '精品初创 (< 50 人)';
  }
  if (size === 'Enterprise (1,000+)') return 'Quy mô tập đoàn (1,000+ nhân sự)';
  if (size === 'Large (200–1,000)') return 'Quy mô lớn (200–1,000 nhân sự)';
  if (size === 'Mid-size (50–200)') return 'Quy mô vừa (50–200 nhân sự)';
  return 'Startup / Boutique (< 50 nhân sự)';
}

export const TechCompanyLogo: React.FC<{
  name: string;
  slug: string;
  url: string;
  size?: 'sm' | 'lg';
}> = ({ name, slug, url, size = 'sm' }) => {
  const { lang } = useTranslation();
  const [failed, setFailed] = useState(false);
  const host = getHost(url);
  const initials = name
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const boxClass = size === 'lg' ? 'w-14 h-14 rounded-2xl text-lg' : 'w-10 h-10 rounded-lg text-sm';
  const imgClass = size === 'lg' ? 'w-8 h-8' : 'w-6 h-6';

  // GFW-safe: never call Google favicon service on /zh/
  if (lang === 'zh' || !host || failed) {
    return (
      <span
        aria-hidden="true"
        className={`${boxClass} shrink-0 ${monogramColors[hashSlug(slug) % monogramColors.length]} text-white font-black flex items-center justify-center shadow-2xs`}
      >
        {initials || 'TC'}
      </span>
    );
  }

  return (
    <span className={`${boxClass} shrink-0 bg-white border border-slate-200 flex items-center justify-center overflow-hidden shadow-2xs`}>
      <img
        src={`https://www.google.com/s2/favicons?domain=${host}&sz=64`}
        alt=""
        width={size === 'lg' ? 32 : 24}
        height={size === 'lg' ? 32 : 24}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`${imgClass} object-contain`}
      />
    </span>
  );
};

export const TechCompanyCard: React.FC<TechCompanyCardProps> = ({ company }) => {
  const { lang, tx } = useTranslation();
  const detailPath = `/san-cong-ty/${company.slug}`;

  const displayName =
    lang === 'zh'
      ? company.nameZh || company.nameEn || company.name
      : lang === 'en'
        ? company.nameEn || company.name
        : company.name;

  const categoryLabel =
    lang === 'zh' ? company.categoryZh : lang === 'en' ? company.categoryEn : company.category;
  const excerptText =
    lang === 'zh' ? company.excerptZh : lang === 'en' ? company.excerptEn : company.excerpt;
  const solutionsList =
    lang === 'zh' ? company.solutionsZh : lang === 'en' ? company.solutionsEn : company.solutions;

  const host = getHost(company.officialUrl).replace(/^www\./, '');
  const typeLabel = formatTechCompanyType(company.companyType, lang, true);
  const localizedCities = company.cities.map((c) => formatTechCity(c, lang));

  return (
    <article className="group relative bg-white border border-slate-200/90 hover:border-brand-600 focus-within:border-brand-600 rounded-xl shadow-soft hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-150 flex flex-col p-3.5 gap-2.5">
      {/* Header: logo + name */}
      <div className="flex items-start gap-2.5">
        <TechCompanyLogo name={displayName} slug={company.slug} url={company.officialUrl} />
        <div className="min-w-0 flex-1">
          <h3 className="text-xs sm:text-sm font-extrabold text-ink-900 leading-snug line-clamp-2 group-hover:text-brand-600 transition-colors">
            <Link
              to={detailPath}
              className="after:absolute after:inset-0 after:rounded-xl focus:outline-none"
              title={displayName}
            >
              {displayName}
            </Link>
          </h3>
          <p className="text-[10px] font-semibold text-brand-600 truncate mt-0.5" title={categoryLabel}>
            {categoryLabel}
          </p>
        </div>
      </div>

      {/* Concise introduction */}
      <p className="text-[11px] text-ink-600 line-clamp-3 leading-relaxed flex-1">{excerptText}</p>

      {/* Top solutions pills (2 max) */}
      <div className="flex flex-wrap gap-1">
        {solutionsList.slice(0, 2).map((srv) => (
          <span
            key={srv}
            className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-ink-700 truncate max-w-[140px]"
          >
            {srv}
          </span>
        ))}
        {solutionsList.length > 2 && (
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-50 text-ink-500">
            +{solutionsList.length - 2}
          </span>
        )}
      </div>

      {/* Signals / Badges */}
      <div className="flex flex-wrap gap-1 text-[9px] font-bold uppercase tracking-wide">
        {company.featured && (
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-brand-600 text-white">
            <Sparkles className="w-2.5 h-2.5" />
            {tx({ vi: 'Nổi bật', en: 'Featured', zh: '精选' })}
          </span>
        )}
        <span
          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border ${typeBadgeColors[company.companyType]}`}
        >
          {company.companyType === 'Global Tech & R&D Center' ? (
            <Globe2 className="w-2.5 h-2.5" />
          ) : (
            <Building2 className="w-2.5 h-2.5" />
          )}
          {typeLabel}
        </span>
        {company.hiringFreshers && (
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
            <GraduationCap className="w-2.5 h-2.5" />
            {tx({ vi: 'Tuyển Fresher', en: 'Freshers', zh: '校招/实习' })}
          </span>
        )}
      </div>

      {/* Footer: City + Direct Official Website Link */}
      <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[10px]">
        <div className="flex items-center gap-2 min-w-0 text-ink-500 font-medium">
          <span className="inline-flex items-center gap-1 truncate" title={localizedCities.join(', ')}>
            <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
            <span className="truncate">{localizedCities.slice(0, 2).join(', ')}</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-0.5 text-ink-400 shrink-0">
            <Users className="w-3 h-3" />
            <span>{company.companySize.split(' ')[0]}</span>
          </span>
        </div>

        <a
          href={company.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-brand-50 hover:bg-brand-600 text-brand-700 hover:text-white border border-brand-200 hover:border-brand-600 font-bold transition-colors shrink-0"
          title={`${tx({
            vi: 'Truy cập website chính thức',
            en: 'Visit official website',
            zh: '访问官方网站',
          })}: ${host}`}
        >
          <span>{tx({ vi: 'Website', en: 'Website', zh: '官网' })}</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </article>
  );
};
