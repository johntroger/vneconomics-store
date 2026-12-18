import { Resource } from '../types';
import { EnrichedResource } from './facetExtractor';
import { getLanguage } from '../core/i18n/i18nService';
import { getCategoryLabel, getNeedLabel } from '../core/i18n/taxonomy';

/**
 * Remove Vietnamese accents and normalize for flexible search (supports VI, EN, ZH)
 */
export function normalizeVietnamese(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .trim();
}

/**
 * Domain-specific Vietnamese <-> English <-> Simplified Chinese synonyms
 */
const SYNONYM_GROUPS: string[][] = [
  ['tts', 'speech', 'voice', 'doc van ban', 'giong noi', '语音合成', '文本转语音', '配音'],
  ['asr', 'whisper', 'chep loi', 'chuyen giong noi thanh van ban', 'subtitles', 'phu de', '语音识别', '字幕', '转写'],
  ['ocr', 'nhan dien chu', 'scan', 'anh sang chu', '文字识别', '扫描'],
  ['offline', 'local', 'cuc bo', 'tren may', 'khong can mang', 'rieng tu', 'self-host', '本地', '离线', '自托管', '隐私'],
  ['academic', 'hoc thuat', 'nghien cuu', 'luan van', 'trich dan', 'zotero', 'latex', 'apa', '学术', '科研', '论文', '文献'],
  ['pdf', 'tai lieu', 'van ban', 'word', 'docx', 'markdown', '文档', '格式转换'],
  ['diagram', 'so do', 'bieu do', 'erd', 'mindmap', 'luu do', 've so do', '流程图', '思维导图', '架构图'],
  ['video', 'cat ghep video', 'quay man hinh', 'screen recorder', '视频', '剪辑', '录屏'],
  ['database', 'co so du lieu', 'sql', 'postgres', 'sqlite', '数据库'],
  ['automation', 'tu dong hoa', 'workflow', 'ket noi api', '自动化', '工作流'],
  ['password', 'mat khau', 'bao mat', 'ma hoa', 'encrypted', '密码', '安全', '加密'],
  ['note', 'ghi chu', 'second brain', 'pkm', 'tri thuc', '笔记', '知识库', '第二大脑'],
  ['open source', 'ma nguon mo', '开源', '免费'],
];

/**
 * Expand query tokens with domain synonyms (normalized)
 */
export function expandQueryWithSynonyms(normQuery: string): string[] {
  const expanded = new Set<string>([normQuery]);
  for (const group of SYNONYM_GROUPS) {
    if (group.some((term) => normQuery.includes(term))) {
      for (const term of group) {
        expanded.add(term);
      }
    }
  }
  return Array.from(expanded);
}

/**
 * Score a single enriched resource against a search query.
 * Returns 0 if no match, or positive relevance score (> 0) if matched.
 */
export function scoreEnrichedResource(enriched: EnrichedResource, query: string): number {
  if (!query || !query.trim()) return 1;

  const item = enriched.resource;
  const lang = getLanguage();
  const normQuery = normalizeVietnamese(query);
  if (!normQuery) return 1;

  const normTitle = normalizeVietnamese(item.title);
  const normExcerpt = normalizeVietnamese(item.excerpt);
  const normCategory = normalizeVietnamese(`${item.category} ${getCategoryLabel(item.category, lang)}`);
  const normNeed = normalizeVietnamese(`${item.need} ${getNeedLabel(item.need, lang)}`);
  const normReq = normalizeVietnamese(item.requirements);
  const normRepo = normalizeVietnamese(item.repo_id);
  const normSlug = normalizeVietnamese(item.slug);
  const normMeta = `${normTitle} ${normExcerpt} ${normCategory} ${normNeed} ${normReq} ${normRepo} ${normSlug} ${enriched.subTags.join(' ')} ${enriched.platforms.join(' ')} ${enriched.languages.join(' ')} ${enriched.topics.join(' ').replace(/-/g, ' ')} ${enriched.licenseShort.toLowerCase()}`;

  let score = 0;

  if (normTitle === normQuery) {
    score += 120;
  } else if (normTitle.startsWith(normQuery)) {
    score += 75;
  } else if (normTitle.includes(normQuery)) {
    score += 50;
  }

  if (normSlug.includes(normQuery) || normRepo.includes(normQuery)) {
    score += 35;
  }
  if (normCategory.includes(normQuery) || normNeed.includes(normQuery)) {
    score += 25;
  }
  if (normExcerpt.includes(normQuery)) {
    score += 20;
  }
  if (normReq.includes(normQuery)) {
    score += 12;
  }

  const queryTokens = normQuery.split(/\s+/).filter(Boolean);
  if (score === 0 && queryTokens.length > 1) {
    const allTokensMatch = queryTokens.every((token) => normMeta.includes(token));
    if (allTokensMatch) {
      score += 22;
    }
  }

  // Synonym fallback boost when direct match is weak or missing
  if (score === 0) {
    const variants = expandQueryWithSynonyms(normQuery);
    for (const variant of variants) {
      if (variant !== normQuery && normMeta.includes(variant)) {
        score += 14;
        break;
      }
    }
  }

  if (score > 0) {
    const stars = item.stars || 0;
    const starBonus = Math.min(18, Math.log10(stars + 1) * 2.8);
    return score + starBonus;
  }

  return 0;
}

