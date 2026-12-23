// Prerender /huong-dan, /huong-dan/:slug, /tieu-chi, /founder ở 3 ngôn ngữ VI / EN / ZH.
// Chạy sau `vite build` và `prerender-catalog.mjs` (KHÔNG xóa dist/_pre/).
// Dùng chính component của trang (src/prerender/staticPages.tsx) nên sửa trang là HTML tĩnh đổi theo.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { DIST, clip, readTemplate, render, write } from './lib/prerender-html.mjs';

/** dist/404.html: Apache trả trang này kèm mã 404 (ErrorDocument trong public/.htaccess). */
function write404(template) {
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, '<title>404 | VibeLab Việt</title>\n    <meta name="robots" content="noindex" />')
    .replace(/\s*<meta\s+name="(description|keywords)"[^>]*>/g, '')
    .replace(/\s*<meta\s+(property="og:|name="twitter:)[^>]*>/g, '')
    .replace(
      '<div id="root"></div>',
      `<div id="root"><main style="max-width:32rem;margin:20vh auto;padding:0 1rem;text-align:center">
      <h1>404</h1>
      <p>Không tìm thấy trang. <a href="/">Về trang chủ</a></p>
      <p lang="en">Page not found. <a href="/en/">Go to the homepage</a></p>
      <p lang="zh-CN">页面未找到。<a href="/zh/">返回首页</a></p>
    </main></div>`
    );
  if (!html.includes('noindex') || !html.includes('<h1>404</h1>')) throw new Error('Không tạo được 404.html');
  fs.writeFileSync(path.join(DIST, '404.html'), html, 'utf8');
}

async function main() {
  const template = readTemplate();
  write404(template);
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
