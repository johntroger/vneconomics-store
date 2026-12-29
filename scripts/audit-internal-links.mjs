// Kiểm toán toàn diện Đồ thị Liên kết Nội bộ Lai 2 Tầng:
//   1. Kiểm tra cân bằng bậc vào (min / median / max in-degree) trên toàn bộ Công cụ, Công ty CNTT, Hướng dẫn.
//   2. Kiểm tra số lượng liên kết ngữ cảnh trong thân bài (VI / EN / ZH), cấm tự trỏ (self-link), cấm URL alias 301.
//   3. Nếu đã có bản dựng `dist/_pre/` và `public/sitemap.xml`, quét toàn bộ ~6.630 file HTML tĩnh để xác nhận:
//      - 0 liên kết nội bộ gãy (404) hoặc trỏ vào đường dẫn chuyển hướng 301.
//      - 0 trang mồ côi (orphan URL có in-degree = 0) trong toàn bộ sitemap.
//
// Chạy: npm run audit:links
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadInternalLinkRuntime } from './lib/internal-link-build.mjs';

const SITE = 'https://store.vneconomics.com';

function readJson(root, rel) {
  const p = path.resolve(root, rel);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
}

function collectHtmlFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectHtmlFiles(full, out);
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function htmlFileToRoute(preRoot, filePath) {
  const rel = path.relative(preRoot, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === 'en/index.html') return '/en/';
  if (rel === 'zh/index.html') return '/zh/';
  return `/${rel.replace(/\.html$/, '')}`;
}

