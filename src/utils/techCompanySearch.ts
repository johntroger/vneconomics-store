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

export function matchTechCompany(company: TechCompany, query: string): boolean {
  if (!query || !query.trim()) return true;
  const normQuery = normalizeTechQuery(query);
  if (!normQuery) return true;

  const full = normalizeTechQuery(
    [
      company.name,
      company.nameEn || '',
      company.nameZh || '',
      company.tagline,
      company.taglineEn,
      company.taglineZh,
      company.excerpt,
      company.excerptEn,
      company.excerptZh,
      company.category,
      company.categoryEn,
      company.categoryZh,
      company.companyType,
      company.cities.join(' '),
      company.headquarters,
      company.headquartersEn,
      company.headquartersZh,
      company.solutions.join(' '),
      company.solutionsEn.join(' '),
      company.solutionsZh.join(' '),
      company.techDomains.join(' '),
      company.notableProductsOrClients.join(' '),
      company.parentGroup || '',
      company.stockTicker || '',
      company.tags.join(' '),
      company.slug,
    ].join(' ')
  );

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
    const normName = normalizeTechQuery(
      `${item.name} ${item.nameEn || ''} ${item.nameZh || ''}`
    );
    const normTagline = normalizeTechQuery(
      `${item.tagline} ${item.taglineEn} ${item.taglineZh}`
    );
    const normCat = normalizeTechQuery(
      `${item.category} ${item.categoryEn} ${item.categoryZh}`
    );
    const normSolutions = normalizeTechQuery(
      `${item.solutions.join(' ')} ${item.solutionsEn.join(' ')} ${item.solutionsZh.join(' ')}`
    );
    const normMeta = normalizeTechQuery(
      `${item.tags.join(' ')} ${item.techDomains.join(' ')} ${item.notableProductsOrClients.join(' ')} ${item.cities.join(' ')} ${item.parentGroup || ''} ${item.stockTicker || ''} ${item.slug}`
    );
    const full = `${normName} ${normTagline} ${normCat} ${normSolutions} ${normMeta}`;

    let score = 0;
    if (normalizeTechQuery(item.name) === normQuery) score += 100;
    else if (normName.startsWith(normQuery)) score += 65;
    else if (normName.includes(normQuery)) score += 45;

    if (normMeta.includes(normQuery)) score += 30;
    if (
      normCat.includes(normQuery) ||
      normSolutions.includes(normQuery) ||
      normTagline.includes(normQuery)
    ) {
      score += 20;
    }

    if (score === 0 && tokens.length > 1 && tokens.every((t) => full.includes(t))) {
      score += 18;
    }

    if (score > 0) {
      scored.push({ item, score: score + (item.featured ? 8 : 0) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}
