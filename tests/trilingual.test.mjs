import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import ts from 'typescript';
import { loadCatalogData } from '../scripts/lib/catalog-data.mjs';

const ROOT = process.cwd();

const VN_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;
const CJK_RE = /[\u4e00-\u9fff]/;

function walkStrings(node, pathPrefix = '', out = []) {
  if (typeof node === 'string') {
    out.push({ path: pathPrefix, text: node });
  } else if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i += 1) {
      walkStrings(node[i], `${pathPrefix}[${i}]`, out);
    }
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      walkStrings(v, pathPrefix ? `${pathPrefix}.${k}` : k, out);
    }
  }
  return out;
}

function findPurityIssues(node, lang) {
  const issues = [];
  for (const { path: p, text } of walkStrings(node)) {
    if (lang === 'vi') {
      if (CJK_RE.test(text)) {
        issues.push(`${p}: CJK character found in VI string: ${text.slice(0, 80)}`);
      }
    } else if (lang === 'en') {
      const vn = text.match(VN_RE);
      if (vn) {
        const idx = vn.index ?? 0;
        const snippet = text.slice(Math.max(0, idx - 25), idx + 35).replace(/\s+/g, ' ');
        issues.push(`${p}: Vietnamese diacritic "${vn[0]}" in EN: "...${snippet}..."`);
      }
      if (CJK_RE.test(text)) {
        issues.push(`${p}: CJK character found in EN string: ${text.slice(0, 80)}`);
      }
    } else if (lang === 'zh') {
      const vn = text.match(VN_RE);
      if (vn) {
        const idx = vn.index ?? 0;
        const snippet = text.slice(Math.max(0, idx - 25), idx + 35).replace(/\s+/g, ' ');
        issues.push(`${p}: Vietnamese diacritic "${vn[0]}" in ZH: "...${snippet}..."`);
      }
    }
  }
  return issues;
}

async function importTsModule(relPath) {
  const absPath = path.resolve(ROOT, relPath);
  const res = await build({
    entryPoints: [absPath],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    define: {
      'import.meta.env': JSON.stringify({ BASE_URL: '/' }),
    },
  });
  const code = res.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

function collectFiles(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, exts, out);
    else if (exts.includes(path.extname(entry.name))) out.push(full);
  }
  return out;
}

function extractStaticText(expr) {
  if (!expr) return null;
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) {
    return expr.text;
  }
  if (ts.isTemplateExpression(expr)) {
    let text = expr.head.text;
    for (const span of expr.templateSpans) {
      text += ' ' + span.literal.text;
    }
    return text;
  }
  if (ts.isBinaryExpression(expr) && expr.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const left = extractStaticText(expr.left);
    const right = extractStaticText(expr.right);
    if (left !== null && right !== null) return left + right;
  }
  return null;
}

