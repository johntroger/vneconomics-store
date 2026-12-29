/**
 * Tính sẵn dữ liệu và đồ thị liên kết nội bộ cho từng trang.
 * File này CHỈ chạy lúc build (scripts/lib/vite-page-data.mjs),
 * không import từ mã chạy trên trình duyệt vì nó kéo theo toàn bộ dữ liệu.
 */
import type { Guide, Resource, TechCompany } from '../../types';
import type {
  CompanyLinkSummary,
  CompanyPageData,
  GuideLinkData,
  GuideSummary,
  HomeData,
  HubCrossLinksMap,
  HubLinkSummary,
  TechCompanyDetail,
  TechCompanySummary,
  ToolLinkSummary,
  ToolPageData,
} from '../../types/pageData';
import type { SupportedLanguage } from '../../core/i18n/i18nService';
import type { GuideTranslationDict, ResourceMetaDict } from '../../core/i18n/localeDataService';
import { getRepoFact, REPO_FACTS_DATE } from '../../utils/facetExtractor';
import { DOMAIN_OPTIONS, type DomainKey } from '../../utils/domainClassifier';
import { toSearchEntry } from '../../utils/techCompanySearch';
import { categories } from '../categories';
import { guides } from '../guides';
import { techCompanies, techCompanyCategories, getTechCompanyDisplayName } from '../techCompanies';
import {
  buildCanonicalSiteGraph,
  buildEntityLexicon,
  extractInlineLinksFromTexts,
  getLocalizedCategoryInfo,
  getLocalizedDomainInfo,
} from './internalLinkEngine';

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

