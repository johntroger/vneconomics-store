import fs from 'node:fs';
import path from 'node:path';
import { loadCatalogData } from './lib/catalog-data.mjs';

const BASE_URL = 'https://store.vneconomics.com';
const TODAY = new Date().toISOString().split('T')[0];

function localizedUrl(basePath, lang) {
  const p = basePath === '/' ? '/' : basePath.startsWith('/') ? basePath : `/${basePath}`;
  if (lang === 'en') return p === '/' ? `${BASE_URL}/en/` : `${BASE_URL}/en${p}`;
  if (lang === 'zh') return p === '/' ? `${BASE_URL}/zh/` : `${BASE_URL}/zh${p}`;
  return `${BASE_URL}${p}`;
}

function renderHreflangLinks(basePath) {
  const viUrl = localizedUrl(basePath, 'vi');
  const enUrl = localizedUrl(basePath, 'en');
  const zhUrl = localizedUrl(basePath, 'zh');
  return [
    `    <xhtml:link rel="alternate" hreflang="vi" href="${viUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="zh-Hans" href="${zhUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${viUrl}" />`,
  ].join('\n');
}

async function main() {
  console.log('Generating trilingual sitemap.xml and robots.txt...');

  const robotsContent = `# Robots.txt for VibeLab Store (store.vneconomics.com)
User-agent: *
Allow: /

# Bản HTML prerender nội bộ, chỉ phục vụ qua URL chuẩn
Disallow: /_pre/

# Sitemap
Sitemap: ${BASE_URL}/sitemap.xml
`;

  const publicDir = path.resolve('public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsContent, 'utf8');
  console.log('Created public/robots.txt');

  const { resources, categories, DOMAIN_OPTIONS, classifyResourceDomains } = await loadCatalogData();
  const maxDate = (items) =>
    items.reduce((m, r) => (r.observed_at > m ? r.observed_at : m), '') || TODAY;
  const catalogLastmod = maxDate(resources);

  const guidesDir = path.resolve('src/data/guides');
  const guideFilesContent = [fs.readFileSync(path.resolve('src/data/guides.ts'), 'utf8')];
  if (fs.existsSync(guidesDir)) {
    for (const fileName of fs.readdirSync(guidesDir)) {
      if (fileName.endsWith('.ts')) {
        guideFilesContent.push(fs.readFileSync(path.join(guidesDir, fileName), 'utf8'));
      }
    }
  }
  const guidesContent = guideFilesContent.join('\n');

  const guideSlugs = [];
  for (const match of guidesContent.matchAll(/slug:\s*['"]([^'"]+)['"]/g)) {
    if (!guideSlugs.includes(match[1])) {
      guideSlugs.push(match[1]);
    }
  }

  const techCompaniesDir = path.resolve('src/data/tech-companies');
  const techSlugs = [];
  if (fs.existsSync(techCompaniesDir)) {
    for (const fileName of fs.readdirSync(techCompaniesDir)) {
      if (
        fileName.endsWith('.ts') &&
        fileName !== 'categories.ts' &&
        fileName !== 'summary.ts'
      ) {
        const text = fs.readFileSync(path.join(techCompaniesDir, fileName), 'utf8');
        for (const match of text.matchAll(/^\s*slug:\s*['"]([^'"]+)['"]/gm)) {
          if (!techSlugs.includes(match[1])) {
            techSlugs.push(match[1]);
          }
        }
      }
    }
  }

  console.log(
    `Found ${resources.length} resources, ${categories.length} categories, ${DOMAIN_OPTIONS.length} domains, ${guideSlugs.length} guides, ${techSlugs.length} tech companies.`
  );

  const routes = [
    { path: '/', priority: '1.0', changefreq: 'daily', lastmod: catalogLastmod },
    { path: '/tai-nguyen', priority: '0.9', changefreq: 'daily', lastmod: catalogLastmod },
    { path: '/san-cong-ty', priority: '0.9', changefreq: 'weekly', lastmod: TODAY },
    { path: '/thi-truong-ai', priority: '0.9', changefreq: 'daily', lastmod: TODAY },
    { path: '/thi-truong-ai/so-sanh', priority: '0.85', changefreq: 'daily', lastmod: TODAY },
    { path: '/huong-dan', priority: '0.8', changefreq: 'weekly', lastmod: TODAY },
    { path: '/tieu-chi', priority: '0.8', changefreq: 'monthly', lastmod: TODAY },
    { path: '/founder', priority: '0.8', changefreq: 'monthly', lastmod: TODAY },
  ];

  for (const c of categories) {
    routes.push({
      path: `/danh-muc/${c.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
      lastmod: maxDate(resources.filter((r) => r.category === c.name)),
    });
  }

  const domainsOf = new Map(resources.map((r) => [r.id, classifyResourceDomains(r).domains]));
  for (const d of DOMAIN_OPTIONS) {
    routes.push({
      path: `/linh-vuc/${d.slug}`,
      priority: '0.85',
      changefreq: 'weekly',
      lastmod: maxDate(resources.filter((r) => domainsOf.get(r.id).includes(d.key))),
    });
  }

  for (const slug of guideSlugs) {
    routes.push({
      path: `/huong-dan/${slug}`,
      priority: '0.7',
      changefreq: 'weekly',
      lastmod: TODAY,
    });
  }

  for (const r of resources) {
    routes.push({
      path: `/san-pham/${r.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
      lastmod: r.observed_at || TODAY,
    });
  }

  for (const slug of techSlugs) {
    routes.push({
      path: `/san-cong-ty/${slug}`,
      priority: '0.8',
      changefreq: 'monthly',
      lastmod: TODAY,
    });
  }

  const urlBlocks = [];
  for (const route of routes) {
    const alternates = renderHreflangLinks(route.path);
    for (const lang of ['vi', 'en', 'zh']) {
      urlBlocks.push(`  <url>
    <loc>${localizedUrl(route.path, lang)}</loc>
${alternates}
    <lastmod>${route.lastmod || TODAY}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`);
    }
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlBlocks.join('\n')}
</urlset>
`;

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`Created public/sitemap.xml with ${urlBlocks.length} trilingual URLs (${routes.length} canonical routes × 3 languages).`);
}

main().catch((err) => {
  console.error('Error generating sitemap:', err);
  process.exit(1);
});