test('trilingual policy rule and infrastructure wiring exist', () => {
  assert.equal(fs.existsSync(path.resolve(ROOT, '.agents/rules/trilingual-content-policy.md')), true);

  const indexHtml = fs.readFileSync(path.resolve(ROOT, 'index.html'), 'utf8');
  assert.match(indexHtml, /isZh\s*=\s*\/\^\\\/zh/);
  assert.match(indexHtml, /lang\s*=\s*['"]zh-CN['"]|documentElement\.lang\s*=\s*['"]zh-CN['"]/);
  assert.match(indexHtml, /isZh/);

  const mainTsx = fs.readFileSync(path.resolve(ROOT, 'src/main.tsx'), 'utf8');
  assert.match(mainTsx, /preloadRoute/);
  assert.match(mainTsx, /stripLocalePrefix/);

  const appTsx = fs.readFileSync(path.resolve(ROOT, 'src/App.tsx'), 'utf8');
  assert.match(appTsx, /LanguageProvider/);
  assert.match(appTsx, /getRouterBasename/);
  // Dữ liệu EN/ZH của trang phải tải xong trước khi hiển thị (tham số `data` của lazyPage)
  assert.match(appTsx, /resourceIndex\.load\(getLanguage\(\)\)/);
  assert.match(appTsx, /ensureGuidesLocaleLoaded\(getLanguage\(\)\)/);

  const seoTs = fs.readFileSync(path.resolve(ROOT, 'src/utils/useSEO.ts'), 'utf8');
  assert.match(seoTs, /zh-Hans/);
  assert.match(seoTs, /x-default/);

  const htaccess = fs.readFileSync(path.resolve(ROOT, 'public/.htaccess'), 'utf8');
  assert.match(htaccess, /en\|zh/);
});

test('UI locale dictionaries (vi, en, zh) have matching keys and strict purity', async () => {
  const [viMod, enMod, zhMod] = await Promise.all([
    importTsModule('src/core/i18n/locales/vi.ts'),
    importTsModule('src/core/i18n/locales/en.ts'),
    importTsModule('src/core/i18n/locales/zh.ts'),
  ]);

  const viKeys = walkStrings(viMod.vi).map((x) => x.path).sort();
  const enKeys = walkStrings(enMod.en).map((x) => x.path).sort();
  const zhKeys = walkStrings(zhMod.zh).map((x) => x.path).sort();

  assert.deepEqual(enKeys, viKeys, 'EN locale keys must match VI');
  assert.deepEqual(zhKeys, viKeys, 'ZH locale keys must match VI');

  assert.deepEqual(findPurityIssues(viMod.vi, 'vi'), []);
  assert.deepEqual(findPurityIssues(enMod.en, 'en'), []);
  assert.deepEqual(findPurityIssues(zhMod.zh, 'zh'), []);
});

test('Taxonomy dictionaries cover all 15 categories/needs, 10 domains, facets, and pass purity', async () => {
  const tax = await importTsModule('src/core/i18n/taxonomy.ts');
  const catMod = await importTsModule('src/data/categories.ts');
  const { resources, categories } = await loadCatalogData();
  const needs = catMod.needs || [];

  for (const cat of categories) {
    assert.ok(tax.CATEGORY_TRANSLATIONS[cat.slug], `Missing category translation: ${cat.slug}`);
  }
  for (const need of needs) {
    assert.ok(tax.NEED_TRANSLATIONS[need.id], `Missing need translation: ${need.id}`);
  }
  for (const r of resources) {
    assert.ok(
      tax.getCategoryTranslation(r.category),
      `Missing category translation for resource "${r.slug}": ${r.category}`
    );
  }

  const dicts = [
    tax.CATEGORY_TRANSLATIONS,
    tax.NEED_TRANSLATIONS,
    tax.DOMAIN_TRANSLATIONS,
    tax.PLATFORM_TRANSLATIONS,
    tax.LICENSE_TRANSLATIONS,
    tax.ACTIVITY_TRANSLATIONS,
    tax.HARDWARE_TRANSLATIONS,
    tax.SUBTAG_TRANSLATIONS,
    tax.USE_CASE_TRANSLATIONS,
    tax.GITHUB_LANG_SPECIAL_TRANSLATIONS,
    tax.PRESET_TRANSLATIONS,
  ];

  for (const dict of dicts) {
    for (const [key, item] of Object.entries(dict)) {
      if (item.name && item.description) {
        assert.deepEqual(findPurityIssues(item.name.vi, 'vi'), [], `${key}.name.vi`);
        assert.deepEqual(findPurityIssues(item.name.en, 'en'), [], `${key}.name.en`);
        assert.deepEqual(findPurityIssues(item.name.zh, 'zh'), [], `${key}.name.zh`);
        assert.deepEqual(findPurityIssues(item.description.vi, 'vi'), [], `${key}.description.vi`);
        assert.deepEqual(findPurityIssues(item.description.en, 'en'), [], `${key}.description.en`);
        assert.deepEqual(findPurityIssues(item.description.zh, 'zh'), [], `${key}.description.zh`);
      } else {
        assert.deepEqual(findPurityIssues(item.vi, 'vi'), [], `${key}.vi`);
        assert.deepEqual(findPurityIssues(item.en, 'en'), [], `${key}.en`);
        assert.deepEqual(findPurityIssues(item.zh, 'zh'), [], `${key}.zh`);
      }
    }
  }
});

test('All inline tx({ vi, en, zh }) calls in src/ include zh and pass purity', () => {
  const files = collectFiles(path.resolve(ROOT, 'src'), ['.ts', '.tsx']);
  const errors = [];

  for (const file of files) {
    if (file.includes(`${path.sep}core${path.sep}i18n${path.sep}`)) continue;
    const code = fs.readFileSync(file, 'utf8');
    const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
    const rel = path.relative(ROOT, file);

    function visit(node) {
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === 'tx' &&
        node.arguments.length >= 1 &&
        ts.isObjectLiteralExpression(node.arguments[0])
      ) {
        const obj = node.arguments[0];
        const props = new Map();
        for (const prop of obj.properties) {
          if (ts.isPropertyAssignment(prop) && ts.isIdentifier(prop.name)) {
            props.set(prop.name.text, prop.initializer);
          }
        }
        const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
        if (!props.has('vi') || !props.has('en') || !props.has('zh')) {
          errors.push(`${rel}:${line}: tx() call must define vi, en, and zh`);
        } else {
          for (const lang of ['vi', 'en', 'zh']) {
            const text = extractStaticText(props.get(lang));
            if (text !== null) {
              for (const issue of findPurityIssues(text, lang)) {
                errors.push(`${rel}:${line} (${lang}): ${issue}`);
              }
            }
          }
        }
      }
      ts.forEachChild(node, visit);
    }

    visit(sf);
  }

  assert.deepEqual(errors, []);
});

test('Translated data JSON files cover 100% of resources and guides with strict purity', async () => {
  const { resources } = await loadCatalogData();
  const guidesMod = await importTsModule('src/data/guides.ts');
  const guides = guidesMod.guides || [];

  // Ensure Vietnamese source data itself has zero CJK characters
  const viResourceIssues = findPurityIssues(resources, 'vi');
  assert.deepEqual(viResourceIssues.slice(0, 10), [], `CJK leaked in VI resources.ts (${viResourceIssues.length} total)`);
  const viGuideIssues = findPurityIssues(guides, 'vi');
  assert.deepEqual(viGuideIssues.slice(0, 10), [], `CJK leaked in VI guides (${viGuideIssues.length} total)`);

  for (const lang of ['en', 'zh']) {
    const metaPath = path.resolve(ROOT, `src/data/resources.${lang}.json`);
    const contentPath = path.resolve(ROOT, `src/data/resources-content.${lang}.json`);
    const guidesPath = path.resolve(ROOT, `src/data/guides.${lang}.json`);

    assert.equal(fs.existsSync(metaPath), true, `Missing ${metaPath}`);
    assert.equal(fs.existsSync(contentPath), true, `Missing ${contentPath}`);
    assert.equal(fs.existsSync(guidesPath), true, `Missing ${guidesPath}`);

    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    const content = JSON.parse(fs.readFileSync(contentPath, 'utf8'));
    const guideData = JSON.parse(fs.readFileSync(guidesPath, 'utf8'));

    const missingMeta = [];
    const incompleteMeta = [];
    const missingContent = [];

    for (const r of resources) {
      const m = meta[r.slug];
      if (!m) {
        missingMeta.push(r.slug);
      } else {
        for (const field of ['title', 'excerpt', 'requirements', 'license']) {
          if (typeof m[field] !== 'string' || !m[field].trim()) {
            incompleteMeta.push(`${r.slug}.${field}`);
          }
        }
      }
      if (typeof content[r.slug] !== 'string' || !content[r.slug].trim()) {
        missingContent.push(r.slug);
      }
    }

    assert.deepEqual(missingMeta, [], `Missing ${lang} meta slugs`);
    assert.deepEqual(incompleteMeta, [], `Incomplete ${lang} meta fields`);
    assert.deepEqual(missingContent, [], `Missing ${lang} content slugs`);

    for (const g of guides) {
      assert.ok(guideData[g.slug], `Missing ${lang} guide: ${g.slug}`);
    }

    const metaIssues = findPurityIssues(meta, lang);
    assert.deepEqual(metaIssues.slice(0, 20), [], `Purity errors in resources.${lang}.json (${metaIssues.length} total)`);

    const contentIssues = findPurityIssues(content, lang);
    assert.deepEqual(contentIssues.slice(0, 20), [], `Purity errors in resources-content.${lang}.json (${contentIssues.length} total)`);

    const guideIssues = findPurityIssues(guideData, lang);
    assert.deepEqual(guideIssues.slice(0, 20), [], `Purity errors in guides.${lang}.json (${guideIssues.length} total)`);
  }
});

test('EN/ZH guides keep every non-empty field of the Vietnamese original', async () => {
  const { guides } = await importTsModule('src/data/guides.ts');
  const missing = [];
  const compare = (vi, tr, at) => {
    if (Array.isArray(vi)) {
      if (!Array.isArray(tr) || tr.length !== vi.length) missing.push(`${at} (length)`);
      else vi.forEach((item, i) => compare(item, tr[i], `${at}[${i}]`));
    } else if (vi && typeof vi === 'object') {
      for (const key of Object.keys(vi)) compare(vi[key], tr?.[key], `${at}.${key}`);
    } else if (vi && typeof vi === 'string' && !tr) {
      missing.push(at);
    }
  };
  for (const lang of ['en', 'zh']) {
    const dict = JSON.parse(fs.readFileSync(path.resolve(ROOT, `src/data/guides.${lang}.json`), 'utf8'));
    for (const g of guides) {
      for (const [key, value] of Object.entries(dict[g.slug])) {
        if (g[key] !== undefined) compare(g[key], value, `${lang}:${g.slug}.${key}`);
      }
    }
  }
  assert.deepEqual(missing.slice(0, 20), []);
});

test('Vietnam Tech Companies dataset has 1000 unique valid entries and passes strict VI/EN/ZH purity', async () => {
  const [techMod, summaryMod] = await Promise.all([
    importTsModule('src/data/techCompanies.ts'),
    importTsModule('src/data/tech-companies/summary.ts'),
  ]);

  const companies = techMod.techCompanies || [];
  const categories = techMod.techCompanyCategories || [];
  const catSlugs = new Set(categories.map((c) => c.slug));

  assert.equal(companies.length, summaryMod.TECH_COMPANY_COUNT, 'Company count must match TECH_COMPANY_COUNT');
  assert.equal(companies.length, 1000, 'Expected 1000 tech companies');
  assert.equal(categories.length, 10, 'Expected 10 tech company categories');

  for (const cat of categories) {
    assert.deepEqual(findPurityIssues([cat.name, cat.shortName, cat.description], 'vi'), [], `cat.vi ${cat.slug}`);
    assert.deepEqual(findPurityIssues([cat.nameEn, cat.shortNameEn, cat.descriptionEn], 'en'), [], `cat.en ${cat.slug}`);
    assert.deepEqual(findPurityIssues([cat.nameZh, cat.shortNameZh, cat.descriptionZh], 'zh'), [], `cat.zh ${cat.slug}`);
  }

  const seenIds = new Set();
  const seenSlugs = new Set();

  for (const c of companies) {
    assert.equal(seenIds.has(c.id), false, `Duplicate company id: ${c.id}`);
    assert.equal(seenSlugs.has(c.slug), false, `Duplicate company slug: ${c.slug}`);
    seenIds.add(c.id);
    seenSlugs.add(c.slug);

    assert.match(c.officialUrl, /^https:\/\//, `Invalid officialUrl for ${c.slug}`);
    assert.equal(catSlugs.has(c.categorySlug), true, `Unknown categorySlug on ${c.slug}: ${c.categorySlug}`);
    for (const sec of c.secondaryCategories || []) {
      assert.equal(catSlugs.has(sec), true, `Unknown secondaryCategory on ${c.slug}: ${sec}`);
    }

    assert.deepEqual(
      findPurityIssues(
        [c.name, c.tagline, c.excerpt, c.description, c.category, c.headquarters, c.solutions, c.strengths, c.careerOpportunity],
        'vi'
      ),
      [],
      `VI purity failed on ${c.slug}`
    );
    assert.deepEqual(
      findPurityIssues(
        [
          c.nameEn || c.name,
          c.taglineEn,
          c.excerptEn,
          c.descriptionEn,
          c.categoryEn,
          c.headquartersEn,
          c.solutionsEn,
          c.strengthsEn,
          c.careerOpportunityEn,
          c.techDomains,
          c.notableProductsOrClients,
          c.tags,
          c.parentGroup || '',
        ],
        'en'
      ),
      [],
      `EN purity failed on ${c.slug}`
    );
    assert.deepEqual(
      findPurityIssues(
        [
          c.nameZh || c.nameEn || c.name,
          c.taglineZh,
          c.excerptZh,
          c.descriptionZh,
          c.categoryZh,
          c.headquartersZh,
          c.solutionsZh,
          c.strengthsZh,
          c.careerOpportunityZh,
          c.techDomains,
          c.notableProductsOrClients,
          c.tags,
          c.parentGroup || '',
        ],
        'zh'
      ),
      [],
      `ZH purity failed on ${c.slug}`
    );
  }
});
