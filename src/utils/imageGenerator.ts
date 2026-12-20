import { getLanguage } from '../core/i18n/i18nService';
import { getNeedLabel } from '../core/i18n/taxonomy';

/**
 * Dynamic High-Quality SVG Cover Generator
 * Generates content-matching 16:9 (800x450) SVG covers for each software resource and guide.
 */

interface CoverOptions {
  title: string;
  category: string;
  need?: string;
  stars?: number | null;
  slug?: string;
}

const categoryPalettes: Record<string, { from: string; to: string; accent: string }> = {
  'Tài liệu và công việc văn phòng': { from: '#141d2c', to: '#2456b8', accent: '#60a5fa' },
  'Ghi chú và tri thức cá nhân': { from: '#2e1065', to: '#6366f1', accent: '#a855f7' },
  'Workflow và ứng dụng trực quan': { from: '#064e3b', to: '#059669', accent: '#34d399' },
  'AI trên máy và không gian trò chuyện': { from: '#083344', to: '#0891b2', accent: '#22d3ee' },
  'Coding agent và cách làm dự án': { from: '#18181b', to: '#3f3f46', accent: '#f59e0b' },
  'Skills và phương pháp làm việc': { from: '#701a75', to: '#c026d3', accent: '#f472b6' },
  'Thiết kế và hình ảnh': { from: '#4c0519', to: '#e11d48', accent: '#fb7185' },
  'Âm thanh và video': { from: '#7c2d12', to: '#ea580c', accent: '#fb923c' },
  'Dữ liệu và giao diện ứng dụng': { from: '#134e4a', to: '#0d9488', accent: '#2dd4bf' },
  'Lưu trữ và công cụ cá nhân': { from: '#1e293b', to: '#475569', accent: '#94a3b8' },
  'Phân tích dữ liệu và BI': { from: '#0c4a6e', to: '#0284c7', accent: '#38bdf8' },
  'Marketing, CRM và chăm sóc khách hàng': { from: '#831843', to: '#db2777', accent: '#f9a8d4' },
  'Quản trị doanh nghiệp và thương mại': { from: '#1e3a8a', to: '#4f46e5', accent: '#a5b4fc' },
  'Tài chính, kế toán và đầu tư': { from: '#14532d', to: '#16a34a', accent: '#86efac' },
  'Giáo dục và nghiên cứu khoa học': { from: '#713f12', to: '#ca8a04', accent: '#fde047' },
};

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', sans-serif";

/** Escape text for SVG. Always call AFTER truncating, so an entity is never cut in half. */
function esc(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function clip(text: string, max: number): string {
  return text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text;
}

/** Tên ngắn của công cụ: phần trước dấu ":" / "—" / "(" trong tiêu đề biên tập. */
export function shortToolName(title: string): string {
  const head = title.split(/\s[—–-]\s|[:：]|\(/)[0].trim();
  return head || title;
}

/** Bẻ tên thành tối đa 2 dòng theo từ. */
function wrapName(name: string, perLine: number): string[] {
  const words = name.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= perLine) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > 2) return [lines[0], clip(lines.slice(1).join(' '), perLine)];
  return lines.map((l) => clip(l, perLine));
}

const coverCache = new Map<string, string>();
const MAX_COVER_CACHE = 400;

export function getProductCover({ title, category, need }: CoverOptions): string {
  const lang = getLanguage();
  const cacheKey = `${lang}|${category}|${title}|${need || ''}`;
  const cached = coverCache.get(cacheKey);
  if (cached) return cached;

  const palette = categoryPalettes[category] || { from: '#141d2c', to: '#2456b8', accent: '#60a5fa' };
  const name = shortToolName(title);
  const big = name.length <= 14;
  const fontSize = big ? 78 : 60;
  const lines = wrapName(name, big ? 14 : 20);
  const lineHeight = fontSize * 1.08;
  const blockHeight = lines.length * lineHeight + 56;
  const top = Math.max(110, (450 - blockHeight) / 2 + fontSize * 0.8);
  const defaultNeed = lang === 'en' ? 'Digital Tool' : lang === 'zh' ? '数字工具' : 'Công cụ số';
  const resolvedNeed = need ? getNeedLabel(need, lang) : defaultNeed;
  const needText = esc(clip(resolvedNeed, 44));
  const initial = esc(name.replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || '•');

  const nameSvg = lines
    .map(
      (line, i) =>
        `<text x="56" y="${(top + i * lineHeight).toFixed(0)}" font-family="${FONT}" font-size="${fontSize}" font-weight="800" fill="#ffffff" letter-spacing="-1.5">${esc(line)}</text>`
    )
    .join('');
  const needY = (top + (lines.length - 1) * lineHeight + 58).toFixed(0);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${palette.from}"/>
        <stop offset="100%" stop-color="${palette.to}"/>
      </linearGradient>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#ffffff" stroke-width="1" stroke-opacity="0.07"/>
      </pattern>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <rect width="800" height="450" fill="url(#grid)"/>
    <circle cx="690" cy="330" r="190" fill="${palette.accent}" opacity="0.16"/>
    <text x="690" y="400" text-anchor="middle" font-family="${FONT}" font-size="260" font-weight="900" fill="#ffffff" opacity="0.10">${initial}</text>
    ${nameSvg}
    <rect x="56" y="${(Number(needY) - 34).toFixed(0)}" width="64" height="5" rx="2.5" fill="${palette.accent}"/>
    <text x="56" y="${needY}" font-family="${FONT}" font-size="26" font-weight="600" fill="#ffffff" opacity="0.88">${needText}</text>
  </svg>`;

  const uri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  if (coverCache.size >= MAX_COVER_CACHE) {
    const firstKey = coverCache.keys().next().value;
    if (firstKey !== undefined) coverCache.delete(firstKey);
  }
  coverCache.set(cacheKey, uri);
  return uri;
}