export async function runInternalLinkAudit(root = process.cwd(), { quiet = false } = {}) {
  const t0 = Date.now();
  const rt = await loadInternalLinkRuntime(root);
  const enMeta = readJson(root, 'src/data/resources.en.json');
  const zhMeta = readJson(root, 'src/data/resources.zh.json');
  const enContent = readJson(root, 'src/data/resources-content.en.json');
  const zhContent = readJson(root, 'src/data/resources-content.zh.json');
  const enGuideTr = readJson(root, 'src/data/guides.en.json');
  const zhGuideTr = readJson(root, 'src/data/guides.zh.json');

  const classifiedResources = rt.rawResources.map((r) => ({
    ...r,
    ...rt.classifyResourceDomains(r),
  }));

  const graph = rt.buildCanonicalSiteGraph({
    resources: classifiedResources,
    categories: rt.categories,
    guides: rt.guides,
    companies: rt.techCompanies,
    enMeta,
  });

  const validCanonicalRoutes = new Set([
    '/',
    '/tai-nguyen',
    '/san-cong-ty',
    '/thi-truong-ai',
    '/thi-truong-ai/so-sanh',
    '/huong-dan',
    '/tieu-chi',
    '/founder',
    ...rt.categories.map((c) => `/danh-muc/${c.slug}`),
    ...rt.DOMAIN_OPTIONS.map((d) => `/linh-vuc/${d.slug}`),
    ...rt.guides.map((g) => `/huong-dan/${g.slug}`),
    ...classifiedResources.map((r) => `/san-pham/${r.slug}`),
    ...rt.techCompanies.map((c) => `/san-cong-ty/${c.slug}`),
  ]);

  const errors = [];
  const contextualCounts = { vi: 0, en: 0, zh: 0 };

  for (const lang of ['vi', 'en', 'zh']) {
    const meta = lang === 'vi' ? {} : lang === 'en' ? enMeta : zhMeta;
    const guideTr = lang === 'vi' ? {} : lang === 'en' ? enGuideTr : zhGuideTr;
    const lexicon = rt.buildEntityLexicon({
      lang,
      resources: classifiedResources,
      meta,
      categories: rt.categories,
      companies: rt.techCompanies,
      guides: rt.guides,
      guideTr,
    });

    for (const r of rt.rawResources) {
      const rawHtml =
        lang === 'vi'
          ? r.content || ''
          : lang === 'en'
            ? enContent[r.slug] || ''
            : zhContent[r.slug] || '';
      const selfPath = `/san-pham/${r.slug}`;
      const res = rt.injectContextualLinksHtml(rawHtml, {
        selfCanonicalPath: selfPath,
        lang,
        lexicon,
      });
      contextualCounts[lang] += res.linkedPaths.length;

      for (const target of res.linkedPaths) {
        if (target === selfPath) {
          errors.push(`[${lang}] Self-link detected on ${selfPath}`);
        }
        const barePath = target.split('?')[0];
        if (!validCanonicalRoutes.has(barePath)) {
          errors.push(`[${lang}] Broken contextual target "${target}" on ${selfPath}`);
        }
      }
    }

    const pd = rt.buildPageData(classifiedResources, lang, meta, guideTr, enMeta);
    for (const [slug, tp] of Object.entries(pd.toolPages)) {
      if (tp.related.some((x) => x.slug === slug)) {
        errors.push(`[${lang}] Tool ${slug} lists itself in related tools`);
      }
      for (const d of tp.domains || []) {
        if (!validCanonicalRoutes.has(d.href)) errors.push(`[${lang}] Invalid domain ${d.href}`);
      }
    }
    for (const [slug, cp] of Object.entries(pd.companyPages)) {
      if (cp.related.some((x) => x.slug === slug)) {
        errors.push(`[${lang}] Company ${slug} lists itself in related companies`);
      }
      for (const inl of cp.inlineLinks || []) {
        if (inl.href === `/san-cong-ty/${slug}`) {
          errors.push(`[${lang}] Company ${slug} has inline self-link`);
        }
        if (!validCanonicalRoutes.has(inl.href.split('?')[0])) {
          errors.push(`[${lang}] Broken inline link "${inl.href}" on company ${slug}`);
        }
      }
    }
    for (const [slug, gl] of Object.entries(pd.guideLinks)) {
      if (gl.relatedGuides.some((x) => x.slug === slug)) {
        errors.push(`[${lang}] Guide ${slug} lists itself in relatedGuides`);
      }
      for (const inl of gl.inlineLinks) {
        if (inl.href === `/huong-dan/${slug}`) {
          errors.push(`[${lang}] Guide ${slug} has inline self-link`);
        }
        if (!validCanonicalRoutes.has(inl.href.split('?')[0])) {
          errors.push(`[${lang}] Broken inline link "${inl.href}" on guide ${slug}`);
        }
      }
    }
  }

  if (graph.stats.tools.zeroInDegreeCount > 0) {
    errors.push(`Tool graph has ${graph.stats.tools.zeroInDegreeCount} orphan tools`);
  }
  if (graph.stats.companies.zeroInDegreeCount > 0) {
    errors.push(`Company graph has ${graph.stats.companies.zeroInDegreeCount} orphan companies`);
  }
  if (graph.stats.guides.zeroInDegreeCount > 0) {
    errors.push(`Guide graph has ${graph.stats.guides.zeroInDegreeCount} orphan guides`);
  }

  // Kiểm toán thực tế trên HTML tĩnh dist/_pre/ nếu đã chạy build
  let distAudit = null;
  const preDir = path.resolve(root, 'dist/_pre');
  const sitemapPath = path.resolve(root, 'public/sitemap.xml');
  if (fs.existsSync(preDir) && fs.existsSync(sitemapPath)) {
    const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
    const sitemapPaths = new Set(
      [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''))
    );
    const inDegreeByUrl = new Map([...sitemapPaths].map((u) => [u, 0]));
    const htmlFiles = collectHtmlFiles(preDir);
    let totalEdges = 0;

    for (const file of htmlFiles) {
      const fromRoute = htmlFileToRoute(preDir, file);
      const html = fs.readFileSync(file, 'utf8');
      const seenOutOnPage = new Set();

      for (const m of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)(?:\?[^"#]*)?(?:#[^"]*)?"/gi)) {
        let toPath = m[1];
        if (toPath === '/en') toPath = '/en/';
        else if (toPath === '/zh') toPath = '/zh/';
        else if (toPath !== '/' && toPath !== '/en/' && toPath !== '/zh/' && toPath.endsWith('/')) {
          toPath = toPath.slice(0, -1);
        }
        // Không tính các tệp tài liệu tải xuống tĩnh (/downloads/*.pdf)
        if (/\.(pdf|png|jpg|svg|xml|txt|json)$/i.test(toPath)) continue;

        if (!sitemapPaths.has(toPath)) {
          errors.push(`Prerender HTML ${fromRoute} links to non-canonical/missing path "${toPath}"`);
          continue;
        }
        if (toPath !== fromRoute && !seenOutOnPage.has(toPath)) {
          seenOutOnPage.add(toPath);
          inDegreeByUrl.set(toPath, (inDegreeByUrl.get(toPath) || 0) + 1);
          totalEdges += 1;
        }
      }
    }

    const degrees = [...inDegreeByUrl.values()].sort((a, b) => a - b);
    const orphans = [...inDegreeByUrl.entries()]
      .filter(([, deg]) => deg === 0)
      .map(([u]) => u);

    if (orphans.length > 0) {
      errors.push(
        `Sitemap has ${orphans.length} orphan URLs in dist/_pre/ (e.g. ${orphans.slice(0, 5).join(', ')})`
      );
    }

    distAudit = {
      htmlPagesScanned: htmlFiles.length,
      sitemapUrls: sitemapPaths.size,
      totalUniquePageEdges: totalEdges,
      minInDegree: degrees[0] ?? 0,
      medianInDegree: degrees[Math.floor(degrees.length / 2)] ?? 0,
      maxInDegree: degrees[degrees.length - 1] ?? 0,
      orphanCount: orphans.length,
    };
  }

  const elapsedMs = Date.now() - t0;
  const report = {
    elapsedMs,
    graphStats: graph.stats,
    contextualLinksInjected: contextualCounts,
    distAudit,
    errors,
  };

  if (!quiet) {
    console.log('=== KIỂM TOÁN ĐỒ THỊ LIÊN KẾT NỘI BỘ (TWO-LAYER HYBRID ENGINE) ===');
    console.log(`Thời gian tính toán & kiểm toán: ${elapsedMs} ms`);
    console.log(
      `1. Đồ thị Công cụ (${graph.stats.tools.nodeCount} trang, K=${graph.stats.tools.outDegree}): in-degree min=${graph.stats.tools.minInDegree}, median=${graph.stats.tools.medianInDegree}, max=${graph.stats.tools.maxInDegree}, orphan=${graph.stats.tools.zeroInDegreeCount}`
    );
    console.log(
      `2. Đồ thị Công ty (${graph.stats.companies.nodeCount} trang, K=${graph.stats.companies.outDegree}): in-degree min=${graph.stats.companies.minInDegree}, median=${graph.stats.companies.medianInDegree}, max=${graph.stats.companies.maxInDegree}, orphan=${graph.stats.companies.zeroInDegreeCount}`
    );
    console.log(
      `3. Đồ thị Hướng dẫn (${graph.stats.guides.nodeCount} trang, K=${graph.stats.guides.outDegree}): in-degree min=${graph.stats.guides.minInDegree}, median=${graph.stats.guides.medianInDegree}, max=${graph.stats.guides.maxInDegree}, orphan=${graph.stats.guides.zeroInDegreeCount}`
    );
    console.log(
      `4. Liên kết ngữ cảnh chèn tự động trong thân bài HTML công cụ: VI=${contextualCounts.vi}, EN=${contextualCounts.en}, ZH=${contextualCounts.zh}`
    );
    if (distAudit) {
      console.log(
        `5. Quét thực tế HTML tĩnh dist/_pre/ (${distAudit.htmlPagesScanned} trang / ${distAudit.sitemapUrls} URL sitemap): ${distAudit.totalUniquePageEdges} cung liên kết, in-degree min=${distAudit.minInDegree}, median=${distAudit.medianInDegree}, max=${distAudit.maxInDegree}, orphan=${distAudit.orphanCount}`
      );
    }
    if (errors.length === 0) {
      console.log('KẾT QUẢ: ĐẠT 100% (0 lỗi liên kết gãy, 0 self-link, 0 trang mồ côi).');
    } else {
      console.error(`PHÁT HIỆN ${errors.length} LỖI:\n` + errors.slice(0, 30).join('\n'));
    }
  }

  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = await runInternalLinkAudit();
  if (report.errors.length > 0) process.exit(1);
}