function summarizeToolLink(r: Resource, meta: ResourceMetaDict): ToolLinkSummary {
  const tr = meta[r.slug];
  return {
    id: r.id,
    slug: r.slug,
    title: tr?.title || r.title,
    excerpt: tr?.excerpt || r.excerpt,
    category: r.category,
    stars: r.stars,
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

function summarizeCompanyLink(c: TechCompany, lang: SupportedLanguage): CompanyLinkSummary {
  return {
    id: c.id,
    slug: c.slug,
    name: getTechCompanyDisplayName(c, lang),
    category: pick(lang, c.category, c.categoryEn, c.categoryZh),
    tagline: pick(lang, c.tagline, c.taglineEn, c.taglineZh),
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

export function buildPageData(
  resources: Resource[],
  lang: SupportedLanguage,
  meta: ResourceMetaDict,
  guideTr: GuideTranslationDict,
  enMetaForGraph: ResourceMetaDict = {}
) {
  const graph = buildCanonicalSiteGraph({
    resources,
    categories,
    guides,
    companies: techCompanies,
    enMeta: enMetaForGraph,
  });

  const lexicon = buildEntityLexicon({
    lang,
    resources,
    meta,
    categories,
    companies: techCompanies,
    guides,
    guideTr,
  });

  const toolBySlug = new Map<string, Resource>(resources.map((r) => [r.slug, r]));
  const localizedToolBySlug = new Map<string, Resource>(
    resources.map((r) => [r.slug, localizeTool(r, meta)])
  );
  const guideSummaryBySlug = new Map<string, GuideSummary>(
    guides.map((g) => [g.slug, summarizeGuide(g, guideTr)])
  );
  const companyBySlug = new Map<string, TechCompany>(techCompanies.map((c) => [c.slug, c]));
  const companySummaryBySlug = new Map<string, TechCompanySummary>(
    techCompanies.map((c) => [c.slug, summarizeCompany(c, lang)])
  );
  const catBySlug = new Map(categories.map((c) => [c.slug, c]));
  const domByKey = new Map(DOMAIN_OPTIONS.map((d) => [d.key, d]));

  const toDomainHubSummary = (dk: DomainKey): HubLinkSummary | null => {
    const dom = domByKey.get(dk);
    if (!dom) return null;
    const loc = getLocalizedDomainInfo(dom, lang);
    return {
      slug: loc.slug,
      name: loc.name,
      href: `/linh-vuc/${loc.slug}`,
      count: resources.filter((r) => r.domains?.includes(dk)).length,
    };
  };

  const toCategoryHubSummary = (slug: string): HubLinkSummary | null => {
    const cat = catBySlug.get(slug);
    if (!cat) return null;
    const loc = getLocalizedCategoryInfo(cat, lang);
    return {
      slug: loc.slug,
      name: loc.name,
      href: `/danh-muc/${loc.slug}`,
      count: resources.filter((r) => r.category === cat.name).length,
    };
  };

  // 1. Tool detail pages (/data/tool/<lang>/<slug>.json)
  const toolPages: Record<string, ToolPageData> = {};
  for (const r of resources) {
    const relToolSlugs = graph.toolToTools.get(r.slug) || [];
    const relGuideSlugs = graph.toolToGuides.get(r.slug) || [];
    const relDomKeys = graph.toolToDomains.get(r.slug) || [];
    const relCompSlugs = graph.toolToCompanies.get(r.slug) || [];

    toolPages[r.slug] = {
      resource: localizedToolBySlug.get(r.slug)!,
      related: relToolSlugs.map((s) => localizedToolBySlug.get(s)!).filter(Boolean),
      guides: relGuideSlugs.map((s) => guideSummaryBySlug.get(s)!).filter(Boolean),
      domains: relDomKeys.map(toDomainHubSummary).filter((x): x is HubLinkSummary => Boolean(x)),
      relatedCompanies: relCompSlugs
        .map((s) => companyBySlug.get(s))
        .filter((x): x is TechCompany => Boolean(x))
        .map((c) => summarizeCompanyLink(c, lang)),
      aiMarketLink: graph.toolAiMarket.has(r.slug),
    };
  }

  // 2. Company detail pages (/data/company/<lang>/<slug>.json)
  const companyPages: Record<string, CompanyPageData> = {};
  for (const c of techCompanies) {
    const detail = detailCompany(c, lang);
    const relCompSlugs = graph.companyToCompanies.get(c.slug) || [];
    const domKey = graph.companyToDomain.get(c.slug);
    const relToolSlugs = graph.companyToTools.get(c.slug) || [];
    const relGuideSlugs = graph.companyToGuides.get(c.slug) || [];

    const inlineLinks = extractInlineLinksFromTexts(
      [detail.description, detail.careerOpportunity],
      {
        selfCanonicalPath: `/san-cong-ty/${c.slug}`,
        lexicon,
        maxLinks: 4,
      }
    );

    companyPages[c.slug] = {
      company: detail,
      related: relCompSlugs.map((s) => companySummaryBySlug.get(s)!).filter(Boolean),
      inlineLinks,
      domainHub: domKey ? toDomainHubSummary(domKey) || undefined : undefined,
      relatedTools: relToolSlugs
        .map((s) => toolBySlug.get(s))
        .filter((x): x is Resource => Boolean(x))
        .map((r) => summarizeToolLink(r, meta)),
      relatedGuides: relGuideSlugs.map((s) => guideSummaryBySlug.get(s)!).filter(Boolean),
      aiMarketLink: graph.companyAiMarket.has(c.slug),
    };
  }

  // 3. Guide links & Guide tools (virtual:vne-guide-links/<lang>, virtual:vne-guide-tools/<lang>)
  const wantedGuideToolSlugs = new Set<string>();
  const guideLinks: Record<string, GuideLinkData> = {};

  for (const g of guides) {
    const locG = lang === 'vi' ? g : { ...g, ...guideTr[g.slug] };
    const stepTexts = (locG.stepDetails?.length
      ? locG.stepDetails.map((s) => `${s.inputSummary || ''} ${s.agentActions || ''}`)
      : (locG.steps || []).map((s) => s.description || '')
    ).slice(0, 6);
    const glossaryTexts = (locG.glossary || []).slice(0, 6).map((item) => item.meaning);

    const inlineLinks = extractInlineLinksFromTexts(
      [locG.excerpt, locG.prerequisites, ...stepTexts, ...glossaryTexts],
      {
        selfCanonicalPath: `/huong-dan/${g.slug}`,
        lexicon,
        maxLinks: 5,
      }
    );

    const relToolSlugs = graph.guideToTools.get(g.slug) || [];
    for (const s of relToolSlugs) wantedGuideToolSlugs.add(s);

    guideLinks[g.slug] = {
      inlineLinks,
      relatedGuides: (graph.guideToGuides.get(g.slug) || [])
        .map((s) => guideSummaryBySlug.get(s)!)
        .filter(Boolean),
      relatedToolSlugs: relToolSlugs,
      categories: (graph.guideToCategories.get(g.slug) || [])
        .map(toCategoryHubSummary)
        .filter((x): x is HubLinkSummary => Boolean(x)),
      domains: (graph.guideToDomains.get(g.slug) || [])
        .map(toDomainHubSummary)
        .filter((x): x is HubLinkSummary => Boolean(x)),
      relatedCompanies: (graph.guideToCompanies.get(g.slug) || [])
        .map((s) => companyBySlug.get(s))
        .filter((x): x is TechCompany => Boolean(x))
        .map((c) => summarizeCompanyLink(c, lang)),
      aiMarketLink: graph.guideAiMarket.has(g.slug),
    };
  }

  const guideTools: Record<string, Resource> = Object.fromEntries(
    [...wantedGuideToolSlugs]
      .map((s) => localizedToolBySlug.get(s))
      .filter((x): x is Resource => Boolean(x))
      .map((r) => [r.slug, r])
  );

  // 4. Hub cross-links (virtual:vne-hub-links/<lang>)
  const hubCategories: HubCrossLinksMap['categories'] = {};
  for (const [cSlug, info] of graph.categoryHubs) {
    hubCategories[cSlug] = {
      siblingCategories: info.siblingCategories
        .map(toCategoryHubSummary)
        .filter((x): x is HubLinkSummary => Boolean(x)),
      domains: info.domains
        .map(toDomainHubSummary)
        .filter((x): x is HubLinkSummary => Boolean(x)),
      guides: info.guides.map((s) => guideSummaryBySlug.get(s)!).filter(Boolean),
    };
  }

  const hubDomains: HubCrossLinksMap['domains'] = {};
  for (const [domKey, info] of graph.domainHubs) {
    const compCat = techCompanyCategories.find((tc) => tc.slug === info.companyCategorySlug);
    const compLabel = compCat
      ? pick(lang, compCat.name, compCat.nameEn, compCat.nameZh)
      : pick(lang, 'Công ty Công nghệ Việt Nam', 'Vietnam Tech Companies', '越南科技企业');
    hubDomains[domKey] = {
      siblingDomains: info.siblingDomains
        .map(toDomainHubSummary)
        .filter((x): x is HubLinkSummary => Boolean(x)),
      categories: info.categories
        .map(toCategoryHubSummary)
        .filter((x): x is HubLinkSummary => Boolean(x)),
      guides: info.guides.map((s) => guideSummaryBySlug.get(s)!).filter(Boolean),
      companyHubHref: `/san-cong-ty?cat=${info.companyCategorySlug}`,
      companyHubLabel: compLabel,
    };
  }

  const hubLinks: HubCrossLinksMap = {
    categories: hubCategories,
    domains: hubDomains,
    aiMarket: {
      tools: graph.aiMarketHub.tools
        .map((s) => toolBySlug.get(s))
        .filter((x): x is Resource => Boolean(x))
        .map((r) => summarizeToolLink(r, meta)),
      guides: graph.aiMarketHub.guides.map((s) => guideSummaryBySlug.get(s)!).filter(Boolean),
      categories: graph.aiMarketHub.categories
        .map(toCategoryHubSummary)
        .filter((x): x is HubLinkSummary => Boolean(x)),
      companies: graph.aiMarketHub.companies
        .map((s) => companyBySlug.get(s))
        .filter((x): x is TechCompany => Boolean(x))
        .map((c) => summarizeCompanyLink(c, lang)),
    },
  };

  return {
    home: buildHome(resources, meta, guideTr),
    guideTools,
    guideLinks,
    hubLinks,
    companies: [...companySummaryBySlug.values()],
    toolPages,
    companyPages,
  };
}

export const guideCount = guides.length;
export const buildCompanySearch = () => techCompanies.map(toSearchEntry);
