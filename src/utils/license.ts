/**
 * Rút gọn chuỗi giấy phép (có thể là mã SPDX hoặc câu mô tả tiếng Việt)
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

export function shortLicense(license?: string | null): string {
  const text = (license || '').trim();
  if (!text) return 'Mã nguồn mở';
  // Chuỗi SPDX ngắn (vd "MIT / Apache-2.0") thì giữ nguyên
  if (text.length <= 18 && !/\s{2,}/.test(text) && !/Mã|miễn phí/i.test(text)) return text;
  for (const [re, label] of PATTERNS) if (re.test(text)) return label;
  return 'Mã nguồn mở';
}
