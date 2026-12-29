// Prerender HTML tĩnh cho Sàn Công Ty Công Nghệ Việt Nam (/san-cong-ty, /san-cong-ty/:slug) ở 3 ngôn ngữ VI / EN / ZH.
// Chạy sau `vite build` và `prerender-catalog.mjs` (KHÔNG xóa dist/_pre/).
// Đồng bộ 100% với Đồ thị Liên kết Nội bộ Lai 2 Tầng (inline links + công ty cùng mảng + công cụ & hướng dẫn).
import fs from 'node:fs';
import path from 'node:path';
import { loadInternalLinkRuntime } from './lib/internal-link-build.mjs';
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
  const ai = langHref('/thi-truong-ai', lang);
  const g = langHref('/huong-dan', lang);
  if (lang === 'en') {
    return `<nav aria-label="Navigation"><a href="${h}">Home</a> · <a href="${c}">Tool Mall</a> · <a href="${tc}">Vietnam Tech Hub</a> · <a href="${ai}">AI Model Market</a> · <a href="${g}">Guides</a></nav>`;
  }
  if (lang === 'zh') {
    return `<nav aria-label="页面导航"><a href="${h}">首页</a> · <a href="${c}">工具商城</a> · <a href="${tc}">科技企业目录</a> · <a href="${ai}">AI 模型市场</a> · <a href="${g}">实战指南</a></nav>`;
  }
  return `<nav aria-label="Điều hướng"><a href="${h}">Trang chủ</a> · <a href="${c}">Sàn công cụ</a> · <a href="${tc}">Sàn công ty công nghệ</a> · <a href="${ai}">Thị trường Model AI</a> · <a href="${g}">Hướng dẫn</a></nav>`;
}

function readOptionalJson(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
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

/** Gắn liên kết ngữ cảnh HTML tĩnh khớp y hệt component <InlineLinkedText /> của React. */
function renderPlainWithInlineLinks(text, links, lang, usedHrefs, maxInBlock = 3) {
  if (!text || !links || links.length === 0) return esc(text || '');
  let remaining = text;
  let blockCount = 0;
  let html = '';

  while (remaining.length > 0 && blockCount < maxInBlock) {
    let earliestIdx = -1;
    let bestMatch = null;

    for (const item of links) {
      if (usedHrefs.has(item.href)) continue;
      const idx = remaining.indexOf(item.term);
      if (idx === -1) continue;
      if (
        earliestIdx === -1 ||
        idx < earliestIdx ||
        (idx === earliestIdx && bestMatch && item.term.length > bestMatch.term.length)
      ) {
        earliestIdx = idx;
        bestMatch = item;
      }
    }

    if (earliestIdx === -1 || !bestMatch) break;

    if (earliestIdx > 0) html += esc(remaining.slice(0, earliestIdx));
    const matched = remaining.slice(earliestIdx, earliestIdx + bestMatch.term.length);
    html += `<a href="${langHref(bestMatch.href, lang)}">${esc(matched)}</a>`;
    usedHrefs.add(bestMatch.href);
    blockCount += 1;
    remaining = remaining.slice(earliestIdx + bestMatch.term.length);
  }

  if (remaining.length > 0) html += esc(remaining);
  return html;
}

async function main() {
  const template = readTemplate();
  const rt = await loadInternalLinkRuntime();
  const { techCompanies, techCompanyCategories, getTechCompanyDisplayName } = rt;

  const enMeta = readOptionalJson(path.resolve('src/data/resources.en.json'));
  const zhMeta = readOptionalJson(path.resolve('src/data/resources.zh.json'));
  const enGuideTr = readOptionalJson(path.resolve('src/data/guides.en.json'));
  const zhGuideTr = readOptionalJson(path.resolve('src/data/guides.zh.json'));
  const classifiedResources = rt.rawResources.map((r) => ({
    ...r,
    ...rt.classifyResourceDomains(r),
  }));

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

    const langMeta = lang === 'vi' ? {} : lang === 'en' ? enMeta : zhMeta;
    const langGuideTr = lang === 'vi' ? {} : lang === 'en' ? enGuideTr : zhGuideTr;
    const pageData = rt.buildPageData(
      classifiedResources,
      lang,
      langMeta,
      langGuideTr,
      enMeta
    );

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

      const cp = pageData.companyPages[c.slug];
      const usedHrefs = new Set([baseRoute]);
      const descHtml = renderPlainWithInlineLinks(
        descText,
        cp?.inlineLinks,
        lang,
        usedHrefs,
        3
      );
      const careerHtml = renderPlainWithInlineLinks(
        career,
        cp?.inlineLinks,
        lang,
        usedHrefs,
        2
      );

      const relCompaniesHtml = cp?.related?.length
        ? `<section><h2>${
            lang === 'en'
              ? `More ${cat} Companies`
              : lang === 'zh'
                ? `同领域 ${cat} 推荐企业`
                : `Các công ty cùng lĩnh vực ${cat}`
          }</h2><ul>${cp.related
            .map(
              (rc) =>
                `<li><a href="${langHref(`/san-cong-ty/${rc.slug}`, lang)}">${esc(rc.name)}</a> — ${esc(rc.tagline)}</li>`
            )
            .join('')}</ul></section>`
        : '';

      const relToolsHtml = cp?.relatedTools?.length
        ? `<ul>${cp.relatedTools
            .map(
              (t) =>
                `<li><a href="${langHref(`/san-pham/${t.slug}`, lang)}">${esc(t.title)}</a></li>`
            )
            .join('')}</ul>`
        : '';
      const relGuidesHtml = cp?.relatedGuides?.length
        ? `<ul>${cp.relatedGuides
            .map(
              (g) =>
                `<li><a href="${langHref(`/huong-dan/${g.slug}`, lang)}">${esc(g.title)}</a></li>`
            )
            .join('')}</ul>`
        : '';
      const domainHubHtml = cp?.domainHub
        ? `<p><a href="${langHref(cp.domainHub.href, lang)}">${esc(cp.domainHub.name)}</a>${
            cp.aiMarketLink
              ? ` · <a href="${langHref('/thi-truong-ai', lang)}">${
                  lang === 'en' ? 'AI Model Market' : lang === 'zh' ? 'AI 模型市场' : 'Thị trường Model AI'
                }</a>`
              : ''
          }</p>`
        : '';
      const ecosystemHtml =
        domainHubHtml || relToolsHtml || relGuidesHtml
          ? `<section><h2>${
              lang === 'en'
                ? 'Related Open-Source Tools & Practice Guides'
                : lang === 'zh'
                  ? '同技术领域开源工具与实战指南'
                  : 'Công cụ mã nguồn mở & Cẩm nang thực hành cùng lĩnh vực'
            }</h2>${domainHubHtml}${relToolsHtml}${relGuidesHtml}</section>`
          : '';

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

      const body = `${nav}<main><p><a href="${langHref('/', lang)}">${esc(homeLabel)}</a> › <a href="${langHref('/san-cong-ty', lang)}">${esc(hubLabel)}</a> › ${esc(name)}</p><h1>${esc(name)}</h1><p>${esc(tagline)}</p><p>${descHtml}</p><p>${esc(hq)} · ${esc(citiesStr)}</p><ul>${solutions.map((s) => `<li>${esc(s)}</li>`).join('')}</ul><ul>${strengths.map((s) => `<li>${esc(s)}</li>`).join('')}</ul><p>${careerHtml}</p><p><a href="${esc(c.officialUrl)}" rel="noopener noreferrer">${esc(c.officialUrl)}</a></p>${ecosystemHtml}${relCompaniesHtml}</main>`;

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
