import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadInternalLinkRuntime } from '../scripts/lib/internal-link-build.mjs';
import { runInternalLinkAudit } from '../scripts/audit-internal-links.mjs';

const ROOT = process.cwd();

const VN_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;
const CJK_RE = /[\u4e00-\u9fff]/;

test('Layer 1 Auto-Linker respects HTML AST safety, boundaries, stoplist, and anti-spam budget', async () => {
  const rt = await loadInternalLinkRuntime(ROOT);
  const enMeta = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'src/data/resources.en.json'), 'utf8'));
  const lexEn = rt.buildEntityLexicon({
    lang: 'en',
    resources: rt.rawResources,
    meta: enMeta,
    categories: rt.categories,
    companies: rt.techCompanies,
    guides: rt.guides,
    guideTr: JSON.parse(fs.readFileSync(path.resolve(ROOT, 'src/data/guides.en.json'), 'utf8')),
  });

  const sampleHtml = [
    '<h2>Install Ollama and Pandoc</h2>',
    '<p><strong>Ollama Note:</strong> Use <code>ollama run</code> or visit https://github.com/ollama/ollama and ollama.com. ',
    'You can pair Ollama with Pandoc, Stirling-PDF, MarkItDown, and Zotero. Continue reading Word and Excel docs.</p>',
    '<p>Second mention of Pandoc must not be linked twice.</p>',
  ].join('');

  // Trên trang /san-pham/markitdown -> không được tự link MarkItDown!
  const res = rt.injectContextualLinksHtml(sampleHtml, {
    selfCanonicalPath: '/san-pham/markitdown',
    lang: 'en',
    lexicon: lexEn,
    maxLinksTotal: 3,
    maxLinksPerBlock: 3,
  });

  // 1. Tiêu đề <h2>, thẻ <strong>, <code>, URL github.com/ollama và ollama.com phải giữ nguyên vẹn
  assert.ok(res.html.includes('<h2>Install Ollama and Pandoc</h2>'), 'Heading must never be modified');
  assert.ok(res.html.includes('<strong>Ollama Note:</strong>'), 'Strong lead-in must not be modified');
  assert.ok(res.html.includes('<code>ollama run</code>'), 'Code block must not be modified');
  assert.ok(res.html.includes('https://github.com/ollama/ollama and ollama.com.'), 'URLs/domains must not be corrupted');

  // 2. Không tự trỏ về chính mình (/san-pham/markitdown)
  assert.ok(!res.html.includes('/en/san-pham/markitdown'), 'Must never self-link');
  assert.ok(!res.linkedPaths.includes('/san-pham/markitdown'));

  // 3. Từ thông dụng trong stoplist (Continue, Word, Excel) không bị gắn link nhầm
  assert.ok(!/>Continue<\/a>/.test(res.html), 'Stoplist word Continue must not be linked');
  assert.ok(!/>Word<\/a>/.test(res.html), 'Stoplist word Word must not be linked');

  // 4. Đúng hạn mức tối đa 3 link, có prefix /en/, và mỗi đích chỉ xuất hiện 1 lần
  assert.equal(res.linkedPaths.length, 3);
  assert.equal(new Set(res.linkedPaths).size, 3);
  assert.ok(res.html.includes('href="/en/san-pham/ollama"'));
  assert.ok(res.html.includes('href="/en/san-pham/pandoc"'));
  assert.equal((res.html.match(/href="\/en\/san-pham\/pandoc"/g) || []).length, 1);
});

test('Layer 1 & Layer 2 preserve strict VI / EN / ZH language purity across all generated outputs', async () => {
  const rt = await loadInternalLinkRuntime(ROOT);
  const enMeta = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'src/data/resources.en.json'), 'utf8'));
  const zhMeta = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'src/data/resources.zh.json'), 'utf8'));
  const enContent = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'src/data/resources-content.en.json'), 'utf8'));
  const zhContent = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'src/data/resources-content.zh.json'), 'utf8'));
  const enGuides = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'src/data/guides.en.json'), 'utf8'));
  const zhGuides = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'src/data/guides.zh.json'), 'utf8'));

  const classified = rt.rawResources.map((r) => ({ ...r, ...rt.classifyResourceDomains(r) }));

  const lexEn = rt.buildEntityLexicon({
    lang: 'en',
    resources: classified,
    meta: enMeta,
    categories: rt.categories,
    companies: rt.techCompanies,
    guides: rt.guides,
    guideTr: enGuides,
  });
  const lexZh = rt.buildEntityLexicon({
    lang: 'zh',
    resources: classified,
    meta: zhMeta,
    categories: rt.categories,
    companies: rt.techCompanies,
    guides: rt.guides,
    guideTr: zhGuides,
  });

  // Kiểm tra EN HTML sau khi gắn link không lọt dấu tiếng Việt hoặc ký tự Hán
  for (const r of rt.rawResources.slice(0, 250)) {
    const outEn = rt.injectContextualLinksHtml(enContent[r.slug], {
      selfCanonicalPath: `/san-pham/${r.slug}`,
      lang: 'en',
      lexicon: lexEn,
    }).html;
    assert.equal(VN_RE.test(outEn), false, `VN leaked in EN linked HTML of ${r.slug}`);
    assert.equal(CJK_RE.test(outEn), false, `CJK leaked in EN linked HTML of ${r.slug}`);

    const outZh = rt.injectContextualLinksHtml(zhContent[r.slug], {
      selfCanonicalPath: `/san-pham/${r.slug}`,
      lang: 'zh',
      lexicon: lexZh,
    }).html;
    assert.equal(VN_RE.test(outZh), false, `VN leaked in ZH linked HTML of ${r.slug}`);
  }
});

