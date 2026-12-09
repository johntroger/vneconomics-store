// Vite plugin: tách nội dung bài (trường `content`, ~2,2 MB HTML) khỏi src/data/resources.ts.
//
// - Mọi nơi `import { resources } from '../data/resources'` vẫn giữ nguyên, nhưng module
//   trả về chỉ còn chỉ mục (không có `content`), kèm:
//     `domains`, `coreDomains`: lĩnh vực đã phân loại sẵn bằng src/utils/domainClassifier.ts
//     `contentHash`: mã băm nội dung, dùng làm tên file để trình duyệt cache lâu dài.
// - Nội dung từng công cụ được xuất thành `/data/content/<slug>.<hash>.json` lúc build,
//   và được phục vụ trực tiếp từ bộ nhớ khi chạy `vite` dev.
// - File nguồn src/data/resources.ts không đổi định dạng: các lô dữ liệu mới vẫn thêm vào như cũ.
// Thuộc mảng /tai-nguyen (Claude Code phụ trách).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { build, transform } from 'esbuild';

const CONTENT_PREFIX = '/data/content/';

async function importBundled(entryFile) {
  const result = await build({ entryPoints: [entryFile], bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'error' });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
}

export function resourceSplitPlugin() {
  let sourceFile = '';
  let classifierFile = '';
  let cache = { mtime: 0, data: null };
  let isBuild = false;

  async function loadData() {
    const mtime = fs.statSync(sourceFile).mtimeMs + fs.statSync(classifierFile).mtimeMs;
    if (cache.data && cache.mtime === mtime) return cache.data;
    const code = fs.readFileSync(sourceFile, 'utf8');
    const { code: js } = await transform(code, { loader: 'ts', format: 'esm' });
    const mod = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
    const { classifyResourceDomains } = await importBundled(classifierFile);
    const index = [];
    const contents = new Map();
    for (const r of mod.resources) {
      const { content = '', ...rest } = r;
      const contentHash = crypto.createHash('sha256').update(content).digest('hex').slice(0, 10);
      const { domains, coreDomains } = classifyResourceDomains(r);
      index.push({ ...rest, domains, coreDomains, contentHash });
      contents.set(r.slug, { hash: contentHash, json: JSON.stringify({ slug: r.slug, content }) });
    }
    cache = { mtime, data: { index, contents } };
    return cache.data;
  }

  return {
    name: 'vne-resource-split',
    enforce: 'pre',
    configResolved(config) {
      sourceFile = path.resolve(config.root, 'src/data/resources.ts');
      classifierFile = path.resolve(config.root, 'src/utils/domainClassifier.ts');
      isBuild = config.command === 'build';
    },
    async load(id) {
      if (path.resolve(id.split('?')[0]) !== sourceFile) return null;
      const { index } = await loadData();
      // JSON.parse nhanh hơn object literal lớn khi trình duyệt phân tích mã
      return `export const resources = JSON.parse(${JSON.stringify(JSON.stringify(index))});\n`;
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '').split('?')[0];
        if (!url.startsWith(CONTENT_PREFIX)) return next();
        const m = url.slice(CONTENT_PREFIX.length).match(/^(.+)\.[0-9a-f]{10}\.json$/);
        const { contents } = await loadData();
        const entry = m && contents.get(decodeURIComponent(m[1]));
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
      const { contents } = await loadData();
      for (const [slug, { hash, json }] of contents) {
        this.emitFile({ type: 'asset', fileName: `data/content/${slug}.${hash}.json`, source: json });
      }
    },
  };
}
