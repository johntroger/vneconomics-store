import { getLanguage, type SupportedLanguage } from '../core/i18n/i18nService';

/**
 * Rút gọn chuỗi giấy phép (có thể là mã SPDX hoặc câu mô tả)
 * thành nhãn ngắn để hiển thị trên thẻ công cụ.
 */
const PATTERNS: [RegExp, string][] = [
  [/\bAGPL/i, 'AGPL-3.0'],
  [/\bLGPL[- ]?v?2/i, 'LGPL-2.1'],
  [/\bLGPL/i, 'LGPL-3.0'],
  [/\bGPL[- ]?v?2/i, 'GPL-2.0'],
  [/\bGPL|GNU General/i, 'GPL-3.0'],
  [/\bApache/i, 'Apache-2.0'],
  [/\bMIT\b/i, 'MIT'],
  [/BSD[- ]?3/i, 'BSD-3-Clause'],
  [/BSD[- ]?2/i, 'BSD-2-Clause'],
  [/\bBSD\b/i, 'BSD'],
  [/\bMPL|Mozilla/i, 'MPL-2.0'],
  [/CC0/i, 'CC0-1.0'],
  [/CC[- ]BY[- ]SA/i, 'CC-BY-SA'],
  [/CC[- ]BY/i, 'CC-BY'],
  [/\bISC\b/i, 'ISC'],
  [/Unlicense/i, 'Unlicense'],
  [/Fair[- ]?code|Sustainable Use/i, 'Fair-code'],
  [/\bEPL\b|Eclipse/i, 'EPL'],
  [/\bOFL\b/i, 'OFL-1.1'],
  [/Zlib/i, 'Zlib'],
  [/PostgreSQL/i, 'PostgreSQL'],
];

function openSourceFallback(lang: SupportedLanguage): string {
  if (lang === 'en') return 'Open-source';
  if (lang === 'zh') return '开源';
  return 'Mã nguồn mở';
}

export function shortLicense(
  license?: string | null,
  lang: SupportedLanguage = getLanguage()
): string {
  const text = (license || '').trim();
  if (!text) return openSourceFallback(lang);
  // Chuỗi SPDX ngắn (vd "MIT / Apache-2.0") thì giữ nguyên
  if (
    text.length <= 18 &&
    !/\s{2,}/.test(text) &&
    !/Mã|miễn phí|open[- ]?source|free|开源|免费/i.test(text)
  ) {
    return text;
  }
  for (const [re, label] of PATTERNS) if (re.test(text)) return label;
  return openSourceFallback(lang);
}
