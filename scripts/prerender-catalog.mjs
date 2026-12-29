// Prerender HTML tĩnh cho website đa ngôn ngữ VI / EN / ZH sau khi `vite build`.
// Đầu ra:
//   - VI: dist/_pre/<path>.html
//   - EN: dist/_pre/en/<path>.html
//   - ZH: dist/_pre/zh/<path>.html
import fs from 'node:fs';
import path from 'node:path';
import { loadCatalogData } from './lib/catalog-data.mjs';
import { loadInternalLinkRuntime } from './lib/internal-link-build.mjs';
import {
  SITE,
  OUT,
  OG_IMAGE,
  esc,
  clip,
  langHref,
  langCanonical,
  brandName,
  localeCode,
  breadcrumb,
  render,
  write,
  readTemplate,
} from './lib/prerender-html.mjs';

const shortName = (title) => title.split(/[:：]/)[0].trim();

const formatDate = (iso, lang) => {
  const [y, m, d] = String(iso || '').split('-');
  if (!y || !m || !d) return iso || '';
  if (lang === 'zh') return `${y}年${Number(m)}月${Number(d)}日`;
  if (lang === 'en') return `${y}-${m}-${d}`;
  return `${d}/${m}/${y}`;
};

const formatStars = (n) => (!n ? '' : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));
const ownerOf = (url) => (String(url).match(/github\.com\/([^/]+)/i) || [])[1] || '';

