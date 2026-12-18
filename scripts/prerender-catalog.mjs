// Prerender HTML tĩnh cho mảng Sàn Công Cụ Số sau khi `vite build`.
//
// Vì sao: website là SPA, mọi URL trả về cùng một index.html (title/description
// của trang chủ, #root rỗng). Bot mạng xã hội, Zalo và nhiều AI crawler không chạy
// JavaScript nên không thấy nội dung từng công cụ. Script này sinh sẵn một file HTML
// cho mỗi URL của sàn, có title, description, canonical, Open Graph, JSON-LD và nội
// dung chính trong #root. Khi trình duyệt chạy React, createRoot() thay nội dung đó
// bằng giao diện đầy đủ như cũ.
//
// Đầu ra: dist/_pre/<đường-dẫn>.html, được .htaccess phục vụ cho các URL
// /tai-nguyen, /san-pham/:slug, /danh-muc/:slug, /linh-vuc/:slug.
// Thuộc mảng /tai-nguyen (Claude Code phụ trách).
import fs from 'node:fs';
import path from 'node:path';
import { loadCatalogData } from './lib/catalog-data.mjs';

const SITE = 'https://store.vneconomics.com';
const DIST = path.resolve('dist');
const OUT = path.join(DIST, '_pre');
const OG_IMAGE = `${SITE}/logo.png`;

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const jsonLd = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const clip = (s, n = 160) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length <= n ? t : `${t.slice(0, n - 1).replace(/\s+\S*$/, '')}…`;
};
const shortName = (title) => title.split(':')[0].trim();
const formatDate = (iso) => {
  const [y, m, d] = String(iso || '').split('-');
  return y && m && d ? `${d}/${m}/${y}` : iso || '';
};
const formatStars = (n) => (!n ? '' : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));
const ownerOf = (url) => (String(url).match(/github\.com\/([^/]+)/i) || [])[1] || '';

function breadcrumb(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url })),
  };
}

function render(template, { title, description, canonical, ogType = 'website', schemas = [], body, modified }) {
  let html = template;
  const fullTitle = title.includes('VibeLab Việt') ? title : `${title} | VibeLab Việt`;
  // Bỏ các thẻ SEO mặc định của trang chủ để không bị trùng lặp
  html = html
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta\s+name="(description|keywords)"[^>]*>/g, '')
    .replace(/\s*<meta\s+property="og:[^"]+"[^>]*>/g, '')
    .replace(/\s*<meta\s+name="twitter:[^"]+"[^>]*>/g, '')
    .replace(/\s*<link\s+rel="canonical"[^>]*>/g, '');
  const head = [
    `<title>${esc(fullTitle)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:title" content="${esc(fullTitle)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:site_name" content="VibeLab Việt" />`,
    `<meta property="og:locale" content="vi_VN" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    modified ? `<meta property="article:modified_time" content="${modified}" />` : '',
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(fullTitle)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    // data-dynamic-seo để useSEO() gỡ bỏ khi người dùng chuyển trang trong SPA
    ...schemas.map((s) => jsonLd(s).replace('<script ', '<script data-dynamic-seo="true" ')),
  ]
    .filter(Boolean)
    .join('\n    ');
  html = html.replace(/<meta charset="UTF-8" \/>/i, (m) => `${m}\n    ${head}`);
  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  return html;
}

function write(urlPath, html) {
  const file = path.join(OUT, `${urlPath}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
}

const nav = `<nav aria-label="Điều hướng"><a href="/">Trang chủ</a> · <a href="/tai-nguyen">Sàn công cụ số</a> · <a href="/huong-dan">Hướng dẫn</a> · <a href="/tieu-chi">Tiêu chí biên tập</a></nav>`;
const toolLink = (r) =>
  `<li><a href="/san-pham/${r.slug}">${esc(r.title)}</a>${r.stars ? ` <small>(${formatStars(r.stars)} sao GitHub)</small>` : ''}</li>`;

