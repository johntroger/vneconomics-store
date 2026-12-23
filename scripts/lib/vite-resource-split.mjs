// Vite plugin: tách nội dung bài (trường `content`, ~2,2 MB HTML) khỏi src/data/resources.ts,
// đồng thời hỗ trợ nội dung đa ngôn ngữ EN / ZH từ src/data/resources-content.{en,zh}.json.
//
// - Mọi nơi `import { resources } from '../data/resources'` vẫn giữ nguyên, nhưng module
//   trả về chỉ còn chỉ mục (không có `content`), kèm:
//     `domains`, `coreDomains`: lĩnh vực đã phân loại sẵn bằng src/utils/domainClassifier.ts
//     `contentHash`, `contentHashEn`, `contentHashZh`: mã băm nội dung để cache dài hạn.
// - Nội dung từng công cụ được xuất thành:
//     `/data/content/<slug>.<hash>.json` (VI)
//     `/data/content/en/<slug>.<hash>.json` (EN)
//     `/data/content/zh/<slug>.<hash>.json` (ZH)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { build, transform } from 'esbuild';

const CONTENT_PREFIX = '/data/content/';

async function importBundled(entryFile) {
  const result = await build({
    entryPoints: [entryFile],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'error',
  });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
}

function hashText(text) {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 10);
}

function readOptionalJson(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function resourceSplitPlugin() {
  let sourceFile = '';
  let classifierFile = '';
  let enContentFile = '';
  let zhContentFile = '';
  let cache = { mtime: 0, data: null };
  let isBuild = false;

  async function loadData() {
    const mtime =
      fs.statSync(sourceFile).mtimeMs +
      fs.statSync(classifierFile).mtimeMs +
      (fs.existsSync(enContentFile) ? fs.statSync(enContentFile).mtimeMs : 0) +
      (fs.existsSync(zhContentFile) ? fs.statSync(zhContentFile).mtimeMs : 0);

    if (cache.data && cache.mtime === mtime) return cache.data;

    const code = fs.readFileSync(sourceFile, 'utf8');
    const { code: js } = await transform(code, { loader: 'ts', format: 'esm' });
    const mod = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
    const { classifyResourceDomains } = await importBundled(classifierFile);
    const enMap = readOptionalJson(enContentFile);
    const zhMap = readOptionalJson(zhContentFile);

    const index = [];
    const contents = new Map();
    const contentsEn = new Map();
    const contentsZh = new Map();

    for (const r of mod.resources) {
      const { content = '', ...rest } = r;
      const contentHash = hashText(content);
      const { domains, coreDomains } = classifyResourceDomains(r);

      const enHtml = typeof enMap[r.slug] === 'string' ? enMap[r.slug] : '';
      const zhHtml = typeof zhMap[r.slug] === 'string' ? zhMap[r.slug] : '';
      const contentHashEn = enHtml ? hashText(enHtml) : '';
      const contentHashZh = zhHtml ? hashText(zhHtml) : '';

      const item = { ...rest, domains, coreDomains, contentHash };
      if (contentHashEn) item.contentHashEn = contentHashEn;
      if (contentHashZh) item.contentHashZh = contentHashZh;

      index.push(item);
      contents.set(r.slug, { hash: contentHash, json: JSON.stringify({ slug: r.slug, content }) });
      if (enHtml) {
        contentsEn.set(r.slug, {
          hash: contentHashEn,
          json: JSON.stringify({ slug: r.slug, content: enHtml }),
        });
      }
      if (zhHtml) {
        contentsZh.set(r.slug, {
          hash: contentHashZh,
          json: JSON.stringify({ slug: r.slug, content: zhHtml }),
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
      sourceFile = path.resolve(config.root, 'src/data/resources.ts');
      classifierFile = path.resolve(config.root, 'src/utils/domainClassifier.ts');
      enContentFile = path.resolve(config.root, 'src/data/resources-content.en.json');
      zhContentFile = path.resolve(config.root, 'src/data/resources-content.zh.json');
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
