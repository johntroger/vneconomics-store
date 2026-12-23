/**
 * Tính sẵn dữ liệu cho từng trang. File này CHỈ chạy lúc build (scripts/lib/vite-page-data.mjs),
 * không import từ mã chạy trên trình duyệt vì nó kéo theo toàn bộ dữ liệu.
 */
import type { Guide, Resource, TechCompany } from '../../types';
import type {
  CompanyPageData,
  GuideSummary,
  HomeData,
  TechCompanyDetail,
  TechCompanySummary,
  ToolPageData,
} from '../../types/pageData';
import type { SupportedLanguage } from '../../core/i18n/i18nService';
import type { GuideTranslationDict, ResourceMetaDict } from '../../core/i18n/localeDataService';
import { getRepoFact, REPO_FACTS_DATE } from '../../utils/facetExtractor';
import { DOMAIN_OPTIONS } from '../../utils/domainClassifier';
import { toSearchEntry } from '../../utils/techCompanySearch';
import { categories } from '../categories';
import { guides } from '../guides';
import { techCompanies, getTechCompanyDisplayName } from '../techCompanies';

const ACTIVE_DAYS = 182;

function localizeTool(r: Resource, meta: ResourceMetaDict): Resource {
  // Trang chủ và trang chi tiết không lọc theo lĩnh vực nên bỏ domains/coreDomains cho nhẹ
  const { domains: _domains, coreDomains: _coreDomains, ...rest } = r;
  const tr = meta[r.slug];
  if (!tr) return rest;
  return {
    ...rest,
    title: tr.title || r.title,
    excerpt: tr.excerpt || r.excerpt,
    requirements: tr.requirements || r.requirements,
    license: tr.license || r.license,
  };
}

function summarizeGuide(guide: Guide, translations: GuideTranslationDict): GuideSummary {
  const g = { ...guide, ...translations[guide.slug] };
  return {
    id: guide.id,
    slug: guide.slug,
    title: g.title,
    excerpt: g.excerpt,
    readTime: g.readTime,
    version: guide.version,
    isFlagship: guide.isFlagship,
    stepCount: g.stepDetails?.length || g.steps.length,
  };
}

function buildHome(
  resources: Resource[],
  meta: ResourceMetaDict,
  guideTr: GuideTranslationDict
): HomeData {
  const byStars = [...resources].sort((a, b) => (b.stars || 0) - (a.stars || 0));
  const pushedAt = (r: Resource) => getRepoFact(r)?.p || '';
  const isArchived = (r: Resource) => Boolean(getRepoFact(r)?.a);

  const active6m = resources.filter((r) => {
    if (!pushedAt(r) || isArchived(r)) return false;
    const days = Math.round((Date.parse(REPO_FACTS_DATE) - Date.parse(pushedAt(r))) / 86400000);
    return days >= 0 && days <= ACTIVE_DAYS;
  }).length;

  const categoryStats = categories.map((c) => {
    const items = byStars.filter((r) => r.category === c.name);
    return { slug: c.slug, count: items.length, top: items.slice(0, 3) };
  });
  const featured = categoryStats.map((s) => s.top[0]).filter(Boolean).slice(0, 12);
  const updated = resources
    .filter((r) => pushedAt(r) && !isArchived(r))
    .sort((a, b) => pushedAt(b).localeCompare(pushedAt(a)) || (b.stars || 0) - (a.stars || 0))
    .slice(0, 12);
  const fresh = [...resources]
    .sort((a, b) => (b.observed_at || '').localeCompare(a.observed_at || '') || b.id - a.id)
    .slice(0, 12);
  const stars = byStars.slice(0, 12);

  const used = new Map<number, Resource>();
  for (const r of [...categoryStats.flatMap((s) => s.top), ...updated, ...fresh, ...stars]) {
    used.set(r.id, r);
  }
  const ids = (list: Resource[]) => list.map((r) => r.id);

  return {
    active6m,
    factsDate: REPO_FACTS_DATE,
    latestObserved: resources.reduce((m, r) => (r.observed_at > m ? r.observed_at : m), ''),
    tools: [...used.values()].map((r) => localizeTool(r, meta)),
    featured: ids(featured),
    updated: ids(updated),
    fresh: ids(fresh),
    stars: ids(stars),
    categories: categoryStats.map((s) => ({ slug: s.slug, count: s.count, top: ids(s.top) })),
    domains: DOMAIN_OPTIONS.map((d) => ({
      key: d.key as string,
      count: resources.filter((r) => r.domains?.includes(d.key)).length,
    })).filter((d) => d.count > 0),
    guides: guides.slice(0, 3).map((g) => summarizeGuide(g, guideTr)),
  };
}

