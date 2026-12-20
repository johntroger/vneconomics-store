import { TechCompany } from '../types';

export function normalizeTechQuery(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .trim();
}

interface NormalizedTechCompany {
  exactName: string;
  name: string;
  tagline: string;
  cat: string;
  solutions: string;
  meta: string;
  full: string;
}

const normalizedCompanyCache = new WeakMap<TechCompany, NormalizedTechCompany>();

function getNormalizedCompany(item: TechCompany): NormalizedTechCompany {
  const cached = normalizedCompanyCache.get(item);
  if (cached) return cached;

  const exactName = normalizeTechQuery(item.name);
  const name = normalizeTechQuery(`${item.name} ${item.nameEn || ''} ${item.nameZh || ''}`);
  const tagline = normalizeTechQuery(`${item.tagline} ${item.taglineEn} ${item.taglineZh}`);
  const cat = normalizeTechQuery(`${item.category} ${item.categoryEn} ${item.categoryZh}`);
  const solutions = normalizeTechQuery(
    `${item.solutions.join(' ')} ${item.solutionsEn.join(' ')} ${item.solutionsZh.join(' ')}`
  );
  const meta = normalizeTechQuery(
    `${item.tags.join(' ')} ${item.techDomains.join(' ')} ${item.notableProductsOrClients.join(' ')} ${item.cities.join(' ')} ${item.headquarters} ${item.headquartersEn} ${item.headquartersZh} ${item.excerpt} ${item.excerptEn} ${item.excerptZh} ${item.companyType} ${item.parentGroup || ''} ${item.stockTicker || ''} ${item.slug}`
  );
  const entry: NormalizedTechCompany = {
    exactName,
    name,
    tagline,
    cat,
    solutions,
    meta,
    full: `${name} ${tagline} ${cat} ${solutions} ${meta}`,
  };
  normalizedCompanyCache.set(item, entry);
  return entry;
}

export function matchTechCompany(company: TechCompany, query: string): boolean {
  if (!query || !query.trim()) return true;
  const normQuery = normalizeTechQuery(query);
  if (!normQuery) return true;

  const { full } = getNormalizedCompany(company);
  if (full.includes(normQuery)) return true;
  const tokens = normQuery.split(/\s+/).filter(Boolean);
  return tokens.length > 1 && tokens.every((t) => full.includes(t));
}

export function searchTechCompanies(
  items: TechCompany[],
  query: string,
  limit = 6
): TechCompany[] {
  if (!query || !query.trim()) return [];
  const normQuery = normalizeTechQuery(query);
  if (!normQuery) return [];
  const tokens = normQuery.split(/\s+/).filter(Boolean);
  const scored: { item: TechCompany; score: number }[] = [];

  for (const item of items) {
    const n = getNormalizedCompany(item);

    let score = 0;
    if (n.exactName === normQuery) score += 100;
    else if (n.name.startsWith(normQuery)) score += 65;
    else if (n.name.includes(normQuery)) score += 45;

    if (n.meta.includes(normQuery)) score += 30;
    if (
      n.cat.includes(normQuery) ||
      n.solutions.includes(normQuery) ||
      n.tagline.includes(normQuery)
    ) {
      score += 20;
    }

    if (score === 0 && tokens.length > 1 && tokens.every((t) => n.full.includes(t))) {
      score += 18;
    }

    if (score > 0) {
      scored.push({ item, score: score + (item.featured ? 8 : 0) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}
