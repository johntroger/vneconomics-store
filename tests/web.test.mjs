// Kiểm tra bản dựng dist/ bằng Apache thật (đúng public/.htaccess) và trình duyệt thật.
// Chạy: npm run build && npm run test:web  (cần apache2 và Google Chrome; CI pr-fast.yml có sẵn)
// Dùng trình duyệt khác: CHROME_PATH=/đường/dẫn/chromium npm run test:web
import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { chromium } from 'playwright-core';
import { checkSite } from '../scripts/check-http.mjs';
import { serveDist } from '../scripts/serve-dist.mjs';

let server;
let browser;
let base;

before(async () => {
  server = await serveDist(Number(process.env.PORT) || 4185);
  base = server.base;
  browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }
  );
});
after(async () => {
  await browser?.close();
  await server?.stop();
});

/** Mở một tab riêng, chặn mọi địa chỉ ngoài; cuối bài kiểm tra không được có lỗi JavaScript. */
async function withPage(fn, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  context.setDefaultTimeout(10000);
  const external = [];
  await context.route(
    (url) => !url.href.startsWith(base),
    (route) => {
      external.push(route.request().url());
      return route.abort();
    }
  );
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await fn(page, { context, external });
    assert.deepEqual(errors, [], 'trang có lỗi JavaScript');
  } finally {
    await context.close();
  }
}

/** Chờ tới khi điều kiện đúng, thay cho việc ngủ một khoảng cố định. */
async function until(check, message, timeout = 8000) {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    last = await check();
    if (last) return last;
    await new Promise((r) => setTimeout(r, 50));
  }
  assert.fail(message);
}
const scrollY = (page) => page.evaluate(() => Math.round(window.scrollY));
const scrollTo = async (page, top) => {
  await page.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), top);
  await until(async () => Math.abs((await scrollY(page)) - top) < 3, `không cuộn được tới ${top}`);
};
const nearY = (page, top, message) => until(async () => Math.abs((await scrollY(page)) - top) < 5, message);
const catalogBox = (page) => page.getByPlaceholder(/Tìm theo tên công cụ/);
const openCatalog = async (page) => {
  await page.goto(`${base}/tai-nguyen`);
  await page.locator('article').first().waitFor();
};

