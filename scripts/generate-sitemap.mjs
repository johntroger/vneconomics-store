import fs from 'node:fs';
import path from 'node:path';
import { loadCatalogData } from './lib/catalog-data.mjs';

const BASE_URL = 'https://store.vneconomics.com';
const TODAY = new Date().toISOString().split('T')[0];

async function main() {
  console.log('Generating sitemap.xml and robots.txt...');

  // 1. Create robots.txt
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

  // 2. Read resources, categories, guides to build sitemap
  // We can extract slugs directly or parse the TypeScript data files
  // Dữ liệu sàn /tai-nguyen: nạp trực tiếp module TS để lấy slug và ngày đối chiếu thật
  const { resources, categories, DOMAIN_OPTIONS, classifyResourceDomains } = await loadCatalogData();
  const maxDate = (items) => items.reduce((m, r) => (r.observed_at > m ? r.observed_at : m), '') || TODAY;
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
  const guideMatches = guidesContent.matchAll(/slug:\s*['"]([^'"]+)['"]/g);
  for (const match of guideMatches) {
    if (!guideSlugs.includes(match[1])) {
      guideSlugs.push(match[1]);
    }
  }

  console.log(`Found ${resources.length} resources, ${categories.length} categories, ${DOMAIN_OPTIONS.length} domains, ${guideSlugs.length} guides.`);

  const urls = [
    // Core pages
    { loc: `${BASE_URL}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${BASE_URL}/tai-nguyen`, priority: '0.9', changefreq: 'daily', lastmod: catalogLastmod },
    { loc: `${BASE_URL}/huong-dan`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${BASE_URL}/tieu-chi`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${BASE_URL}/founder`, priority: '0.8', changefreq: 'monthly' },
  ];

  // Category pages
  for (const c of categories) {
    urls.push({
      loc: `${BASE_URL}/danh-muc/${c.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
      lastmod: maxDate(resources.filter((r) => r.category === c.name)),
    });
  }

  // Domain pages
  const domainsOf = new Map(resources.map((r) => [r.id, classifyResourceDomains(r).domains]));
  for (const d of DOMAIN_OPTIONS) {
    urls.push({
      loc: `${BASE_URL}/linh-vuc/${d.slug}`,
      priority: '0.85',
      changefreq: 'weekly',
      lastmod: maxDate(resources.filter((r) => domainsOf.get(r.id).includes(d.key))),
    });
  }

  // Guide detail pages
  for (const slug of guideSlugs) {
    urls.push({
      loc: `${BASE_URL}/huong-dan/${slug}`,
      priority: '0.7',
      changefreq: 'weekly'
    });
  }

  // Resource detail pages (URL chuẩn /san-pham/:slug, lastmod = ngày đối chiếu)
  for (const r of resources) {
    urls.push({
      loc: `${BASE_URL}/san-pham/${r.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
      lastmod: r.observed_at || TODAY,
    });
  }

  // Build XML
  const xmlEntries = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod || TODAY}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlEntries}
</urlset>
`;

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`Created public/sitemap.xml with ${urls.length} URLs.`);
}

main().catch((err) => {
  console.error('Error generating sitemap:', err);
  process.exit(1);
});
