// Vite plugin: tách nội dung bài (trường `content`, ~2,2 MB HTML) khỏi src/data/resources.ts,
// đồng thời tự động gắn liên kết nội bộ ngữ cảnh (Tầng 1 Engine Lai) cho cả 3 ngôn ngữ VI / EN / ZH.
//
// - Mọi nơi `import { resources } from '../data/resources'` vẫn giữ nguyên, nhưng module
//   trả về chỉ còn chỉ mục (không có `content`), kèm:
//     `domains`, `coreDomains`: lĩnh vực đã phân loại sẵn bằng src/utils/domainClassifier.ts
//     `contentHash`, `contentHashEn`, `contentHashZh`: mã băm nội dung đã gắn link để cache dài hạn.
// - Nội dung từng công cụ được xuất thành:
//     `/data/content/<slug>.<hash>.json` (VI)
//     `/data/content/en/<slug>.<hash>.json` (EN)
//     `/data/content/zh/<slug>.<hash>.json` (ZH)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { loadInternalLinkRuntime } from './internal-link-build.mjs';

const CONTENT_PREFIX = '/data/content/';

function hashText(text) {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 10);
}

function readOptionalJson(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function resourceSplitPlugin() {
  let rootDir = '';
  let sourceFile = '';
  let classifierFile = '';
  let linkerFile = '';
  let enContentFile = '';
  let zhContentFile = '';
  let enMetaFile = '';
  let zhMetaFile = '';
  let enGuidesFile = '';
  let zhGuidesFile = '';
  let cache = { mtime: 0, data: null };
  let isBuild = false;

  async function loadData() {
    const statMtime = (f) => (f && fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0);
    const mtime =
      statMtime(sourceFile) +
      statMtime(classifierFile) +
      statMtime(linkerFile) +
      statMtime(enContentFile) +
      statMtime(zhContentFile) +
      statMtime(enMetaFile) +
      statMtime(zhMetaFile);

    if (cache.data && cache.mtime === mtime) return cache.data;

    const rt = await loadInternalLinkRuntime(rootDir, { fresh: Boolean(cache.data) });
    const enMap = readOptionalJson(enContentFile);
    const zhMap = readOptionalJson(zhContentFile);
    const enMeta = readOptionalJson(enMetaFile);
    const zhMeta = readOptionalJson(zhMetaFile);
    const enGuideTr = readOptionalJson(enGuidesFile);
    const zhGuideTr = readOptionalJson(zhGuidesFile);

    const lexVi = rt.buildEntityLexicon({
      lang: 'vi',
      resources: rt.rawResources,
      meta: {},
      categories: rt.categories,
      companies: rt.techCompanies,
      guides: rt.guides,
      guideTr: {},
    });
    const lexEn = rt.buildEntityLexicon({
      lang: 'en',
      resources: rt.rawResources,
      meta: enMeta,
      categories: rt.categories,
      companies: rt.techCompanies,
      guides: rt.guides,
      guideTr: enGuideTr,
    });
    const lexZh = rt.buildEntityLexicon({
      lang: 'zh',
      resources: rt.rawResources,
      meta: zhMeta,
      categories: rt.categories,
      companies: rt.techCompanies,
      guides: rt.guides,
      guideTr: zhGuideTr,
    });

    const index = [];
    const contents = new Map();
    const contentsEn = new Map();
    const contentsZh = new Map();

    for (const r of rt.rawResources) {
      const { content: rawViHtml = '', ...rest } = r;
      const selfCanonicalPath = `/san-pham/${r.slug}`;

      const linkedVi = rt.injectContextualLinksHtml(rawViHtml, {
        selfCanonicalPath,
        lang: 'vi',
        lexicon: lexVi,
      }).html;

      const rawEnHtml = typeof enMap[r.slug] === 'string' ? enMap[r.slug] : '';
      const linkedEn = rawEnHtml
        ? rt.injectContextualLinksHtml(rawEnHtml, {
            selfCanonicalPath,
            lang: 'en',
            lexicon: lexEn,
          }).html
        : '';

      const rawZhHtml = typeof zhMap[r.slug] === 'string' ? zhMap[r.slug] : '';
      const linkedZh = rawZhHtml
        ? rt.injectContextualLinksHtml(rawZhHtml, {
            selfCanonicalPath,
            lang: 'zh',
            lexicon: lexZh,
          }).html
        : '';

      const contentHash = hashText(linkedVi);
      const { domains, coreDomains } = rt.classifyResourceDomains(r);
      const contentHashEn = linkedEn ? hashText(linkedEn) : '';
      const contentHashZh = linkedZh ? hashText(linkedZh) : '';

      const item = { ...rest, domains, coreDomains, contentHash };
      if (contentHashEn) item.contentHashEn = contentHashEn;
      if (contentHashZh) item.contentHashZh = contentHashZh;

      index.push(item);
      contents.set(r.slug, {
        hash: contentHash,
        html: linkedVi,
        json: JSON.stringify({ slug: r.slug, content: linkedVi }),
      });
      if (linkedEn) {
        contentsEn.set(r.slug, {
          hash: contentHashEn,
          html: linkedEn,
          json: JSON.stringify({ slug: r.slug, content: linkedEn }),
        });
      }
      if (linkedZh) {
        contentsZh.set(r.slug, {
          hash: contentHashZh,
          html: linkedZh,
          json: JSON.stringify({ slug: r.slug, content: linkedZh }),
        });
      }
    }

    cache = { mtime, data: { index, contents, contentsEn, contentsZh } };
    return cache.data;
  }

  return {
    name: 'vne-resource-split',
    enforce: 'pre',
    // Dùng chung chỉ mục đã phân loại với scripts/lib/vite-page-data.mjs
    api: { loadData },
    configResolved(config) {
      rootDir = config.root;
      sourceFile = path.resolve(config.root, 'src/data/resources.ts');
      classifierFile = path.resolve(config.root, 'src/utils/domainClassifier.ts');
      linkerFile = path.resolve(config.root, 'src/data/build/internalLinkEngine.ts');
      enContentFile = path.resolve(config.root, 'src/data/resources-content.en.json');
      zhContentFile = path.resolve(config.root, 'src/data/resources-content.zh.json');
      enMetaFile = path.resolve(config.root, 'src/data/resources.en.json');
      zhMetaFile = path.resolve(config.root, 'src/data/resources.zh.json');
      enGuidesFile = path.resolve(config.root, 'src/data/guides.en.json');
      zhGuidesFile = path.resolve(config.root, 'src/data/guides.zh.json');
      // Bản dựng SSR (prerender-static-pages.mjs) không cần xuất file JSON
      isBuild = config.command === 'build' && !config.build.ssr;
    },
    async load(id) {
      if (path.resolve(id.split('?')[0]) !== sourceFile) return null;
      const { index } = await loadData();
      return `export const resources = JSON.parse(${JSON.stringify(JSON.stringify(index))});\n`;
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '').split('?')[0];
        if (!url.startsWith(CONTENT_PREFIX)) return next();
        const rel = url.slice(CONTENT_PREFIX.length);
        const { contents, contentsEn, contentsZh } = await loadData();

        let targetMap = contents;
        let filePart = rel;
        if (rel.startsWith('en/')) {
          targetMap = contentsEn;
          filePart = rel.slice(3);
        } else if (rel.startsWith('zh/')) {
          targetMap = contentsZh;
          filePart = rel.slice(3);
        }

        const m = filePart.match(/^(.+)\.[0-9a-f]{10}\.json$/);
        const entry = m && targetMap.get(decodeURIComponent(m[1]));
        if (!entry) {
          res.statusCode = 404;
          return res.end('Not found');
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(entry.json);
      });
    },
    async generateBundle() {
      if (!isBuild) return;
      const { contents, contentsEn, contentsZh } = await loadData();
      for (const [slug, { hash, json }] of contents) {
        this.emitFile({ type: 'asset', fileName: `data/content/${slug}.${hash}.json`, source: json });
      }
      for (const [slug, { hash, json }] of contentsEn) {
        this.emitFile({ type: 'asset', fileName: `data/content/en/${slug}.${hash}.json`, source: json });
      }
      for (const [slug, { hash, json }] of contentsZh) {
        this.emitFile({ type: 'asset', fileName: `data/content/zh/${slug}.${hash}.json`, source: json });
      }
    },
  };
}