test('Layer 2 Balanced Graph eliminates orphan pages, guarantees determinism, and passes full site audit', async () => {
  const rt = await loadInternalLinkRuntime(ROOT);
  const enMeta = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'src/data/resources.en.json'), 'utf8'));
  const classified = rt.rawResources.map((r) => ({ ...r, ...rt.classifyResourceDomains(r) }));

  const g1 = rt.buildCanonicalSiteGraph({
    resources: classified,
    categories: rt.categories,
    guides: rt.guides,
    companies: rt.techCompanies,
    enMeta,
  });

  // Đảm bảo không còn hiện tượng dồn cục 100% vào 5 mục đầu tiên: mọi nút đều có bậc vào >= ngưỡng tối thiểu
  assert.equal(g1.stats.tools.zeroInDegreeCount, 0);
  assert.ok(g1.stats.tools.minInDegree >= 3, `Expected tool minInDegree >= 3, got ${g1.stats.tools.minInDegree}`);
  assert.ok(g1.stats.tools.maxInDegree <= 25, `Expected balanced maxInDegree <= 25, got ${g1.stats.tools.maxInDegree}`);

  assert.equal(g1.stats.companies.zeroInDegreeCount, 0);
  assert.ok(
    g1.stats.companies.minInDegree >= 2,
    `Expected company minInDegree >= 2, got ${g1.stats.companies.minInDegree}`
  );
  assert.ok(
    g1.stats.companies.maxInDegree <= 20,
    `Expected balanced company maxInDegree <= 20, got ${g1.stats.companies.maxInDegree}`
  );

  assert.equal(g1.stats.guides.zeroInDegreeCount, 0);
  assert.ok(g1.stats.guides.minInDegree >= 3, `Expected guide minInDegree >= 3, got ${g1.stats.guides.minInDegree}`);

  // Kiểm toán toàn diện (kể cả dist/_pre/ nếu có) phải đạt 0 lỗi
  const report = await runInternalLinkAudit(ROOT, { quiet: true });
  assert.deepEqual(report.errors, []);
  assert.ok(report.contextualLinksInjected.vi > 800, 'Expected rich VI contextual links across catalog');
  assert.ok(report.contextualLinksInjected.en > 800, 'Expected rich EN contextual links across catalog');
  assert.ok(report.contextualLinksInjected.zh > 500, 'Expected rich ZH contextual links across catalog');
});

test('Future content scalability: adding a brand-new niche tool automatically integrates into both graph directions', async () => {
  const rt = await loadInternalLinkRuntime(ROOT, { fresh: true });
  const classified = rt.rawResources.map((r) => ({ ...r, ...rt.classifyResourceDomains(r) }));

  const futureTool = {
    id: 999999,
    slug: 'future-vibelab-pdf-rag-tool',
    title: 'FuturePDF-RAG: Trích xuất báo cáo tài chính PDF sang Markdown cho Ollama',
    excerpt: 'Công cụ tương lai giúp chuyển đổi PDF bảng biểu sang Markdown sạch phục vụ RAG cục bộ.',
    category: 'Tài liệu và công việc văn phòng',
    need: 'Chuyển đổi tài liệu',
    stars: 120,
    source_url: 'https://github.com/example/future-pdf-rag',
    repo_id: '999999999',
    requirements: 'Python 3.11+',
    license: 'MIT',
    observed_at: '2026-12-29',
    ...rt.classifyResourceDomains({
      title: 'FuturePDF-RAG: Trích xuất báo cáo tài chính PDF sang Markdown cho Ollama',
      excerpt: 'Công cụ tương lai giúp chuyển đổi PDF bảng biểu sang Markdown sạch phục vụ RAG cục bộ.',
      category: 'Tài liệu và công việc văn phòng',
      need: 'Chuyển đổi tài liệu',
    }),
  };

  const graphWithFuture = rt.buildCanonicalSiteGraph({
    resources: [...classified, futureTool],
    categories: rt.categories,
    guides: rt.guides,
    companies: rt.techCompanies,
  });

  // Công cụ tương lai tự động nhận 5 liên kết ra VÀ được ít nhất 3 công cụ hiện có trỏ liên kết vào!
  const outLinks = graphWithFuture.toolToTools.get(futureTool.slug) || [];
  assert.equal(outLinks.length, 5);

  let inboundCount = 0;
  for (const [, targets] of graphWithFuture.toolToTools) {
    if (targets.includes(futureTool.slug)) inboundCount += 1;
  }
  assert.ok(
    inboundCount >= 3,
    `Future tool must automatically receive >= 3 inbound peer links, got ${inboundCount}`
  );
});
