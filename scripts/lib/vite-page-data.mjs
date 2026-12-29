// Vite plugin: chia dữ liệu thành gói nhỏ theo trang để trình duyệt chỉ tải phần trang đó cần.
// Phần tính toán nằm ở src/data/build/pageData.ts + internalLinkEngine.ts; plugin này chỉ phát kết quả ra:
//
//   virtual:vne-stats               số công cụ, số hướng dẫn, phiên bản dữ liệu
//   virtual:vne-home/<lang>         dữ liệu trang chủ
//   virtual:vne-guide-tools/<lang>  công cụ được nhắc hoặc khớp tự động trong các bài hướng dẫn
//   virtual:vne-guide-links/<lang>  đồ thị liên kết nội bộ đa chiều cho từng bài hướng dẫn
//   virtual:vne-hub-links/<lang>    liên kết chéo cho CategoryPage, DomainPage, AiModelsMarketPage
//   virtual:vne-companies/<lang>    danh sách công ty (thẻ + bộ lọc)
//   virtual:vne-company-search      chuỗi tìm kiếm công ty, cả 3 ngôn ngữ
//   /data/tool/<lang>/<slug>.json      một trang công cụ (kèm đồ thị liên kết cân bằng bậc vào)
//   /data/company/<lang>/<slug>.json   một trang công ty (kèm đồ thị liên kết + inline links)
//
// Tên file JSON không gắn mã băm: tab đang mở từ trước lần deploy vẫn tải được.
// Trình duyệt thêm ?v=<phiên bản> để không dùng nhầm bản cũ trong cache.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const LANGS = ['vi', 'en', 'zh'];
const PREFIX = 'virtual:vne-';

async function importBuilder(entryFile) {
  const result = await build({
    entryPoints: [entryFile],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    logLevel: 'error',
    define: { 'import.meta.env': JSON.stringify({ BASE_URL: '/' }) },
  });
  // File quá lớn cho data: URL nên ghi tạm trong node_modules
  const file = path.resolve('node_modules/.cache', `vne-page-data-${process.pid}-${Date.now()}.mjs`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, result.outputFiles[0].text);
  try {
    return await import(pathToFileURL(file).href);
  } finally {
    fs.rmSync(file, { force: true });
  }
}

/** @param {() => Promise<{ index: object[] }>} loadResources lấy từ resourceSplitPlugin().api */
export function pageDataPlugin(loadResources) {
  let root = '';
  let isBuild = false;
  let pending = null;

  async function compute() {
    const readJson = (p) => JSON.parse(fs.readFileSync(path.resolve(root, p), 'utf8'));
    const builder = await importBuilder(path.resolve(root, 'src/data/build/pageData.ts'));
    const { index } = await loadResources();
    const enMetaForGraph = readJson('src/data/resources.en.json');
    const modules = new Map();
    const files = new Map();

    for (const lang of LANGS) {
      const meta = lang === 'vi' ? {} : lang === 'en' ? enMetaForGraph : readJson(`src/data/resources.${lang}.json`);
      const guideTr = lang === 'vi' ? {} : readJson(`src/data/guides.${lang}.json`);
      const d = builder.buildPageData(index, lang, meta, guideTr, enMetaForGraph);
      modules.set(`home/${lang}`, d.home);
      modules.set(`guide-tools/${lang}`, d.guideTools);
      modules.set(`guide-links/${lang}`, d.guideLinks);
      modules.set(`hub-links/${lang}`, d.hubLinks);
      modules.set(`companies/${lang}`, d.companies);
      for (const [slug, page] of Object.entries(d.toolPages)) {
        files.set(`data/tool/${lang}/${slug}.json`, JSON.stringify(page));
      }
      for (const [slug, page] of Object.entries(d.companyPages)) {
        files.set(`data/company/${lang}/${slug}.json`, JSON.stringify(page));
      }
    }
    modules.set('company-search', builder.buildCompanySearch());

    const hash = crypto.createHash('sha256');
    for (const [name, json] of files) hash.update(name).update(json);
    const stats = {
      RESOURCE_COUNT: index.length,
      GUIDE_COUNT: builder.guideCount,
      PAGE_DATA_VERSION: hash.digest('hex').slice(0, 10),
    };
    return { modules, files, stats };
  }

  const load = () => (pending ??= compute());

  return {
    name: 'vne-page-data',
    configResolved(config) {
      root = config.root;
      // Bản dựng SSR (prerender-static-pages.mjs) không cần xuất file JSON
      isBuild = config.command === 'build' && !config.build.ssr;
    },
    resolveId(id) {
      return id.startsWith(PREFIX) ? `\0${id}` : null;
    },
    async load(id) {
      if (!id.startsWith(`\0${PREFIX}`)) return null;
      const name = id.slice(PREFIX.length + 1);
      const { modules, stats } = await load();
      if (name === 'stats') {
        return Object.entries(stats)
          .map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};`)
          .join('\n');
      }
      if (!modules.has(name)) throw new Error(`Không có gói dữ liệu ${PREFIX}${name}`);
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(modules.get(name)))});\n`;
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = decodeURIComponent((req.url || '').split('?')[0]);
        if (!/^\/data\/(tool|company)\//.test(url)) return next();
        try {
          const json = (await load()).files.get(url.slice(1));
          res.statusCode = json ? 200 : 404;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(json || '{}');
        } catch (err) {
          next(err);
        }
      });
    },
    async generateBundle() {
      if (!isBuild) return;
      const { files } = await load();
      for (const [fileName, source] of files) this.emitFile({ type: 'asset', fileName, source });
    },
  };
}
