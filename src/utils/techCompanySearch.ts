import type { TechCompany } from '../types';
import type { TechCompanySearchEntry, TechCompanySummary } from '../types/pageData';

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

/** Chạy lúc build: gom chữ của cả 3 ngôn ngữ để tìm được bằng tiếng nào cũng ra. */
export function toSearchEntry(item: TechCompany): TechCompanySearchEntry {
  return {
    id: item.id,
    exactName: normalizeTechQuery(item.name),
    name: normalizeTechQuery(`${item.name} ${item.nameEn || ''} ${item.nameZh || ''}`),
    tagline: normalizeTechQuery(`${item.tagline} ${item.taglineEn} ${item.taglineZh}`),
    cat: normalizeTechQuery(`${item.category} ${item.categoryEn} ${item.categoryZh}`),
    solutions: normalizeTechQuery(
      `${item.solutions.join(' ')} ${item.solutionsEn.join(' ')} ${item.solutionsZh.join(' ')}`
    ),
    meta: normalizeTechQuery(
      `${item.tags.join(' ')} ${item.techDomains.join(' ')} ${item.notableProductsOrClients.join(' ')} ${item.cities.join(' ')} ${item.headquarters} ${item.headquartersEn} ${item.headquartersZh} ${item.excerpt} ${item.excerptEn} ${item.excerptZh} ${item.companyType} ${item.parentGroup || ''} ${item.stockTicker || ''} ${item.slug}`
    ),
  };
}

/** Dùng tạm khi gói tìm kiếm đầy đủ chưa tải xong (hoặc tải lỗi). */
export function summaryToSearchEntry(item: TechCompanySummary): TechCompanySearchEntry {
  const name = normalizeTechQuery(item.name);
  return {
    id: item.id,
    exactName: name,
    name,
    tagline: normalizeTechQuery(item.tagline),
    cat: normalizeTechQuery(item.category),
    solutions: normalizeTechQuery(item.topSolutions.join(' ')),
    meta: normalizeTechQuery(
      `${item.cities.join(' ')} ${item.excerpt} ${item.companyType} ${item.slug}`
    ),
  };
}

const fullText = (n: TechCompanySearchEntry) =>
  `${n.name} ${n.tagline} ${n.cat} ${n.solutions} ${n.meta}`;

export function matchTechCompany(entry: TechCompanySearchEntry, query: string): boolean {
  const normQuery = normalizeTechQuery(query);
  if (!normQuery) return true;

  const full = fullText(entry);
  if (full.includes(normQuery)) return true;
  const tokens = normQuery.split(/\s+/).filter(Boolean);
  return tokens.length > 1 && tokens.every((t) => full.includes(t));
}

export function searchTechCompanies(
  items: TechCompanySummary[],
  entries: TechCompanySearchEntry[],
  query: string,
  limit = 6
): TechCompanySummary[] {
  const normQuery = normalizeTechQuery(query);
  if (!normQuery) return [];
  const tokens = normQuery.split(/\s+/).filter(Boolean);
  const itemById = new Map(items.map((item) => [item.id, item]));
  const scored: { item: TechCompanySummary; score: number }[] = [];

  for (const n of entries) {
    const item = itemById.get(n.id);
    if (!item) continue;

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

    if (score === 0 && tokens.length > 1) {
      const full = fullText(n);
      if (tokens.every((t) => full.includes(t))) score += 18;
    }

    if (score > 0) {
      scored.push({ item, score: score + (item.featured ? 8 : 0) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}
