// Nạp dữ liệu sàn /tai-nguyen (TypeScript) để dùng trong script Node lúc build.
// Dùng esbuild (đi kèm Vite) để bundle các module dữ liệu thành một file ESM tạm.
// Thuộc mảng /tai-nguyen (Claude Code phụ trách).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';

export async function loadCatalogData(root = process.cwd()) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-catalog-'));
  const entry = path.join(tmpDir, 'entry.ts');
  const out = path.join(tmpDir, 'catalog.mjs');
  const src = (p) => JSON.stringify(path.resolve(root, p));
  fs.writeFileSync(
    entry,
    [
      `export { resources } from ${src('src/data/resources.ts')};`,
      `export { categories } from ${src('src/data/categories.ts')};`,
      `export { resourceSlugAliases } from ${src('src/data/resourceAliases.ts')};`,
      `export { DOMAIN_OPTIONS, classifyResourceDomains } from ${src('src/utils/domainClassifier.ts')};`,
      `export { shortLicense } from ${src('src/utils/license.ts')};`,
      `export { CATEGORY_TRANSLATIONS, DOMAIN_TRANSLATIONS, NEED_TRANSLATIONS } from ${src('src/core/i18n/taxonomy.ts')};`,
    ].join('\n')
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