function readOptionalJson(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function currencyCode(lang) {
  if (lang === 'zh') return 'CNY';
  if (lang === 'en') return 'USD';
  return 'VND';
}

function navBar(lang) {
  const h = langHref('/', lang);
  const c = langHref('/tai-nguyen', lang);
  const tc = langHref('/san-cong-ty', lang);
  const ai = langHref('/thi-truong-ai', lang);
  const g = langHref('/huong-dan', lang);
  const cr = langHref('/tieu-chi', lang);
  if (lang === 'en') {
    return `<nav aria-label="Navigation"><a href="${h}">Home</a> · <a href="${c}">Digital Tool Mall</a> · <a href="${tc}">Vietnam Tech Hub</a> · <a href="${ai}">AI Model Market</a> · <a href="${g}">Guides</a> · <a href="${cr}">Editorial Criteria</a></nav>`;
  }
  if (lang === 'zh') {
    return `<nav aria-label="页面导航"><a href="${h}">首页</a> · <a href="${c}">数字工具商城</a> · <a href="${tc}">越南科技企业</a> · <a href="${ai}">AI 模型市场</a> · <a href="${g}">实战指南</a> · <a href="${cr}">编辑标准</a></nav>`;
  }
  return `<nav aria-label="Điều hướng"><a href="${h}">Trang chủ</a> · <a href="${c}">Sàn công cụ số</a> · <a href="${tc}">Sàn công ty CNTT</a> · <a href="${ai}">Thị trường Model AI</a> · <a href="${g}">Hướng dẫn</a> · <a href="${cr}">Tiêu chí biên tập</a></nav>`;
}

async function main() {
  const template = readTemplate();
  const {
    resources,
    categories,
    DOMAIN_OPTIONS,
    classifyResourceDomains,
    shortLicense,
    CATEGORY_TRANSLATIONS,
    DOMAIN_TRANSLATIONS,
    NEED_TRANSLATIONS,
  } = await loadCatalogData();

  const enMeta = readOptionalJson(path.resolve('src/data/resources.en.json'));
  const zhMeta = readOptionalJson(path.resolve('src/data/resources.zh.json'));
  const enContent = readOptionalJson(path.resolve('src/data/resources-content.en.json'));
  const zhContent = readOptionalJson(path.resolve('src/data/resources-content.zh.json'));
  const enGuideTr = readOptionalJson(path.resolve('src/data/guides.en.json'));
  const zhGuideTr = readOptionalJson(path.resolve('src/data/guides.zh.json'));
  const rt = await loadInternalLinkRuntime();

  const needByVi = new Map(
    Object.values(NEED_TRANSLATIONS).map((x) => [x.name.vi.toLowerCase(), x.name])
  );

  function locNeed(needStr, lang) {
    if (lang === 'vi') return needStr;
    return needByVi.get((needStr || '').toLowerCase())?.[lang] || needStr;
  }

  function locCat(catObj, lang) {
    const tr = CATEGORY_TRANSLATIONS[catObj.slug];
    if (!tr) return catObj;
    return { ...catObj, name: tr.name[lang], description: tr.description[lang] };
  }

  function locCatName(viName, lang) {
    if (lang === 'vi') return viName;
    const found = categories.find((c) => c.name.toLowerCase() === (viName || '').toLowerCase());
    if (found && CATEGORY_TRANSLATIONS[found.slug]) {
      return CATEGORY_TRANSLATIONS[found.slug].name[lang];
    }
    return viName;
  }

  function locDom(domObj, lang) {
    const tr = DOMAIN_TRANSLATIONS[domObj.key];
    if (!tr) return domObj;
    return { ...domObj, name: tr.name[lang], shortLabel: tr.shortLabel[lang], description: tr.description[lang] };
  }

  function locRes(r, lang) {
    if (lang === 'vi') return r;
    const map = lang === 'en' ? enMeta : zhMeta;
    const contentMap = lang === 'en' ? enContent : zhContent;
    const tr = map[r.slug] || {};
    const htmlBody = typeof contentMap[r.slug] === 'string' ? contentMap[r.slug] : '';
    return {
      ...r,
      title: tr.title || r.title,
      excerpt: tr.excerpt || r.excerpt,
      requirements: tr.requirements || r.requirements,
      license: tr.license || r.license,
      content: htmlBody,
    };
  }

  fs.rmSync(OUT, { recursive: true, force: true });
  const catSlug = new Map(categories.map((c) => [c.name.toLowerCase(), c.slug]));
  const latest = resources.reduce((m, r) => (r.observed_at > m ? r.observed_at : m), '');
  const classifiedMap = new Map(resources.map((r) => [r.id, classifyResourceDomains(r)]));
  const domainsOf = new Map(resources.map((r) => [r.id, classifiedMap.get(r.id).domains]));
  const classifiedResources = resources.map((r) => ({ ...r, ...classifiedMap.get(r.id) }));

  let count = 0;

  for (const lang of ['vi', 'en', 'zh']) {
    const prefix = lang === 'vi' ? '' : `${lang}/`;
    const nav = navBar(lang);
    const brand = brandName(lang);
    const locCod = localeCode(lang);
    const curr = currencyCode(lang);
    const total = resources.length.toLocaleString(locCod);
    const parentUrl =
      lang === 'en'
        ? 'https://vneconomics.com/en/'
        : lang === 'zh'
        ? 'https://vneconomics.com/zh/'
        : 'https://vneconomics.com/';

    const localizedList = resources.map((r) => locRes(r, lang));
    const byStars = [...localizedList].sort((a, b) => (b.stars || 0) - (a.stars || 0));
    const langMeta = lang === 'vi' ? {} : lang === 'en' ? enMeta : zhMeta;
    const langGuideTr = lang === 'vi' ? {} : lang === 'en' ? enGuideTr : zhGuideTr;
    const lexicon = rt.buildEntityLexicon({
      lang,
      resources: classifiedResources,
      meta: langMeta,
      categories,
      companies: rt.techCompanies,
      guides: rt.guides,
      guideTr: langGuideTr,
    });
    const pageData = rt.buildPageData(classifiedResources, lang, langMeta, langGuideTr, enMeta);

    const toolLink = (r) => {
      const starsSuffix = r.stars
        ? lang === 'en'
          ? ` <small>(${formatStars(r.stars)} GitHub stars)</small>`
          : lang === 'zh'
          ? ` <small>(${formatStars(r.stars)} GitHub 星标)</small>`
          : ` <small>(${formatStars(r.stars)} sao GitHub)</small>`
        : '';
      return `<li><a href="${langHref(`/san-pham/${r.slug}`, lang)}">${esc(r.title)}</a>${starsSuffix}</li>`;
    };

    const homeLabel = lang === 'en' ? 'Home' : lang === 'zh' ? '首页' : 'Trang chủ';
    const mallLabel = lang === 'en' ? 'Digital Tool Mall' : lang === 'zh' ? '数字工具商城' : 'Sàn công cụ số';
    const shortMallLabel = lang === 'en' ? 'Tool Mall' : lang === 'zh' ? '工具商城' : 'Sàn công cụ';

    // 0. Home
    {
      const groups = categories
        .map((c) => ({
          c: locCat(c, lang),
          items: byStars.filter((r) => r.category === c.name),
        }))
        .filter((g) => g.items.length);
      const domains = DOMAIN_OPTIONS.map((d) => ({
        d: locDom(d, lang),
        count: resources.filter((r) => domainsOf.get(r.id).includes(d.key)).length,
      })).filter((x) => x.count);

      const title =
        lang === 'en'
          ? `VibeLab Viet — Curated Library of ${total} Open-Source & AI Digital Tools`
          : lang === 'zh'
          ? `VibeLab Viet — ${total} 款精选开源、AI 与数字工具图书馆`
          : `VibeLab Việt — Thư viện ${total} công cụ số, AI và mã nguồn mở có biên tập`;

      const description =
        lang === 'en'
          ? `Explore ${total} curated AI tools, open-source software, and digital utilities for office, marketing, data, and research. Transparent licenses, setup requirements, and direct repo links.`
          : lang === 'zh'
          ? `检索 ${total} 款适用于办公、营销、数据分析与学术研究的 AI 工具与开源软件。清晰标注开源协议、安装条件与原作者仓库直链。`
          : `Tra cứu ${total} công cụ AI, phần mềm mã nguồn mở và công cụ số cho văn phòng, marketing, dữ liệu, nghiên cứu. Tóm tắt tiếng Việt, ghi rõ giấy phép, điều kiện cài đặt và dẫn về kho gốc.`;

      const body =
        lang === 'en'
          ? `${nav}<main><h1>Find the right tool. Understand before you install.</h1>
<p>${total} AI tools and open-source software packages, each with a concise English summary of capabilities, licenses, prerequisites, and direct author repo links.</p>
<form action="/en/tai-nguyen" method="get" role="search"><label>Search tools <input type="search" name="q" /></label> <button type="submit">Search</button></form>
<section><h2>Browse by Need</h2><ul>${groups
              .map(
                (g) =>
                  `<li><a href="/en/danh-muc/${g.c.slug}">${esc(g.c.name)}</a> (${g.items.length} tools): ${esc(g.c.description)} Featured: ${g.items.slice(0, 3).map((r) => `<a href="/en/san-pham/${r.slug}">${esc(shortName(r.title))}</a>`).join(', ')}.</li>`
              )
              .join('')}</ul></section>
<section><h2>Tools by Industry Domain</h2><ul>${domains.map(({ d, count: cnt }) => `<li><a href="/en/linh-vuc/${d.slug}">${esc(d.name)}</a> (${cnt} tools)</li>`).join('')}</ul></section>
<section><h2>Most Starred on GitHub</h2><ul>${byStars.slice(0, 24).map(toolLink).join('')}</ul></section>
<section><h2>How VibeLab Curates Every Tool</h2><ol><li>Sourced from originals: direct links to official author repositories.</li><li>Concise editorial briefs: capabilities, target users, setup, and limits.</li><li>Explicit prerequisites: license, OS/platform, hardware, and cost.</li><li>Tracked repository health: GitHub stars and commit dates synced periodically.</li></ol><p><a href="/en/tieu-chi">Read editorial criteria</a> · <a href="/en/huong-dan">Practice Guides</a></p></section>
</main>`
          : lang === 'zh'
          ? `${nav}<main><h1>选对数字工具，安装前先看清。</h1>
<p>收录 ${total} 款 AI 工具与开源软件，每款均提供简洁的中文功能摘要、开源协议、安装条件与原作者代码库直链。</p>
<form action="/zh/tai-nguyen" method="get" role="search"><label>搜索工具 <input type="search" name="q" /></label> <button type="submit">搜索</button></form>
<section><h2>按任务需求分类</h2><ul>${groups
              .map(
                (g) =>
                  `<li><a href="/zh/danh-muc/${g.c.slug}">${esc(g.c.name)}</a> (${g.items.length} 款工具): ${esc(g.c.description)} 代表工具: ${g.items.slice(0, 3).map((r) => `<a href="/zh/san-pham/${r.slug}">${esc(shortName(r.title))}</a>`).join(', ')}。</li>`
              )
              .join('')}</ul></section>
<section><h2>按行业领域浏览</h2><ul>${domains.map(({ d, count: cnt }) => `<li><a href="/zh/linh-vuc/${d.slug}">${esc(d.name)}</a> (${cnt} 款工具)</li>`).join('')}</ul></section>
<section><h2>GitHub 星标最多工具</h2><ul>${byStars.slice(0, 24).map(toolLink).join('')}</ul></section>
<section><h2>VibeLab 如何编审每款工具</h2><ol><li>严选官方源头：仅收录有原作者代码库或官网的工具。</li><li>精炼中文摘要：明确功能、适用人群、安装方法与限制。</li><li>透明标注条件：许可证、运行平台、硬件需求与费用。</li><li>持续追踪动态：定期同步 GitHub 星标与提交记录。</li></ol><p><a href="/zh/tieu-chi">阅读编辑标准</a> · <a href="/zh/huong-dan">实战指南</a></p></section>
</main>`
          : `${nav}<main><h1>Tìm đúng công cụ. Hiểu trước khi dùng.</h1>
<p>${total} công cụ AI và phần mềm mã nguồn mở, mỗi công cụ có tóm tắt tiếng Việt về công dụng, giấy phép, điều kiện cài đặt và link về kho gốc của tác giả.</p>
<form action="/tai-nguyen" method="get" role="search"><label>Tìm công cụ <input type="search" name="q" /></label> <button type="submit">Tìm</button></form>
<section><h2>Chọn theo nhu cầu</h2><ul>${groups
              .map(
                (g) =>
                  `<li><a href="/danh-muc/${g.c.slug}">${esc(g.c.name)}</a> (${g.items.length} công cụ): ${esc(g.c.description)} Tiêu biểu: ${g.items.slice(0, 3).map((r) => `<a href="/san-pham/${r.slug}">${esc(shortName(r.title))}</a>`).join(', ')}.</li>`
              )
              .join('')}</ul></section>
<section><h2>Công cụ theo ngành nghề</h2><ul>${domains.map(({ d, count: cnt }) => `<li><a href="/linh-vuc/${d.slug}">${esc(d.name)}</a> (${cnt} công cụ)</li>`).join('')}</ul></section>
<section><h2>Công cụ nhiều sao GitHub nhất</h2><ul>${byStars.slice(0, 24).map(toolLink).join('')}</ul></section>
<section><h2>VibeLab biên tập mỗi công cụ thế nào</h2><ol><li>Chọn từ nguồn gốc: chỉ đưa vào công cụ có kho mã nguồn hoặc trang chính thức của tác giả.</li><li>Tóm tắt bằng tiếng Việt: công dụng, đối tượng phù hợp, cách cài và giới hạn.</li><li>Ghi rõ điều kiện: giấy phép, nền tảng, phần cứng, chi phí.</li><li>Theo dõi tình trạng: số sao, ngày cập nhật mã lấy từ GitHub.</li></ol><p><a href="/tieu-chi">Đọc tiêu chí biên tập</a> · <a href="/huong-dan">Hướng dẫn thực hành</a></p></section>
</main>`;

      write(
        `${prefix}index`,
        render(template, {
          lang,
          baseRoute: '/',
          title,
          description,
          modified: latest,
          schemas: [
            {
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: brand,
              alternateName: 'VNEconomics Store',
              url: langCanonical('/', lang),
              inLanguage: locCod,
              publisher: { '@type': 'Organization', name: 'VNEconomics', url: parentUrl },
              potentialAction: {
                '@type': 'SearchAction',
                target: `${langCanonical('/tai-nguyen', lang)}?q={search_term_string}`,
                'query-input': 'required name=search_term_string',
              },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'VNEconomics',
              url: parentUrl,
              logo: OG_IMAGE,
            },
          ],
          body,
        })
      );
      count++;
    }

    // 1. /tai-nguyen
    {
      const groups = categories
        .map((c) => ({
          c: locCat(c, lang),
          items: byStars.filter((r) => r.category === c.name),
        }))
        .filter((g) => g.items.length);

      const title =
        lang === 'en'
          ? 'Curated Digital Tool Mall — VibeLab Viet'
          : lang === 'zh'
          ? '精选数字工具商城 — VibeLab Viet'
          : 'Sàn Công Cụ Số Có Biên Tập — VibeLab Việt';

      const description =
        lang === 'en'
          ? `Explore ${total} curated digital tools, AI utilities, and open-source software. Filter by domain, platform, task, license, and hardware needs.`
          : lang === 'zh'
          ? `检索 ${total} 款精选数字工具、AI 应用与开源软件。支持按领域、运行平台、任务标签、开源协议及硬件需求筛选。`
          : `Tra cứu ${total} công cụ số, AI tools và phần mềm mã nguồn mở có biên tập tiếng Việt. Lọc theo lĩnh vực, nền tảng, tác vụ, giấy phép và cấu hình máy.`;

      const heading = mallLabel;
      const intro =
        lang === 'en'
          ? `Explore ${total} digital tools, AI utilities, and open-source software with concise briefs on usage, setup requirements, licenses, and official author repo links.`
          : lang === 'zh'
          ? `浏览 ${total} 款数字工具、AI 应用与开源软件，均提供功能摘要、安装条件、许可证及原作者仓库直链。`
          : `Tra cứu ${total} công cụ số, AI tools và phần mềm mã nguồn mở, mỗi công cụ có bài tóm tắt tiếng Việt về công dụng, điều kiện cài đặt, giấy phép và link về kho gốc của tác giả.`;

      const byDomHeading =
        lang === 'en' ? 'By Industry Domain' : lang === 'zh' ? '按行业领域浏览' : 'Theo lĩnh vực';

      const body = `${nav}<main><h1>${heading}</h1>
<p>${intro}</p>
${groups
  .map(
    (g) =>
      `<section><h2><a href="${langHref(`/danh-muc/${g.c.slug}`, lang)}">${esc(g.c.name)}</a> (${g.items.length})</h2><p>${esc(g.c.description)}</p><ul>${g.items.map(toolLink).join('')}</ul></section>`
  )
  .join('\n')}
<section><h2>${byDomHeading}</h2><ul>${DOMAIN_OPTIONS.map((d) => {
        const ld = locDom(d, lang);
        return `<li><a href="${langHref(`/linh-vuc/${ld.slug}`, lang)}">${esc(ld.name)}</a></li>`;
      }).join('')}</ul></section></main>`;

      write(
        `${prefix}tai-nguyen`,
        render(template, {
          lang,
          baseRoute: '/tai-nguyen',
          title,
          description,
          modified: latest,
          schemas: [
            {
              '@context': 'https://schema.org',
              '@type': 'CollectionPage',
              name: title,
              url: langCanonical('/tai-nguyen', lang),
              inLanguage: locCod,
              dateModified: latest,
              isPartOf: { '@type': 'WebSite', name: brand, url: langCanonical('/', lang) },
              mainEntity: { '@type': 'ItemList', numberOfItems: resources.length },
            },
            breadcrumb([
              [homeLabel, langCanonical('/', lang)],
              [mallLabel, langCanonical('/tai-nguyen', lang)],
            ]),
          ],
          body,
        })
      );
      count++;
    }

    // 2. /san-pham/:slug
    for (const r of localizedList) {
      const name = shortName(r.title);
      const baseRoute = `/san-pham/${r.slug}`;
      const url = langCanonical(baseRoute, lang);
      const cslug = catSlug.get(r.category.toLowerCase());
      const catHref = cslug ? langHref(`/danh-muc/${cslug}`, lang) : langHref('/tai-nguyen', lang);
      const catUrl = `${SITE}${catHref}`;
      const catName = locCatName(r.category, lang);
      const needName = locNeed(r.need, lang);
      const licLabel = shortLicense(r.license, lang);
      const tp = pageData.toolPages[r.slug];
      const related = tp?.related || byStars.filter((x) => x.category === r.category && x.id !== r.id).slice(0, 5);
      const relGuides = tp?.guides || [];
      const relDomains = tp?.domains || [];
      const relCompanies = tp?.relatedCompanies || [];
      const aiMarketLink = Boolean(tp?.aiMarketLink);
      const linkedContentHtml = rt.injectContextualLinksHtml(r.content || '', {
        selfCanonicalPath: baseRoute,
        lang,
        lexicon,
      }).html;

      const domLinksHtml = relDomains.length
        ? `<li>${lang === 'en' ? 'Industry Domains' : lang === 'zh' ? '适用行业领域' : 'Lĩnh vực ứng dụng'}: ${relDomains
            .map((d) => `<a href="${langHref(d.href, lang)}">${esc(d.name)}</a>`)
            .join(', ')}</li>`
        : '';
      const guideLinksHtml = relGuides.length
        ? `<section><h2>${
            lang === 'en'
              ? 'Related Practice Guides'
              : lang === 'zh'
                ? '关联分步实战指南'
                : 'Bài hướng dẫn thực hành liên quan'
          }</h2><ul>${relGuides
            .map((g) => `<li><a href="${langHref(`/huong-dan/${g.slug}`, lang)}">${esc(g.title)}</a></li>`)
            .join('')}</ul></section>`
        : '';
      const companyLinksHtml = relCompanies.length
        ? `<section><h2>${
            lang === 'en'
              ? 'Vietnam Tech Companies in This Domain'
              : lang === 'zh'
                ? '同技术领域越南科技企业'
                : 'Doanh nghiệp công nghệ Việt Nam cùng mảng kỹ thuật'
          }</h2><ul>${relCompanies
            .map(
              (c) =>
                `<li><a href="${langHref(`/san-cong-ty/${c.slug}`, lang)}">${esc(c.name)}</a> — ${esc(c.tagline)}</li>`
            )
            .join('')}</ul></section>`
        : '';
      const aiBridgeHtml = aiMarketLink
        ? `<p><a href="${langHref('/thi-truong-ai', lang)}">${
            lang === 'en'
              ? 'AI Model Market & Leaderboard'
              : lang === 'zh'
                ? 'AI 模型市场与排行榜'
                : 'Thị trường & Bảng xếp hạng Model AI'
          }</a> · <a href="${langHref('/thi-truong-ai/so-sanh', lang)}">${
            lang === 'en' ? 'Compare AI Models' : lang === 'zh' ? 'AI 模型参数对比' : 'So sánh thông số Model AI'
          }</a></p>`
        : '';

      const faq =
        lang === 'en'
          ? [
              [`What is ${name} used for?`, `${r.excerpt} Primary use case: ${needName}.`],
              ['What are the setup requirements?', r.requirements || 'See README in the official repository.'],
              ['What is the license and cost?', r.license || 'See LICENSE file in the official repository.'],
            ]
          : lang === 'zh'
          ? [
              [`${name} 主要用于什么？`, `${r.excerpt} 主要适用场景：${needName}。`],
              ['安装前提条件与运行环境要求是什么？', r.requirements || '请参阅原作者仓库 README 文档。'],
              ['开源许可证与费用情况如何？', r.license || '请参阅原作者仓库中的 LICENSE 文件。'],
            ]
          : [
              [`${name} dùng để làm gì?`, `${r.excerpt} Mục đích chính: ${needName}.`],
              ['Điều kiện và môi trường cài đặt như thế nào?', r.requirements || 'Xem README trong kho mã nguồn của tác giả.'],
              ['Giấy phép và chi phí sử dụng?', r.license || 'Xem tệp LICENSE trong kho mã nguồn của tác giả.'],
            ];

      const body =
        lang === 'en'
          ? `${nav}<main><article>
<p><a href="/en/">Home</a> › <a href="/en/tai-nguyen">Tool Mall</a> › <a href="${catHref}">${esc(catName)}</a></p>
<h1>${esc(r.title)}</h1>
<p>${esc(r.excerpt)}</p>
<ul><li>Use Case: ${esc(needName)}</li>${domLinksHtml}<li>License: ${esc(licLabel)}</li>${r.stars ? `<li>${formatStars(r.stars)} GitHub stars (verified ${formatDate(r.observed_at, lang)})</li>` : ''}<li>Source: <a href="${esc(r.source_url)}" rel="noopener">${esc(r.source_url)}</a></li></ul>
${r.requirements ? `<p><strong>Requirements:</strong> ${esc(r.requirements)}</p>` : ''}
<section>${linkedContentHtml}</section>
${guideLinksHtml}
<section><h2>Frequently Asked Questions</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
${aiBridgeHtml}
${companyLinksHtml}
${related.length ? `<section><h2>Related & Alternative Open-Source Tools</h2><ul>${related.map(toolLink).join('')}</ul></section>` : ''}
</article></main>`
          : lang === 'zh'
          ? `${nav}<main><article>
<p><a href="/zh/">首页</a> › <a href="/zh/tai-nguyen">工具商城</a> › <a href="${catHref}">${esc(catName)}</a></p>
<h1>${esc(r.title)}</h1>
<p>${esc(r.excerpt)}</p>
<ul><li>适用场景: ${esc(needName)}</li>${domLinksHtml}<li>许可证: ${esc(licLabel)}</li>${r.stars ? `<li>${formatStars(r.stars)} GitHub 星标（核验于 ${formatDate(r.observed_at, lang)}）</li>` : ''}<li>官方源码: <a href="${esc(r.source_url)}" rel="noopener">${esc(r.source_url)}</a></li></ul>
${r.requirements ? `<p><strong>运行与安装条件:</strong> ${esc(r.requirements)}</p>` : ''}
<section>${linkedContentHtml}</section>
${guideLinksHtml}
<section><h2>常见问题解答</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
${aiBridgeHtml}
${companyLinksHtml}
${related.length ? `<section><h2>相似与替代开源工具推荐</h2><ul>${related.map(toolLink).join('')}</ul></section>` : ''}
</article></main>`
          : `${nav}<main><article>
<p><a href="/">Trang chủ</a> › <a href="/tai-nguyen">Sàn công cụ</a> › <a href="${catHref}">${esc(catName)}</a></p>
<h1>${esc(r.title)}</h1>
<p>${esc(r.excerpt)}</p>
<ul><li>Nhu cầu: ${esc(needName)}</li>${domLinksHtml}<li>Giấy phép: ${esc(licLabel)}</li>${r.stars ? `<li>${formatStars(r.stars)} sao GitHub (đối chiếu ${formatDate(r.observed_at, lang)})</li>` : ''}<li>Mã nguồn: <a href="${esc(r.source_url)}" rel="noopener">${esc(r.source_url)}</a></li></ul>
${r.requirements ? `<p><strong>Điều kiện cài đặt:</strong> ${esc(r.requirements)}</p>` : ''}
<section>${linkedContentHtml}</section>
${guideLinksHtml}
<section><h2>Câu hỏi thường gặp</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
${aiBridgeHtml}
${companyLinksHtml}
${related.length ? `<section><h2>Công cụ tương đồng & thay thế gợi ý</h2><ul>${related.map(toolLink).join('')}</ul></section>` : ''}
</article></main>`;

      const pageTitle =
        lang === 'en'
          ? `${name}: Features, Setup & License`
          : lang === 'zh'
          ? `${name}：功能摘要、安装条件与开源协议`
          : `${name}: công dụng, cài đặt, giấy phép`;

      write(
        `${prefix}san-pham/${r.slug}`,
        render(template, {
          lang,
          baseRoute,
          title: pageTitle,
          description: clip(r.excerpt),
          ogType: 'article',
          modified: r.observed_at,
          schemas: [
            {
              '@context': 'https://schema.org',
              '@type': 'SoftwareApplication',
              name: r.title,
              description: r.excerpt,
              inLanguage: locCod,
              url,
              applicationCategory: catName,
              operatingSystem: r.requirements || 'Windows, macOS, Linux',
              license: r.license,
              sameAs: r.source_url,
              dateModified: r.observed_at,
              offers: { '@type': 'Offer', price: '0', priceCurrency: curr },
              author: {
                '@type': 'Organization',
                name:
                  ownerOf(r.source_url) ||
                  (lang === 'en' ? 'Open-Source Author' : lang === 'zh' ? '开源作者' : 'Tác giả mã nguồn mở'),
                url: r.source_url,
              },
            },
            breadcrumb([
              [homeLabel, langCanonical('/', lang)],
              [catName, catUrl],
              [r.title, url],
            ]),
            {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faq.map(([q, a]) => ({
                '@type': 'Question',
                name: q,
                acceptedAnswer: { '@type': 'Answer', text: a },
              })),
            },
          ],
          body,
        })
      );
      count++;
    }

    // 3. /danh-muc/:slug
    for (const rawCat of categories) {
      const c = locCat(rawCat, lang);
      const items = byStars.filter((r) => r.category === rawCat.name);
      const baseRoute = `/danh-muc/${c.slug}`;
      const url = langCanonical(baseRoute, lang);
      const mod = items.reduce((m, r) => (r.observed_at > m ? r.observed_at : m), '');
      const ch = pageData.hubLinks.categories[c.slug];
      const catCrossHtml = ch
        ? `<section>${
            ch.domains.length
              ? `<p>${ch.domains.map((d) => `<a href="${langHref(d.href, lang)}">${esc(d.name)}</a>`).join(' · ')}</p>`
              : ''
          }${
            ch.siblingCategories.length
              ? `<p>${ch.siblingCategories.map((sc) => `<a href="${langHref(sc.href, lang)}">${esc(sc.name)}</a>`).join(' · ')}</p>`
              : ''
          }${
            ch.guides.length
              ? `<ul>${ch.guides.map((g) => `<li><a href="${langHref(`/huong-dan/${g.slug}`, lang)}">${esc(g.title)}</a></li>`).join('')}</ul>`
              : ''
          }</section>`
        : '';

      const body =
        lang === 'en'
          ? `${nav}<main><p><a href="/en/">Home</a> › <a href="/en/tai-nguyen">Tool Mall</a></p><h1>${esc(c.name)}</h1><p>${esc(c.description)}</p><p>${items.length} curated tools sorted by GitHub stars.</p><ul>${items.map(toolLink).join('')}</ul>${catCrossHtml}</main>`
          : lang === 'zh'
          ? `${nav}<main><p><a href="/zh/">首页</a> › <a href="/zh/tai-nguyen">工具商城</a></p><h1>${esc(c.name)}</h1><p>${esc(c.description)}</p><p>共收录 ${items.length} 款精选工具，按 GitHub 星标数排序。</p><ul>${items.map(toolLink).join('')}</ul>${catCrossHtml}</main>`
          : `${nav}<main><p><a href="/">Trang chủ</a> › <a href="/tai-nguyen">Sàn công cụ</a></p><h1>${esc(c.name)}</h1><p>${esc(c.description)}</p><p>${items.length} công cụ tuyển chọn, sắp xếp theo số sao GitHub.</p><ul>${items.map(toolLink).join('')}</ul>${catCrossHtml}</main>`;

      const title =
        lang === 'en'
          ? `${c.name}: ${items.length} Curated Tools`
          : lang === 'zh'
          ? `${c.name}：${items.length} 款精选数字工具`
          : `${c.name}: ${items.length} công cụ số tuyển chọn`;

      const desc =
        lang === 'en'
          ? clip(`${c.description} ${items.length} curated tools at VibeLab Viet.`)
          : lang === 'zh'
          ? clip(`${c.description} 共 ${items.length} 款收录于 VibeLab Viet。`)
          : clip(`${c.description} ${items.length} công cụ có biên tập tiếng Việt tại VibeLab Việt.`);

      write(
        `${prefix}danh-muc/${c.slug}`,
        render(template, {
          lang,
          baseRoute,
          title,
          description: desc,
          modified: mod,
          schemas: [
            {
              '@context': 'https://schema.org',
              '@type': 'CollectionPage',
              name: c.name,
              description: c.description,
              inLanguage: locCod,
              url,
              dateModified: mod,
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: items.length,
                itemListElement: items.slice(0, 50).map((r, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  url: langCanonical(`/san-pham/${r.slug}`, lang),
                  name: r.title,
                })),
              },
            },
            breadcrumb([
              [homeLabel, langCanonical('/', lang)],
              [mallLabel, langCanonical('/tai-nguyen', lang)],
              [c.name, url],
            ]),
          ],
          body,
        })
      );
      count++;
    }

    // 4. /linh-vuc/:slug
    for (const rawDom of DOMAIN_OPTIONS) {
      const d = locDom(rawDom, lang);
      const items = byStars.filter((r) => domainsOf.get(r.id).includes(rawDom.key));
      const baseRoute = `/linh-vuc/${d.slug}`;
      const url = langCanonical(baseRoute, lang);
      const mod = items.reduce((m, r) => (r.observed_at > m ? r.observed_at : m), '');
      const dh = pageData.hubLinks.domains[rawDom.key];
      const domCrossHtml = dh
        ? `<section><p><a href="${langHref(dh.companyHubHref, lang)}">${esc(dh.companyHubLabel)}</a></p>${
            dh.categories.length
              ? `<p>${dh.categories.map((sc) => `<a href="${langHref(sc.href, lang)}">${esc(sc.name)}</a>`).join(' · ')}</p>`
              : ''
          }${
            dh.siblingDomains.length
              ? `<p>${dh.siblingDomains.map((sd) => `<a href="${langHref(sd.href, lang)}">${esc(sd.name)}</a>`).join(' · ')}</p>`
              : ''
          }${
            dh.guides.length
              ? `<ul>${dh.guides.map((g) => `<li><a href="${langHref(`/huong-dan/${g.slug}`, lang)}">${esc(g.title)}</a></li>`).join('')}</ul>`
              : ''
          }</section>`
        : '';

      const body =
        lang === 'en'
          ? `${nav}<main><p><a href="/en/">Home</a> › <a href="/en/tai-nguyen">Tool Mall</a></p><h1>Open-Source Tools for ${esc(d.name)}</h1><p>${esc(d.description)}</p><p>${items.length} curated tools.</p><ul>${items.map(toolLink).join('')}</ul>${domCrossHtml}</main>`
          : lang === 'zh'
          ? `${nav}<main><p><a href="/zh/">首页</a> › <a href="/zh/tai-nguyen">工具商城</a></p><h1>${esc(d.name)} 开源工具精选</h1><p>${esc(d.description)}</p><p>共收录 ${items.length} 款适用工具。</p><ul>${items.map(toolLink).join('')}</ul>${domCrossHtml}</main>`
          : `${nav}<main><p><a href="/">Trang chủ</a> › <a href="/tai-nguyen">Sàn công cụ</a></p><h1>Công cụ mã nguồn mở cho ${esc(d.name)}</h1><p>${esc(d.description)}</p><p>${items.length} công cụ phù hợp.</p><ul>${items.map(toolLink).join('')}</ul>${domCrossHtml}</main>`;

      const title =
        lang === 'en'
          ? `Open-Source Tools for ${d.name}`
          : lang === 'zh'
          ? `${d.name} 开源数字工具`
          : `Công cụ mã nguồn mở ngành ${d.name}`;

      write(
        `${prefix}linh-vuc/${d.slug}`,
        render(template, {
          lang,
          baseRoute,
          title,
          description: clip(d.description),
          modified: mod,
          schemas: [
            {
              '@context': 'https://schema.org',
              '@type': 'CollectionPage',
              name: title,
              description: d.description,
              inLanguage: locCod,
              url,
              dateModified: mod,
              mainEntity: {
                '@type': 'ItemList',
                numberOfItems: items.length,
                itemListElement: items.slice(0, 50).map((r, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  url: langCanonical(`/san-pham/${r.slug}`, lang),
                  name: r.title,
                })),
              },
            },
            breadcrumb([
              [homeLabel, langCanonical('/', lang)],
              [shortMallLabel, langCanonical('/tai-nguyen', lang)],
              [d.name, url],
            ]),
          ],
          body,
        })
      );
      count++;
    }
  }

  console.log(`Prerender: đã tạo ${count} trang HTML tĩnh (VI/EN/ZH) trong dist/_pre/`);
}

main().catch((err) => {
  console.error('Lỗi prerender:', err);
  process.exit(1);
});
