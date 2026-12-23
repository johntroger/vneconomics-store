// Phần dùng chung của các script prerender: thẻ <head> SEO theo ngôn ngữ và ghi file vào dist/_pre/.
import fs from 'node:fs';
import path from 'node:path';

export const SITE = 'https://store.vneconomics.com';
export const DIST = path.resolve('dist');
export const OUT = path.join(DIST, '_pre');
export const OG_IMAGE = `${SITE}/logo.png`;

export const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const jsonLd = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

export const clip = (s, n = 160) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : `${t.slice(0, n - 1).replace(/\s+\S*$/, '')}…`;
};

export function langHref(baseRoute, lang) {
  const clean = baseRoute === '/' ? '/' : baseRoute.startsWith('/') ? baseRoute : `/${baseRoute}`;
  if (lang === 'en') return clean === '/' ? '/en/' : `/en${clean}`;
  if (lang === 'zh') return clean === '/' ? '/zh/' : `/zh${clean}`;
  return clean;
}

export function langCanonical(baseRoute, lang) {
  return `${SITE}${langHref(baseRoute, lang)}`;
}

function htmlLangAttr(lang) {
  return lang === 'zh' ? 'zh-CN' : lang;
}

function ogLocale(lang) {
  if (lang === 'zh') return 'zh_CN';
  if (lang === 'en') return 'en_US';
  return 'vi_VN';
}

export function brandName(lang) {
  return lang === 'vi' ? 'VibeLab Việt' : 'VibeLab Viet';
}

export function localeCode(lang) {
  if (lang === 'zh') return 'zh-CN';
  if (lang === 'en') return 'en-US';
  return 'vi-VN';
}

export function breadcrumb(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, url], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: url,
    })),
  };
}

export function render(template, { lang, baseRoute, title, description, ogType = 'website', schemas = [], body, modified }) {
  let html = template;
  const brand = brandName(lang);
  const canonical = langCanonical(baseRoute, lang);
  const fullTitle = /vibelab\s*vi[ệe]t/i.test(title) ? title : `${title} | ${brand}`;

  // Set <html lang="...">
  html = html.replace(/<html\s+lang="[^"]*"/i, `<html lang="${htmlLangAttr(lang)}"`);

  // Strip default homepage SEO tags
  html = html
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta\s+name="(description|keywords)"[^>]*>/g, '')
    .replace(/\s*<meta\s+property="og:[^"]+"[^>]*>/g, '')
    .replace(/\s*<meta\s+name="twitter:[^"]+"[^>]*>/g, '')
    .replace(/\s*<link\s+rel="canonical"[^>]*>/g, '')
    .replace(/\s*<link\s+rel="alternate"\s+hreflang="[^"]+"[^>]*>/g, '');

  const viUrl = langCanonical(baseRoute, 'vi');
  const enUrl = langCanonical(baseRoute, 'en');
  const zhUrl = langCanonical(baseRoute, 'zh');

  const head = [
    `<title>${esc(fullTitle)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<link rel="alternate" hreflang="vi" href="${viUrl}" />`,
    `<link rel="alternate" hreflang="en" href="${enUrl}" />`,
    `<link rel="alternate" hreflang="zh-Hans" href="${zhUrl}" />`,
    `<link rel="alternate" hreflang="x-default" href="${viUrl}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:title" content="${esc(fullTitle)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:site_name" content="${brand}" />`,
    `<meta property="og:locale" content="${ogLocale(lang)}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    modified ? `<meta property="article:modified_time" content="${modified}" />` : '',
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(fullTitle)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    ...schemas.map((s) => jsonLd(s).replace('<script ', '<script data-dynamic-seo="true" ')),
  ]
    .filter(Boolean)
    .join('\n    ');

  html = html.replace(/<meta charset="UTF-8" \/>/i, (m) => `${m}\n    ${head}`);
  // Hàm thay thế để ký tự $ trong nội dung không bị hiểu là mẫu đặc biệt
  html = html.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  return html;
}

export function write(urlPath, html) {
  const file = path.join(OUT, `${urlPath}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
}

export function readTemplate() {
  const templatePath = path.join(DIST, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('Chưa có dist/index.html, hãy chạy vite build trước.');
  }
  return fs.readFileSync(templatePath, 'utf8');
}
