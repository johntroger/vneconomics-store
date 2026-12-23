// Prerender HTML tĩnh cho Sàn Công Ty Công Nghệ Việt Nam (/san-cong-ty, /san-cong-ty/:slug) ở 3 ngôn ngữ VI / EN / ZH.
// Chạy sau `vite build` và `prerender-catalog.mjs` (KHÔNG xóa dist/_pre/).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import {
  esc,
  clip,
  langHref,
  langCanonical,
  localeCode,
  breadcrumb,
  render,
  write,
  readTemplate,
} from './lib/prerender-html.mjs';

function navBar(lang) {
  const h = langHref('/', lang);
  const c = langHref('/tai-nguyen', lang);
  const tc = langHref('/san-cong-ty', lang);
  const g = langHref('/huong-dan', lang);
  if (lang === 'en') {
    return `<nav aria-label="Navigation"><a href="${h}">Home</a> · <a href="${c}">Tool Mall</a> · <a href="${tc}">Vietnam Tech Hub</a> · <a href="${g}">Guides</a></nav>`;
  }
  if (lang === 'zh') {
    return `<nav aria-label="页面导航"><a href="${h}">首页</a> · <a href="${c}">工具商城</a> · <a href="${tc}">科技企业目录</a> · <a href="${g}">实战指南</a></nav>`;
  }
  return `<nav aria-label="Điều hướng"><a href="${h}">Trang chủ</a> · <a href="${c}">Sàn công cụ</a> · <a href="${tc}">Sàn công ty công nghệ</a> · <a href="${g}">Hướng dẫn</a></nav>`;
}

