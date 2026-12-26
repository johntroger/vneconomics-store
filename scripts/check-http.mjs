// Kiểm tra website qua HTTP: trang chính mở được, chuyển hướng đúng, đường dẫn lạ trả 404, tệp JS/CSS/dữ liệu còn đủ.
//   node scripts/check-http.mjs <địa chỉ>                 kiểm một lượt
//   node scripts/check-http.mjs <địa chỉ> --sitemap=all   mở mọi URL trong sitemap (dùng trong CI với bản dựng)
//   node scripts/check-http.mjs <địa chỉ> --sha=<commit>  chờ web chạy đúng bản vừa phát hành rồi mới kiểm
// CI gọi hàm checkSite() trong tests/web.test.mjs; deploy-plesk.yml chạy lệnh này sau khi phát hành.
import { pathToFileURL } from 'node:url';

const SITE = 'https://store.vneconomics.com';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PAGES = ['/', '/tai-nguyen', '/san-pham/ollama', '/danh-muc/am-thanh-va-video', '/san-cong-ty', '/san-cong-ty/fpt-software', '/thi-truong-ai', '/thi-truong-ai/so-sanh', '/huong-dan', '/tieu-chi', '/founder'];
const LANGS = ['', '/en', '/zh'];
const REDIRECTS = [
  ['/tai-nguyen/ollama', '/san-pham/ollama'],
  ['/en/tai-nguyen/ollama', '/en/san-pham/ollama'],
  ['/zh/san-pham/tesseract-ocr', '/zh/san-pham/tesseract'],
  ['/huong-dan/', '/huong-dan'],
  ['/en/san-cong-ty/', '/en/san-cong-ty'],
];
const MISSING = [
  '/khong-ton-tai',
  '/en/khong-ton-tai',
  '/zh/khong-ton-tai/abc',
  '/san-pham/khong-ton-tai',
  '/san-cong-ty/khong-ton-tai',
  '/huong-dan/khong-ton-tai',
  '/wp-login.php',
  '/data/tool/vi/khong-ton-tai.json',
  '/assets/khong-ton-tai.js',
];

/** Trả về danh sách lỗi (rỗng là đạt). */
export async function checkSite(base, { sitemap = 40 } = {}) {
  const errors = [];
  const get = (p) =>
    fetch(base + p, {
      redirect: 'manual',
      headers: { 'user-agent': 'vne-smoke-check' },
      signal: AbortSignal.timeout(20000),
    });
  const run = async (name, fn) => {
    try {
      await fn((ok, msg) => ok || errors.push(`${name}: ${msg}`));
    } catch (err) {
      errors.push(`${name}: ${err.cause?.code || err.message}`);
    }
  };
  const all = async (items, fn, width = 8) => {
    const queue = [...items];
    await Promise.all(
      Array.from({ length: width }, async () => {
        while (queue.length) await fn(queue.shift());
      })
    );
  };

  const assets = new Set();
  await all(
    LANGS.flatMap((l) => PAGES.map((p) => (p === '/' ? `${l}/` : l + p))),
    (p) =>
      run(p, async (expect) => {
        const res = await get(p);
        const html = await res.text();
        expect(res.status === 200, `mã ${res.status}, cần 200`);
        expect(/<h1[\s>]/.test(html), 'HTML không có nội dung (thiếu h1)');
        expect(html.includes(`<link rel="canonical" href="${SITE}${p}"`), 'thẻ canonical sai');
        expect(!/<meta[^>]+noindex/.test(html), 'trang bị gắn noindex');
        expect((res.headers.get('cache-control') || '').includes('no-cache'), 'HTML thiếu Cache-Control: no-cache');
        for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) assets.add(m[1]);
      })
  );
  await run('Tệp JS/CSS', async (expect) => expect(assets.size > 1, 'trang không gọi tệp JS/CSS nào'));
  await all(assets, (p) =>
    run(p, async (expect) => {
      const res = await get(p);
      const type = res.headers.get('content-type') || '';
      await res.arrayBuffer();
      expect(res.status === 200 && /javascript|css/.test(type), `mã ${res.status}, kiểu ${type}`);
    })
  );
  await all(['/data/tool/vi/ollama.json', '/data/tool/zh/ollama.json', '/data/company/en/fpt-software.json'], (p) =>
    run(p, async (expect) => {
      const res = await get(p);
      expect(res.status === 200, `mã ${res.status}, cần 200`);
      JSON.parse(await res.text());
    })
  );
  await all(REDIRECTS, ([from, to]) =>
    run(from, async (expect) => {
      const res = await get(from);
      const loc = res.headers.get('location') || '';
      expect(res.status === 301 && new URL(loc, base).pathname === to, `mã ${res.status} tới "${loc}", cần 301 tới ${to}`);
    })
  );
  await all(MISSING, (p) =>
    run(p, async (expect) => {
      const res = await get(p);
      const html = await res.text();
      expect(res.status === 404, `mã ${res.status}, cần 404`);
      expect(/noindex/.test(html) && /\/assets\//.test(html), 'không phải trang 404 của web');
    })
  );
  await run('/sitemap.xml', async (expect) => {
    const res = await get('/sitemap.xml');
    const urls = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, ''));
    expect(urls.length > 4000, `chỉ có ${urls.length} URL`);
    const step = sitemap === 'all' ? 1 : Math.max(1, Math.floor(urls.length / sitemap));
    await all(
      urls.filter((_, i) => i % step === 0),
      (p) =>
        run(p, async (ok) => {
          const page = await get(p);
          await page.arrayBuffer();
          ok(page.status === 200, `có trong sitemap nhưng trả mã ${page.status}`);
        }),
      sitemap === 'all' ? 32 : 6
    );
  });
  return errors;
}

/** Chờ build-info.txt trên web ghi đúng commit vừa phát hành. */
async function waitForVersion(base, sha, minutes) {
  const end = Date.now() + minutes * 60000;
  let last = '';
  while (Date.now() < end) {
    try {
      const res = await fetch(`${base}/build-info.txt?t=${Date.now()}`, { signal: AbortSignal.timeout(20000) });
      last = `${res.status} ${(await res.text()).slice(0, 200)}`;
      if (res.ok && last.includes(sha)) return;
    } catch (err) {
      last = err.message;
    }
    await sleep(10000);
  }
  throw new Error(`Sau ${minutes} phút web vẫn chưa chạy bản ${sha}. Phản hồi cuối: ${last}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [base, ...flags] = process.argv.slice(2);
  const flag = (n) => flags.find((f) => f.startsWith(`--${n}=`))?.split('=')[1];
  if (!base) throw new Error('Cần địa chỉ web, ví dụ: node scripts/check-http.mjs https://store.vneconomics.com');
  const sha = flag('sha');
  if (sha) {
    await waitForVersion(base, sha, 8);
    console.log(`Web đang chạy bản ${sha}.`);
  }
  // Máy chủ chép tệp trong ít phút nên sau khi phát hành cho phép thử lại vài lần.
  let errors = [];
  for (let attempt = 1; attempt <= (sha ? 6 : 1); attempt++) {
    if (attempt > 1) await sleep(20000);
    errors = await checkSite(base, { sitemap: flag('sitemap') === 'all' ? 'all' : 40 });
    if (!errors.length) break;
    console.log(`Lượt ${attempt}: ${errors.length} lỗi`);
  }
  if (errors.length) {
    console.error(errors.slice(0, 60).join('\n'));
    process.exit(1);
  }
  console.log('Đạt: trang chính, chuyển hướng, 404, tệp JS/CSS, dữ liệu và sitemap đều đúng.');
}