/**
 * Check if a resource matches a search query with accent-insensitive and word-by-word matching
 */
export function matchResource(item: Resource, query: string): boolean {
  if (!query || !query.trim()) return true;

  const lang = getLanguage();
  const rawQuery = query.toLowerCase().trim();
  const normQuery = normalizeVietnamese(query);

  const locCat = getCategoryLabel(item.category, lang);
  const locNeed = getNeedLabel(item.need, lang);

  const rawTitle = (item.title || '').toLowerCase();
  const rawExcerpt = (item.excerpt || '').toLowerCase();
  const rawCategory = `${item.category || ''} ${locCat}`.toLowerCase();
  const rawNeed = `${item.need || ''} ${locNeed}`.toLowerCase();
  const rawRequirements = (item.requirements || '').toLowerCase();
  const rawRepo = (item.repo_id || '').toLowerCase();
  const rawSlug = (item.slug || '').toLowerCase();

  if (
    rawTitle.includes(rawQuery) ||
    rawExcerpt.includes(rawQuery) ||
    rawCategory.includes(rawQuery) ||
    rawNeed.includes(rawQuery) ||
    rawRequirements.includes(rawQuery) ||
    rawRepo.includes(rawQuery) ||
    rawSlug.includes(rawQuery)
  ) {
    return true;
  }

  const normTitle = normalizeVietnamese(item.title);
  const normExcerpt = normalizeVietnamese(item.excerpt);
  const normCategory = normalizeVietnamese(`${item.category} ${locCat}`);
  const normNeed = normalizeVietnamese(`${item.need} ${locNeed}`);
  const normRequirements = normalizeVietnamese(item.requirements);
  const normRepo = normalizeVietnamese(item.repo_id);
  const normSlug = normalizeVietnamese(item.slug);

  const fullNormalizedContent = `${normTitle} ${normExcerpt} ${normCategory} ${normNeed} ${normRequirements} ${normRepo} ${normSlug}`;

  if (fullNormalizedContent.includes(normQuery)) {
    return true;
  }

  const queryTokens = normQuery.split(/\s+/).filter(Boolean);
  if (queryTokens.length > 1) {
    return queryTokens.every((token) => fullNormalizedContent.includes(token));
  }

  return false;
}

/**
 * Score and rank matching resources for quick search dropdown / autocomplete
 */
export function searchResources(items: Resource[], query: string, limit = 8): Resource[] {
  if (!query || !query.trim()) return [];

  const lang = getLanguage();
  const normQuery = normalizeVietnamese(query);
  const queryTokens = normQuery.split(/\s+/).filter(Boolean);
  const variants = expandQueryWithSynonyms(normQuery);

  const scored: { item: Resource; score: number }[] = [];

  for (const item of items) {
    const normTitle = normalizeVietnamese(item.title);
    const normExcerpt = normalizeVietnamese(item.excerpt);
    const normCategory = normalizeVietnamese(`${item.category} ${getCategoryLabel(item.category, lang)}`);
    const normNeed = normalizeVietnamese(`${item.need} ${getNeedLabel(item.need, lang)}`);
    const normRepo = normalizeVietnamese(item.repo_id);
    const fullNormalizedContent = `${normTitle} ${normExcerpt} ${normCategory} ${normNeed} ${normRepo} ${item.slug}`;

    let score = 0;

    if (normTitle === normQuery) {
      score += 100;
    } else if (normTitle.startsWith(normQuery)) {
      score += 60;
    } else if (normTitle.includes(normQuery)) {
      score += 40;
    }

    if (normRepo.includes(normQuery) || item.slug.includes(normQuery)) {
      score += 30;
    }

    if (normCategory.includes(normQuery) || normNeed.includes(normQuery)) {
      score += 25;
    }

    if (normExcerpt.includes(normQuery)) {
      score += 15;
    }

    if (score === 0 && queryTokens.length > 1) {
      const allTokensMatch = queryTokens.every((token) => fullNormalizedContent.includes(token));
      if (allTokensMatch) {
        score += 20;
      }
    }

    if (score === 0) {
      for (const v of variants) {
        if (v !== normQuery && fullNormalizedContent.includes(v)) {
          score += 12;
          break;
        }
      }
    }

    if (score > 0) {
      const stars = item.stars || 0;
      const starBonus = Math.min(20, Math.log10(stars + 1) * 3);
      scored.push({ item, score: score + starBonus });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}