async function loadTechCompaniesData(root = process.cwd()) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-tech-'));
  const entry = path.join(tmpDir, 'entry.ts');
  const out = path.join(tmpDir, 'tech.mjs');
  const src = (p) => JSON.stringify(path.resolve(root, p));
  fs.writeFileSync(
    entry,
    `export { techCompanies, techCompanyCategories, getTechCompanyDisplayName } from ${src('src/data/techCompanies.ts')};`
  );
  try {
    await build({
      entryPoints: [entry],
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile: out,
      logLevel: 'error',
    });
    return await import(pathToFileURL(out).href);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function formatCity(city, lang) {
  if (lang === 'en') {
    if (city === 'TP.HCM') return 'Ho Chi Minh City';
    if (city === 'Hà Nội') return 'Hanoi';
    if (city === 'Đà Nẵng') return 'Da Nang';
    return 'Nationwide';
  }
  if (lang === 'zh') {
    if (city === 'TP.HCM') return '胡志明市';
    if (city === 'Hà Nội') return '河内';
    if (city === 'Đà Nẵng') return '岘港';
    return '越南全国';
  }
  return city;
}

async function main() {
  const template = readTemplate();
  const { techCompanies, techCompanyCategories, getTechCompanyDisplayName } =
    await loadTechCompaniesData();

  let count = 0;

  for (const lang of ['vi', 'en', 'zh']) {
    const prefix = lang === 'vi' ? '' : `${lang}/`;
    const nav = navBar(lang);
    const locCod = localeCode(lang);
    const homeLabel = lang === 'en' ? 'Home' : lang === 'zh' ? '首页' : 'Trang chủ';
    const hubLabel =
      lang === 'en'
        ? 'Vietnam Tech Hub'
        : lang === 'zh'
          ? '越南科技企业目录'
          : 'Sàn Công Ty Công Nghệ';

    // 1. /san-cong-ty
    const hubTitle =
      lang === 'en'
        ? `Vietnam Tech Hub (${techCompanies.length} Software, AI, Fintech & R&D Companies)`
        : lang === 'zh'
          ? `越南科技企业目录 (${techCompanies.length} 家软件、AI、金融科技与研发中心)`
          : `Sàn Công Ty Công Nghệ Việt Nam (${techCompanies.length} Công Ty Phần Mềm & Giải Pháp IT)`;

    const hubDesc =
      lang === 'en'
        ? `Curated directory of ${techCompanies.length} leading Vietnamese software outsourcing, enterprise SaaS, Cloud, AI, Fintech, cybersecurity, and global R&D companies.`
        : lang === 'zh'
          ? `精选 ${techCompanies.length} 家越南领先软件外包、企业 SaaS、云计算、AI、金融科技、网络安全及跨国研发中心资料与官网直链。`
          : `Tổng hợp ${techCompanies.length} công ty công nghệ, phần mềm, Cloud, AI, Fintech, an ninh mạng và trung tâm R&D nổi tiếng tại Việt Nam kèm giới thiệu và website chính thức.`;

    const hubItemsHtml = techCompanies
      .map((c) => {
        const name = getTechCompanyDisplayName(c, lang);
        const cat = lang === 'zh' ? c.categoryZh : lang === 'en' ? c.categoryEn : c.category;
        const tagline = lang === 'zh' ? c.taglineZh : lang === 'en' ? c.taglineEn : c.tagline;
        return `<li><a href="${langHref(`/san-cong-ty/${c.slug}`, lang)}">${esc(name)}</a> (${esc(cat)}) — ${esc(tagline)}</li>`;
      })
      .join('');

    const hubCatsHtml = techCompanyCategories
      .map((cat) => {
        const name = lang === 'zh' ? cat.nameZh : lang === 'en' ? cat.nameEn : cat.name;
        return `<li><a href="${langHref('/san-cong-ty', lang)}?cat=${cat.slug}">${esc(name)}</a></li>`;
      })
      .join('');

    write(
      `${prefix}san-cong-ty`,
      render(template, {
        lang,
        baseRoute: '/san-cong-ty',
        title: hubTitle,
        description: clip(hubDesc),
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: hubTitle,
            description: hubDesc,
            inLanguage: locCod,
            url: langCanonical('/san-cong-ty', lang),
            numberOfItems: techCompanies.length,
          },
          breadcrumb([
            [homeLabel, langCanonical('/', lang)],
            [hubLabel, langCanonical('/san-cong-ty', lang)],
          ]),
        ],
        body: `${nav}<main><h1>${esc(hubTitle)}</h1><p>${esc(hubDesc)}</p><ul>${hubCatsHtml}</ul><ul>${hubItemsHtml}</ul></main>`,
      })
    );
    count++;

    // 2. /san-cong-ty/:slug
    for (const c of techCompanies) {
      const name = getTechCompanyDisplayName(c, lang);
      const cat = lang === 'zh' ? c.categoryZh : lang === 'en' ? c.categoryEn : c.category;
      const tagline = lang === 'zh' ? c.taglineZh : lang === 'en' ? c.taglineEn : c.tagline;
      const excerpt = lang === 'zh' ? c.excerptZh : lang === 'en' ? c.excerptEn : c.excerpt;
      const descText =
        lang === 'zh' ? c.descriptionZh : lang === 'en' ? c.descriptionEn : c.description;
      const solutions =
        lang === 'zh' ? c.solutionsZh : lang === 'en' ? c.solutionsEn : c.solutions;
      const strengths =
        lang === 'zh' ? c.strengthsZh : lang === 'en' ? c.strengthsEn : c.strengths;
      const career =
        lang === 'zh'
          ? c.careerOpportunityZh
          : lang === 'en'
            ? c.careerOpportunityEn
            : c.careerOpportunity;
      const hq =
        lang === 'zh' ? c.headquartersZh : lang === 'en' ? c.headquartersEn : c.headquarters;
      const citiesStr = c.cities.map((ct) => formatCity(ct, lang)).join(', ');

      const baseRoute = `/san-cong-ty/${c.slug}`;
      const url = langCanonical(baseRoute, lang);

      const pageTitle =
        lang === 'en'
          ? `${name} — ${cat} in Vietnam`
          : lang === 'zh'
            ? `${name} — 越南${cat}企业档案与官网`
            : `${name} — Giới Thiệu, Giải Pháp Công Nghệ & Website Chính Thức`;

      const metaDesc = clip(
        lang === 'en'
          ? `${name}: ${excerpt} Explore core solutions, tech domains, career pathways, and official website.`
          : lang === 'zh'
            ? `${name}：${excerpt} 查看核心产品与技术栈、竞争优势、校招机会与官方网站。`
            : `${name}: ${excerpt} Xem chi tiết giải pháp công nghệ, mảng chuyên sâu và website chính thức.`
      );

      const body = `${nav}<main><p><a href="${langHref('/', lang)}">${esc(homeLabel)}</a> › <a href="${langHref('/san-cong-ty', lang)}">${esc(hubLabel)}</a> › ${esc(name)}</p><h1>${esc(name)}</h1><p>${esc(tagline)}</p><p>${esc(descText)}</p><p>${esc(hq)} · ${esc(citiesStr)}</p><ul>${solutions.map((s) => `<li>${esc(s)}</li>`).join('')}</ul><ul>${strengths.map((s) => `<li>${esc(s)}</li>`).join('')}</ul><p>${esc(career)}</p><p><a href="${esc(c.officialUrl)}" rel="noopener noreferrer">${esc(c.officialUrl)}</a></p></main>`;

      write(
        `${prefix}san-cong-ty/${c.slug}`,
        render(template, {
          lang,
          baseRoute,
          title: pageTitle,
          description: metaDesc,
          modified: c.verifiedAt,
          schemas: [
            {
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name,
              description: descText,
              url: c.officialUrl,
              mainEntityOfPage: url,
              foundingDate: c.foundedYear ? String(c.foundedYear) : undefined,
              areaServed: 'VN',
              address: {
                '@type': 'PostalAddress',
                addressLocality: hq,
                addressCountry: 'VN',
              },
              knowsAbout: solutions,
            },
            breadcrumb([
              [homeLabel, langCanonical('/', lang)],
              [hubLabel, langCanonical('/san-cong-ty', lang)],
              [cat, `${langCanonical('/san-cong-ty', lang)}?cat=${c.categorySlug}`],
              [name, url],
            ]),
          ],
          body,
        })
      );
      count++;
    }
  }

  console.log(`Prerender Tech Hub: đã tạo ${count} trang HTML tĩnh (VI/EN/ZH) trong dist/_pre/`);
}

main().catch((err) => {
  console.error('Lỗi prerender tech companies:', err);
  process.exit(1);
});
