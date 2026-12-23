// Prerender /huong-dan, /huong-dan/:slug, /tieu-chi, /founder ở 3 ngôn ngữ VI / EN / ZH.
// Chạy sau `vite build` và `prerender-catalog.mjs` (KHÔNG xóa dist/_pre/).
// Dùng chính component của trang (src/prerender/staticPages.tsx) nên sửa trang là HTML tĩnh đổi theo.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { clip, readTemplate, render, write } from './lib/prerender-html.mjs';

async function main() {
  const template = readTemplate();
  // Đặt trong node_modules để bản dựng tạm vẫn tìm thấy react, react-router-dom...
  const outDir = path.resolve('node_modules/.cache/vne-prerender');
  let count = 0;
  try {
    await build({
      logLevel: 'error',
      build: {
        ssr: 'src/prerender/staticPages.tsx',
        outDir,
        emptyOutDir: true,
        copyPublicDir: false,
        minify: false,
        rollupOptions: { output: { entryFileNames: 'staticPages.mjs' } },
      },
    });
    const { routes, prepare, renderRoute } = await import(
      pathToFileURL(path.join(outDir, 'staticPages.mjs')).href
    );
    for (const lang of ['vi', 'en', 'zh']) {
      await prepare(lang);
      for (const route of routes) {
        const { body, seo } = renderRoute(route, lang);
        if (seo.noindex || !/<h1[\s>]/.test(body)) {
          throw new Error(`Trang ${route} (${lang}) không có nội dung hợp lệ`);
        }
        write(
          `${lang === 'vi' ? '' : `${lang}/`}${route.slice(1)}`,
          render(template, {
            lang,
            baseRoute: route,
            title: seo.title,
            description: clip(seo.description),
            ogType: seo.ogType === 'article' ? 'article' : 'website',
            modified: seo.modifiedTime,
            schemas: seo.jsonLdSchemas || [],
            body,
          })
        );
        count++;
      }
    }
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  console.log(`Prerender: đã tạo ${count} trang Hướng dẫn / Tiêu chí / Founder (VI/EN/ZH)`);
}

main().catch((err) => {
  console.error('Lỗi prerender trang tĩnh:', err);
  process.exit(1);
});