function buildTools(
  resources: Resource[],
  meta: ResourceMetaDict,
  guideTr: GuideTranslationDict
): Record<string, ToolPageData> {
  const byCategory = new Map<string, Resource[]>();
  for (const r of resources) {
    byCategory.set(r.category, [...(byCategory.get(r.category) || []), localizeTool(r, meta)]);
  }
  const out: Record<string, ToolPageData> = {};
  for (const r of resources) {
    out[r.slug] = {
      resource: localizeTool(r, meta),
      related: (byCategory.get(r.category) || []).filter((x) => x.id !== r.id).slice(0, 5),
      guides: guides
        .filter((g) => g.relatedResourceSlugs?.includes(r.slug))
        .map((g) => summarizeGuide(g, guideTr)),
    };
  }
  return out;
}

function buildGuideTools(resources: Resource[], meta: ResourceMetaDict): Record<string, Resource> {
  const wanted = new Set(guides.flatMap((g) => g.relatedResourceSlugs || []));
  return Object.fromEntries(
    resources.filter((r) => wanted.has(r.slug)).map((r) => [r.slug, localizeTool(r, meta)])
  );
}

function pick<T>(lang: SupportedLanguage, vi: T, en: T, zh: T): T {
  return lang === 'zh' ? zh : lang === 'en' ? en : vi;
}

function summarizeCompany(c: TechCompany, lang: SupportedLanguage): TechCompanySummary {
  const solutions = pick(lang, c.solutions, c.solutionsEn, c.solutionsZh);
  return {
    id: c.id,
    slug: c.slug,
    name: getTechCompanyDisplayName(c, lang),
    tagline: pick(lang, c.tagline, c.taglineEn, c.taglineZh),
    excerpt: pick(lang, c.excerpt, c.excerptEn, c.excerptZh),
    category: pick(lang, c.category, c.categoryEn, c.categoryZh),
    categorySlug: c.categorySlug,
    secondaryCategories: c.secondaryCategories,
    companyType: c.companyType,
    cities: c.cities,
    companySize: c.companySize,
    foundedYear: c.foundedYear,
    officialUrl: c.officialUrl,
    topSolutions: solutions.slice(0, 2),
    solutionCount: solutions.length,
    hiringFreshers: c.hiringFreshers,
    featured: c.featured,
  };
}

function detailCompany(c: TechCompany, lang: SupportedLanguage): TechCompanyDetail {
  return {
    ...summarizeCompany(c, lang),
    description: pick(lang, c.description, c.descriptionEn, c.descriptionZh),
    headquarters: pick(lang, c.headquarters, c.headquartersEn, c.headquartersZh),
    parentGroup: c.parentGroup,
    stockTicker: c.stockTicker,
    solutions: pick(lang, c.solutions, c.solutionsEn, c.solutionsZh),
    techDomains: c.techDomains,
    notableProductsOrClients: c.notableProductsOrClients,
    strengths: pick(lang, c.strengths, c.strengthsEn, c.strengthsZh),
    careerOpportunity: pick(lang, c.careerOpportunity, c.careerOpportunityEn, c.careerOpportunityZh),
    tags: c.tags,
  };
}

/** 4 công ty cùng lĩnh vực chính; thiếu thì bù bằng công ty có lĩnh vực phụ trùng. */
function relatedCompanies(company: TechCompany): TechCompany[] {
  const others = techCompanies.filter((c) => c.slug !== company.slug);
  const samePrimary = others.filter((c) => c.categorySlug === company.categorySlug);
  const sameSecondary = others.filter(
    (c) =>
      c.categorySlug !== company.categorySlug &&
      c.secondaryCategories?.includes(company.categorySlug)
  );
  return [...samePrimary, ...sameSecondary].slice(0, 4);
}

function buildCompanyPages(lang: SupportedLanguage): Record<string, CompanyPageData> {
  return Object.fromEntries(
    techCompanies.map((c) => [
      c.slug,
      {
        company: detailCompany(c, lang),
        related: relatedCompanies(c).map((r) => summarizeCompany(r, lang)),
      },
    ])
  );
}

export function buildPageData(
  resources: Resource[],
  lang: SupportedLanguage,
  meta: ResourceMetaDict,
  guideTr: GuideTranslationDict
) {
  return {
    home: buildHome(resources, meta, guideTr),
    guideTools: buildGuideTools(resources, meta),
    companies: techCompanies.map((c) => summarizeCompany(c, lang)),
    toolPages: buildTools(resources, meta, guideTr),
    companyPages: buildCompanyPages(lang),
  };
}

export const guideCount = guides.length;
export const buildCompanySearch = () => techCompanies.map(toSearchEntry);