async function main() {
  const templatePath = path.join(DIST, 'index.html');
  if (!fs.existsSync(templatePath)) throw new Error('Chưa có dist/index.html, hãy chạy vite build trước.');
  const template = fs.readFileSync(templatePath, 'utf8');
  const { resources, categories, DOMAIN_OPTIONS, classifyResourceDomains, shortLicense } = await loadCatalogData();

  fs.rmSync(OUT, { recursive: true, force: true });
  const byStars = [...resources].sort((a, b) => (b.stars || 0) - (a.stars || 0));
  const catSlug = new Map(categories.map((c) => [c.name.toLowerCase(), c.slug]));
  const latest = resources.reduce((m, r) => (r.observed_at > m ? r.observed_at : m), '');
  const total = resources.length.toLocaleString('vi-VN');
  let count = 0;

  // 0. Trang chủ "/" -> dist/_pre/index.html (.htaccess phục vụ cho URL gốc)
  {
    const groups = categories
      .map((c) => ({ c, items: byStars.filter((r) => r.category === c.name) }))
      .filter((g) => g.items.length);
    const domains = DOMAIN_OPTIONS.map((d) => ({
      d,
      count: resources.filter((r) => classifyResourceDomains(r).domains.includes(d.key)).length,
    })).filter((x) => x.count);
    const title = `VibeLab Việt — Thư viện ${total} công cụ số, AI và mã nguồn mở có biên tập`;
    const description = `Tra cứu ${total} công cụ AI, phần mềm mã nguồn mở và công cụ số cho văn phòng, marketing, dữ liệu, nghiên cứu. Tóm tắt tiếng Việt, ghi rõ giấy phép, điều kiện cài đặt và dẫn về kho gốc.`;
    const body = `${nav}<main><h1>Tìm đúng công cụ. Hiểu trước khi dùng.</h1>
<p>${total} công cụ AI và phần mềm mã nguồn mở, mỗi công cụ có tóm tắt tiếng Việt về công dụng, giấy phép, điều kiện cài đặt và link về kho gốc của tác giả.</p>
<form action="/tai-nguyen" method="get" role="search"><label>Tìm công cụ <input type="search" name="q" /></label> <button type="submit">Tìm</button></form>
<section><h2>Chọn theo nhu cầu</h2><ul>${groups
      .map((g) => `<li><a href="/danh-muc/${g.c.slug}">${esc(g.c.name)}</a> (${g.items.length} công cụ): ${esc(g.c.description)} Tiêu biểu: ${g.items.slice(0, 3).map((r) => `<a href="/san-pham/${r.slug}">${esc(shortName(r.title))}</a>`).join(', ')}.</li>`)
      .join('')}</ul></section>
<section><h2>Công cụ theo ngành nghề</h2><ul>${domains.map(({ d, count }) => `<li><a href="/linh-vuc/${d.slug}">${esc(d.name)}</a> (${count} công cụ)</li>`).join('')}</ul></section>
<section><h2>Công cụ nhiều sao GitHub nhất</h2><ul>${byStars.slice(0, 24).map(toolLink).join('')}</ul></section>
<section><h2>VibeLab biên tập mỗi công cụ thế nào</h2><ol><li>Chọn từ nguồn gốc: chỉ đưa vào công cụ có kho mã nguồn hoặc trang chính thức của tác giả.</li><li>Tóm tắt bằng tiếng Việt: công dụng, đối tượng phù hợp, cách cài và giới hạn.</li><li>Ghi rõ điều kiện: giấy phép, nền tảng, phần cứng, chi phí.</li><li>Theo dõi tình trạng: số sao, ngày cập nhật mã lấy từ GitHub.</li></ol><p><a href="/tieu-chi">Đọc tiêu chí biên tập</a> · <a href="/huong-dan">Hướng dẫn thực hành</a></p></section>
</main>`;
    write(
      'index',
      render(template, {
        title,
        description,
        canonical: `${SITE}/`,
        modified: latest,
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'VibeLab Việt',
            alternateName: 'VNEconomics Store',
            url: `${SITE}/`,
            inLanguage: 'vi-VN',
            publisher: { '@type': 'Organization', name: 'VNEconomics', url: 'https://vneconomics.com/' },
            potentialAction: {
              '@type': 'SearchAction',
              target: `${SITE}/tai-nguyen?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'VNEconomics',
            url: 'https://vneconomics.com/',
            logo: OG_IMAGE,
          },
        ],
        body,
      })
    );
    count++;
  }

  // 1. /tai-nguyen
  {
    const groups = categories
      .map((c) => ({ c, items: byStars.filter((r) => r.category === c.name) }))
      .filter((g) => g.items.length);
    const body = `${nav}<main><h1>Sàn Công Cụ Số Có Biên Tập</h1>
<p>Tra cứu ${total} công cụ số, AI tools và phần mềm mã nguồn mở, mỗi công cụ có bài tóm tắt tiếng Việt về công dụng, điều kiện cài đặt, giấy phép và link về kho gốc của tác giả.</p>
${groups
  .map(
    (g) =>
      `<section><h2><a href="/danh-muc/${g.c.slug}">${esc(g.c.name)}</a> (${g.items.length})</h2><p>${esc(g.c.description)}</p><ul>${g.items.map(toolLink).join('')}</ul></section>`
  )
  .join('\n')}
<section><h2>Theo lĩnh vực</h2><ul>${DOMAIN_OPTIONS.map((d) => `<li><a href="/linh-vuc/${d.slug}">${esc(d.name)}</a></li>`).join('')}</ul></section></main>`;
    write(
      'tai-nguyen',
      render(template, {
        title: 'Sàn Công Cụ Số Có Biên Tập — VibeLab Việt',
        description: `Tra cứu ${total} công cụ số, AI tools và phần mềm mã nguồn mở có biên tập tiếng Việt. Lọc theo lĩnh vực, nền tảng, tác vụ, giấy phép và cấu hình máy.`,
        canonical: `${SITE}/tai-nguyen`,
        modified: latest,
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Sàn Công Cụ Số Có Biên Tập — VibeLab Việt',
            url: `${SITE}/tai-nguyen`,
            inLanguage: 'vi-VN',
            dateModified: latest,
            isPartOf: { '@type': 'WebSite', name: 'VibeLab Việt', url: `${SITE}/` },
            mainEntity: { '@type': 'ItemList', numberOfItems: resources.length },
          },
          breadcrumb([
            ['Trang chủ', `${SITE}/`],
            ['Sàn công cụ số', `${SITE}/tai-nguyen`],
          ]),
        ],
        body,
      })
    );
    count++;
  }

  // 2. /san-pham/:slug
  for (const r of resources) {
    const name = shortName(r.title);
    const url = `${SITE}/san-pham/${r.slug}`;
    const cslug = catSlug.get(r.category.toLowerCase());
    const catUrl = cslug ? `${SITE}/danh-muc/${cslug}` : `${SITE}/tai-nguyen`;
    const related = byStars.filter((x) => x.category === r.category && x.id !== r.id).slice(0, 8);
    const faq = [
      [`${name} dùng để làm gì?`, `${r.excerpt} Mục đích chính: ${r.need}.`],
      ['Điều kiện và môi trường cài đặt như thế nào?', r.requirements || 'Xem README trong kho mã nguồn của tác giả.'],
      ['Giấy phép và chi phí sử dụng?', r.license || 'Xem tệp LICENSE trong kho mã nguồn của tác giả.'],
    ];
    const body = `${nav}<main><article>
<p><a href="/">Trang chủ</a> › <a href="/tai-nguyen">Sàn công cụ</a> › <a href="${catUrl.replace(SITE, '')}">${esc(r.category)}</a></p>
<h1>${esc(r.title)}</h1>
<p>${esc(r.excerpt)}</p>
<ul><li>Nhu cầu: ${esc(r.need)}</li><li>Giấy phép: ${esc(shortLicense(r.license))}</li>${r.stars ? `<li>${formatStars(r.stars)} sao GitHub (đối chiếu ${formatDate(r.observed_at)})</li>` : ''}<li>Mã nguồn: <a href="${esc(r.source_url)}" rel="noopener">${esc(r.source_url)}</a></li></ul>
${r.requirements ? `<p><strong>Điều kiện cài đặt:</strong> ${esc(r.requirements)}</p>` : ''}
<section>${r.content || ''}</section>
<section><h2>Câu hỏi thường gặp</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
${related.length ? `<section><h2>Công cụ cùng danh mục</h2><ul>${related.map(toolLink).join('')}</ul></section>` : ''}
</article></main>`;
    write(
      `san-pham/${r.slug}`,
      render(template, {
        title: `${name}: công dụng, cài đặt, giấy phép`,
        description: clip(r.excerpt),
        canonical: url,
        ogType: 'article',
        modified: r.observed_at,
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: r.title,
            description: r.excerpt,
            url,
            applicationCategory: r.category,
            operatingSystem: r.requirements || 'Windows, macOS, Linux',
            license: r.license,
            sameAs: r.source_url,
            dateModified: r.observed_at,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'VND' },
            author: { '@type': 'Organization', name: ownerOf(r.source_url) || 'Tác giả mã nguồn mở', url: r.source_url },
          },
          breadcrumb([
            ['Trang chủ', `${SITE}/`],
            [r.category, catUrl],
            [r.title, url],
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
          },
        ],
        body,
      })
    );
    count++;
  }

  // 3. /danh-muc/:slug
  for (const c of categories) {
    const items = byStars.filter((r) => r.category === c.name);
    const url = `${SITE}/danh-muc/${c.slug}`;
    const mod = items.reduce((m, r) => (r.observed_at > m ? r.observed_at : m), '');
    const body = `${nav}<main><p><a href="/">Trang chủ</a> › <a href="/tai-nguyen">Sàn công cụ</a></p><h1>${esc(c.name)}</h1><p>${esc(c.description)}</p><p>${items.length} công cụ tuyển chọn, sắp xếp theo số sao GitHub.</p><ul>${items.map(toolLink).join('')}</ul></main>`;
    write(
      `danh-muc/${c.slug}`,
      render(template, {
        title: `${c.name}: ${items.length} công cụ số tuyển chọn`,
        description: clip(`${c.description} ${items.length} công cụ có biên tập tiếng Việt tại VibeLab Việt.`),
        canonical: url,
        modified: mod,
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: c.name,
            description: c.description,
            url,
            dateModified: mod,
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: items.length,
              itemListElement: items.slice(0, 50).map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/san-pham/${r.slug}`, name: r.title })),
            },
          },
          breadcrumb([
            ['Trang chủ', `${SITE}/`],
            ['Sàn công cụ số', `${SITE}/tai-nguyen`],
            [c.name, url],
          ]),
        ],
        body,
      })
    );
    count++;
  }

  // 4. /linh-vuc/:slug
  const domainsOf = new Map(resources.map((r) => [r.id, classifyResourceDomains(r).domains]));
  for (const d of DOMAIN_OPTIONS) {
    const items = byStars.filter((r) => domainsOf.get(r.id).includes(d.key));
    const url = `${SITE}/linh-vuc/${d.slug}`;
    const mod = items.reduce((m, r) => (r.observed_at > m ? r.observed_at : m), '');
    const body = `${nav}<main><p><a href="/">Trang chủ</a> › <a href="/tai-nguyen">Sàn công cụ</a></p><h1>Công cụ mã nguồn mở cho ${esc(d.name)}</h1><p>${esc(d.description)}</p><p>${items.length} công cụ phù hợp.</p><ul>${items.map(toolLink).join('')}</ul></main>`;
    write(
      `linh-vuc/${d.slug}`,
      render(template, {
        title: `Công cụ mã nguồn mở ngành ${d.name}`,
        description: clip(d.description),
        canonical: url,
        modified: mod,
        schemas: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: `Công cụ cho ${d.name}`,
            description: d.description,
            url,
            dateModified: mod,
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: items.length,
              itemListElement: items.slice(0, 50).map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/san-pham/${r.slug}`, name: r.title })),
            },
          },
          breadcrumb([
            ['Trang chủ', `${SITE}/`],
            ['Sàn công cụ số', `${SITE}/tai-nguyen`],
            [d.name, url],
          ]),
        ],
        body,
      })
    );
    count++;
  }

  console.log(`Prerender: đã tạo ${count} trang HTML tĩnh trong dist/_pre/`);
}

main().catch((err) => {
  console.error('Lỗi prerender:', err);
  process.exit(1);
});