describe('Web chạy trên Apache', { concurrency: 4 }, () => {
  test('mọi URL trong sitemap mở được, chuyển hướng và mã 404 đúng', async () => {
    assert.deepEqual(await checkSite(base, { sitemap: 'all' }), []);
  });

  test('trang không tồn tại hiện đúng ngôn ngữ', () =>
    withPage(async (page) => {
      for (const [path, text] of [
        ['/khong-ton-tai', 'Không tìm thấy trang'],
        ['/en/khong-ton-tai', 'Page not found'],
        ['/zh/khong-ton-tai', '未找到页面'],
      ]) {
        const res = await page.goto(base + path);
        assert.equal(res.status(), 404);
        await page.getByRole('heading', { name: text }).waitFor();
      }
      await page.goto(`${base}/san-pham/khong-ton-tai`);
      await page.getByText(/Không tìm thấy sản phẩm/).first().waitFor();
    }));

  test('gõ ô tìm kiếm của sàn không mất chữ, xóa bộ lọc xóa cả ô', () =>
    withPage(async (page, { context }) => {
      await openCatalog(page);
      const cdp = await context.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await catalogBox(page).click();
      await catalogBox(page).pressSequentially('ghi chu offline', { delay: 60 });
      await page.waitForURL(/q=ghi\+chu\+offline$/);
      assert.equal(await catalogBox(page).inputValue(), 'ghi chu offline');
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      await page.locator('button[title="Xóa từ khóa"]').click();
      await page.waitForURL((u) => !u.search.includes('q='));
      assert.equal(await catalogBox(page).inputValue(), '');
    }));

  test('lọc giữ chỗ đang xem, mở chi tiết về đầu trang, quay lại đúng chỗ cũ', () =>
    withPage(async (page) => {
      await openCatalog(page);
      await scrollTo(page, 900);
      await page.evaluate(() =>
        [...document.querySelectorAll('aside button, aside label')].find((e) => /Docker/i.test(e.textContent)).click()
      );
      await page.waitForURL(/plat=docker/);
      await nearY(page, 900, 'bấm bộ lọc làm nhảy trang');
      await scrollTo(page, 1000);
      await page.evaluate(() => document.querySelectorAll('article a')[14].click());
      await page.waitForURL(/\/san-pham\//);
      await nearY(page, 0, 'trang chi tiết không mở từ đầu');
      await page.goBack();
      await page.waitForURL(/plat=docker/);
      await nearY(page, 1000, 'nút Quay lại không về chỗ cũ');
    }));

  test('tìm ở đầu trang và chuyển trang kết quả', () =>
    withPage(async (page) => {
      await openCatalog(page);
      const box = page.locator('header form input:visible').first();
      await box.fill('pdf');
      await box.press('Enter');
      await page.waitForURL(/q=pdf/);
      await until(async () => (await catalogBox(page).inputValue()) === 'pdf', 'ô tìm kiếm của sàn không đồng bộ');
      await page.goto(`${base}/tai-nguyen`);
      const nav = page.locator('nav[aria-label="Phân trang kết quả"] button');
      await nav.last().click();
      await page.waitForURL(/page=2/);
      await until(async () => (await scrollY(page)) < 1000, 'chuyển trang không về đầu kết quả');
    }));

  for (const [path, query] of [
    ['/', 'pdf'],
    ['/en/', 'pdf'],
    ['/zh/', '笔记'],
  ]) {
    test(`gợi ý tìm kiếm ở trang chủ ${path}`, () =>
      withPage(async (page, { external }) => {
        await page.goto(base + path);
        const box = page.locator('#home-search');
        await box.click();
        await box.fill(query);
        await until(async () => (await page.locator('#home-search-list li').count()) > 3, 'không có gợi ý');
        await box.press('ArrowDown');
        await box.press('Enter');
        await page.waitForURL(/\/san-pham\//);
        await page.locator('h1').first().waitFor();
        if (path === '/zh/') {
          assert.deepEqual(external.filter((u) => /google|gstatic/.test(u)), [], 'bản tiếng Trung không được gọi Google');
        }
      }));
  }

  test('Ctrl+K tìm được công ty và mở kết quả', () =>
    withPage(async (page) => {
      await page.goto(`${base}/huong-dan`);
      await page.locator('h1').first().waitFor();
      const dialog = page.locator('div.fixed.inset-0');
      await until(async () => {
        await page.keyboard.press('Control+k');
        return dialog.waitFor({ timeout: 500 }).then(() => true, () => false);
      }, 'Ctrl+K không mở hộp tìm kiếm');
      await page.keyboard.type('fpt');
      await dialog.locator('.cursor-pointer', { hasText: /fpt/i }).first().click();
      await page.waitForURL(/san-cong-ty\/|san-pham\/|huong-dan\/./);
    }));

  test('sàn công ty: tìm, mở chi tiết, quay lại giữ từ khóa', () =>
    withPage(async (page) => {
      await page.goto(`${base}/san-cong-ty`);
      await page.locator('article').first().waitFor();
      await page.locator('main input[type=text], main input[type=search]').first().fill('ngan hang');
      await page.waitForURL(/q=ngan/);
      await page.locator('article a').first().click();
      await page.waitForURL(/san-cong-ty\/./);
      await page.goBack();
      await page.waitForURL(/q=ngan/);
    }));

  test('mất mạng khi mở trang chi tiết thì bấm Thử lại được', () =>
    withPage(async (page, { context }) => {
      let offline = true;
      await context.route('**/data/company/**', (r) => (offline ? r.abort() : r.continue()));
      await page.goto(`${base}/san-cong-ty/fpt-software`);
      const retry = page.getByRole('button', { name: 'Thử lại' });
      await retry.waitFor();
      offline = false;
      await retry.click();
      await page.getByRole('heading', { level: 1, name: /FPT/ }).waitFor();
    }));

  test('hướng dẫn mở được ở cả ba ngôn ngữ', () =>
    withPage(async (page) => {
      for (const l of ['', '/en', '/zh']) {
        await page.goto(`${base}${l}/huong-dan/cua-hang-online-voi-antigravity-2`);
        await page.locator('h1').first().waitFor();
        // Sau khi React thay HTML tĩnh, nội dung vẫn phải còn
        await page.waitForLoadState('networkidle');
        assert.equal(await page.locator('h1').count(), 1);
      }
    }));

  test('không tràn ngang trên điện thoại', () =>
    withPage(
      async (page) => {
        for (const path of ['/', '/en/', '/zh/', '/tai-nguyen', '/san-pham/ollama', '/san-cong-ty', '/huong-dan']) {
          await page.goto(base + path);
          await page.locator('h1').first().waitFor();
          const extra = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth
          );
          assert.ok(extra <= 0, `${path} rộng hơn màn hình ${extra}px`);
        }
      },
      { viewport: { width: 390, height: 844 } }
    ));

  test('mở trang không tải Firebase, chỉ tải khi cuộn tới phần đánh giá', () =>
    withPage(async (page) => {
      const firebase = [];
      page.on('request', (r) => /vendor-firebase/.test(r.url()) && firebase.push(r.url()));
      await page.goto(`${base}/san-pham/ollama`);
      await page.waitForLoadState('networkidle');
      assert.equal(firebase.length, 0);
      await until(async () => {
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
        return firebase.length > 0;
      }, 'cuộn tới cuối mà phần đánh giá không tải');
    }));
});
