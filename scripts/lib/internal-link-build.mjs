// Nạp Engine Đồ thị Liên kết Nội bộ Lai 2 Tầng (TypeScript) để dùng chung giữa:
//   - scripts/lib/vite-resource-split.mjs (chèn link ngữ cảnh vào HTML bài viết công cụ)
//   - scripts/prerender-catalog.mjs & scripts/prerender-tech-companies.mjs (đồng bộ HTML tĩnh)
//   - scripts/audit-internal-links.mjs & tests/internal-links.test.mjs (kiểm toán đồ thị liên kết)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

let cachedPromise = null;

export async function loadInternalLinkRuntime(root = process.cwd(), { fresh = false } = {}) {
  if (!fresh && cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    const cacheDir = path.resolve(root, 'node_modules/.cache');
    fs.mkdirSync(cacheDir, { recursive: true });
    const stamp = `${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const entryFile = path.join(cacheDir, `vne-link-entry-${stamp}.ts`);
    const outFile = path.join(cacheDir, `vne-link-bundle-${stamp}.mjs`);
    const src = (rel) => JSON.stringify(path.resolve(root, rel));

    fs.writeFileSync(
      entryFile,
      [
        `export * from ${src('src/data/build/internalLinkEngine.ts')};`,
        `export { buildPageData } from ${src('src/data/build/pageData.ts')};`,
        `export { resources as rawResources } from ${src('src/data/resources.ts')};`,
        `export { categories } from ${src('src/data/categories.ts')};`,
        `export { guides } from ${src('src/data/guides.ts')};`,
        `export { techCompanies, techCompanyCategories, getTechCompanyDisplayName } from ${src('src/data/techCompanies.ts')};`,
        `export { DOMAIN_OPTIONS, classifyResourceDomains } from ${src('src/utils/domainClassifier.ts')};`,
      ].join('\n'),
      'utf8'
    );

    try {
      await build({
        entryPoints: [entryFile],
        bundle: true,
        format: 'esm',
        platform: 'node',
        outfile: outFile,
        logLevel: 'error',
        define: { 'import.meta.env': JSON.stringify({ BASE_URL: '/' }) },
      });
      return await import(pathToFileURL(outFile).href);
    } finally {
      fs.rmSync(entryFile, { force: true });
      fs.rmSync(outFile, { force: true });
    }
  })();

  return cachedPromise;
}
