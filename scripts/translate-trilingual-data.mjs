#!/usr/bin/env node
/**
 * Batch Trilingual Translator for VneconomicsStore (VI -> EN & ZH)
 * Usage:
 *   node scripts/translate-trilingual-data.mjs [--target=all|resources-meta|resources-content|guides] [--lang=all|en|zh] [--concurrency=6] [--limit=0]
 *
 * Outputs:
 *   - src/data/resources.en.json
 *   - src/data/resources.zh.json
 *   - src/data/resources-content.en.json
 *   - src/data/resources-content.zh.json
 *   - src/data/guides.en.json
 *   - src/data/guides.zh.json
 *
 * Resume-safe: saves incrementally after every completed batch and enforces strict Language Purity:
 *   - EN: zero Vietnamese diacritics, zero CJK characters.
 *   - ZH: Simplified Chinese with zero Vietnamese diacritics.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { loadCatalogData } from './lib/catalog-data.mjs';

function loadEnvFallback() {
  const candidates = [
    path.resolve('.env'),
    path.resolve('.env.local'),
    'C:\\Projects\\VNEconomics\\.env',
  ];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (k && !(k in process.env)) process.env[k] = v;
    }
  }
}

loadEnvFallback();

const API_KEY = process.env.GEMINI_API_KEY || '';
const RAW_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const MODEL = RAW_MODEL === 'gemini-2.5-flash' ? 'gemini-3.5-flash-lite' : RAW_MODEL;

if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY in environment or .env');
  process.exit(1);
}

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? 'true'];
  })
);

const TARGET = args.target || 'all';
const LANG_ARG = args.lang || 'all';
const CONCURRENCY = Math.max(1, Math.min(12, Number(args.concurrency || 6)));
const LIMIT = Number(args.limit || 0);

const TARGET_LANGS = LANG_ARG === 'all' ? ['en', 'zh'] : [LANG_ARG];

const VN_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;
const CJK_RE = /[\u4e00-\u9fff]/;

const GLOSSARY = JSON.parse(
  fs.readFileSync(path.resolve('scripts/trilingual-glossary.json'), 'utf8')
);

function collectStrings(node, out = []) {
  if (typeof node === 'string') out.push(node);
  else if (Array.isArray(node)) for (const x of node) collectStrings(x, out);
  else if (node && typeof node === 'object') {
    for (const v of Object.values(node)) collectStrings(v, out);
  }
  return out;
}

function sanitizeValue(node, lang) {
  if (typeof node === 'string') {
    let s = node
      .replace(/VibeLab Việt/g, 'VibeLab Viet')
      .replace(/Numérique/g, 'Numerique')
      .replace(/numérique/g, 'numerique')
      .replace(/Bézier/g, 'Bezier')
      .replace(/bézier/g, 'bezier')
      .replace(/Café/g, 'Cafe')
      .replace(/café/g, 'cafe')
      .replace(/Résumé/g, 'Resume')
      .replace(/résumé/g, 'resume')
      .replace(/naïve/g, 'naive')
      .replace(/Pokémon/g, 'Pokemon');
    if (lang === 'en') {
      s = s.replace(/ThS\.\s*Trần Thanh Tùng/g, 'Tran Thanh Tung, MBA');
      s = s.replace(/Trần Thanh Tùng/g, 'Tran Thanh Tung');
      s = s.replace(/Mộc Café/g, 'Moc Cafe').replace(/Mộc Studio/g, 'Moc Studio');
      // Remove accidental trailing zero-width chars
      s = s.replace(/\u200b/g, '');
    } else if (lang === 'zh') {
      s = s.replace(/ThS\.\s*Trần Thanh Tùng/g, '陈清松 (Tran Thanh Tung)');
      s = s.replace(/Trần Thanh Tùng/g, '陈清松 (Tran Thanh Tung)');
      s = s.replace(/Mộc Café/g, 'Moc Cafe').replace(/Mộc Studio/g, 'Moc Studio');
    }
    return s;
  }
  if (Array.isArray(node)) return node.map((x) => sanitizeValue(x, lang));
  if (node && typeof node === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(node)) out[k] = sanitizeValue(v, lang);
    return out;
  }
  return node;
}

function isPurityValid(value, lang, requireCjk = false) {
  const texts = collectStrings(value);
  if (texts.length === 0) return false;
  const joined = texts.join(' ');
  if (VN_RE.test(joined)) return false;
  if (lang === 'en' && CJK_RE.test(joined)) return false;
  if (lang === 'zh' && requireCjk && !CJK_RE.test(joined)) return false;
  return true;
}

function findPurityIssue(value, lang) {
  const texts = collectStrings(value);
  const joined = texts.join(' ');
  const vnMatch = joined.match(VN_RE);
  if (vnMatch) return `contains Vietnamese char "${vnMatch[0]}"`;
  if (lang === 'en') {
    const cjkMatch = joined.match(CJK_RE);
    if (cjkMatch) return `contains CJK char "${cjkMatch[0]}"`;
  }
  return null;
}

function parseJsonSafe(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    let cleaned = String(raw || '').trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    }
    let out = '';
    let inString = false;
    let escaped = false;
    for (let i = 0; i < cleaned.length; i += 1) {
      const ch = cleaned[i];
      if (!inString) {
        if (ch === '"') inString = true;
        out += ch;
        continue;
      }
      if (escaped) {
        out += ch;
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        out += ch;
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = false;
        out += ch;
        continue;
      }
      const code = ch.charCodeAt(0);
      if (ch === '\n') out += '\\n';
      else if (ch === '\r') out += '\\r';
      else if (ch === '\t') out += '\\t';
      else if (code < 0x20) out += ' ';
      else out += ch;
    }
    return JSON.parse(out);
  }
}

async function callGeminiJson(prompt, temperature = 0.15) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(API_KEY)}`;
  let lastErr = null;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 90000);
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature,
          },
        }),
      });
      clearTimeout(timeout);
      if (!res.ok) {
        const bodyText = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}: ${bodyText.slice(0, 200)}`);
      }
      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!raw) throw new Error('Empty response text from Gemini');
      return parseJsonSafe(raw);
    } catch (err) {
      lastErr = err;
      const waitMs = Math.min(20000, 1200 * attempt * attempt);
      if (attempt < 5) {
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
  }
  throw lastErr;
}

function buildInstructionHeader(lang, extraRules = []) {
  const langName =
    lang === 'en'
      ? 'natural, publication-grade English'
      : 'natural, accurate Simplified Chinese (简体中文) for Mainland China readers';
  const purityRules =
    lang === 'en'
      ? [
          '1. Output MUST be 100% pure English ONLY — ZERO Vietnamese words or Vietnamese diacritics (never use đ/Đ or accented Vietnamese letters).',
          '2. Output MUST contain ZERO Chinese/CJK characters.',
          '3. Replace any Vietnamese currency or proper names cleanly (e.g., 300.000đ -> 300,000 VND or $12, Nguyễn Văn Thử -> Alex Tester, VibeLab Việt -> VibeLab Viet, Trần Thanh Tùng -> Tran Thanh Tung).',
        ]
      : [
          '1. Output MUST be Simplified Chinese (简体中文) with ZERO Vietnamese diacritics (never use đ/Đ or any Vietnamese accented letter).',
          '2. Keep English technical acronyms, brand names, CLI commands, URLs, code tokens, and GitHub repo names in English (e.g., AI, LLM, RAG, MCP, Docker, CLI, Git, Node.js, VibeLab Viet).',
          '3. Replace Vietnamese sample names/places cleanly without Vietnamese diacritics (e.g., Nguyễn Văn Thử -> 测试用户, Mộc Café -> Moc Cafe, Trần Thanh Tùng -> 陈清松).',
        ];
  return [
    `Translate the following Vietnamese JSON payload into ${langName}.`,
    'MANDATORY GLOSSARY:',
    JSON.stringify(GLOSSARY[lang]),
    'STRICT RULES:',
    ...purityRules,
    '4. Preserve the exact JSON structure, all object keys, array lengths, placeholders like [MSSV], [PROJECT_NAME], [PROJECT_DIR], HTML tags, and URLs.',
    '5. Use plain ASCII spelling for European/French loanwords or brand names (e.g., Numerique, Bezier, Cafe, resume) — NEVER emit any accented Latin letter.',
    '6. Return valid JSON only.',
    ...extraRules,
  ].join('\n');
}

async function runPool(items, concurrency, worker) {
  let idx = 0;
  async function next() {
    while (idx < items.length) {
      const i = idx++;
      await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, next));
}

function readJsonSafe(filePath, fallback = {}) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJsonSafe(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
}

async function loadGuidesData() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-guides-'));
  const entry = path.join(tmpDir, 'entry.ts');
  const out = path.join(tmpDir, 'guides.mjs');
  fs.writeFileSync(
    entry,
    `export { guides } from ${JSON.stringify(path.resolve('src/data/guides.ts'))};\n`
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
    const mod = await import(pathToFileURL(out).href);
    return mod.guides;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function translateResourcesMeta(resources, lang) {
  const outPath = path.resolve(`src/data/resources.${lang}.json`);
  const existing = readJsonSafe(outPath, {});
  const pending = resources.filter((r) => {
    const cur = existing[r.slug];
    if (!cur || !cur.title || !cur.excerpt || !cur.requirements || !cur.license) return true;
    return !isPurityValid(cur, lang, lang === 'zh');
  });

  const todo = LIMIT > 0 ? pending.slice(0, LIMIT) : pending;
  console.log(`[resources-meta:${lang}] Total=${resources.length}, already valid=${resources.length - pending.length}, todo=${todo.length}`);
  if (todo.length === 0) return;

  const BATCH_SIZE = 15;
  const batches = [];
  for (let i = 0; i < todo.length; i += BATCH_SIZE) batches.push(todo.slice(i, i + BATCH_SIZE));

  let completed = 0;
  await runPool(batches, CONCURRENCY, async (batch, bIdx) => {
    const payload = batch.map((r) => ({
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt,
      requirements: r.requirements || 'See README in the official repository.',
      license: r.license || 'Open-source license.',
    }));
    const prompt = `${buildInstructionHeader(lang, ['Keep tool product names before ":" accurate (e.g. "MarkItDown: ...").'])}\n\n${JSON.stringify(payload)}`;
    let parsed = [];
    try {
      parsed = await callGeminiJson(prompt);
    } catch (err) {
      console.error(`[resources-meta:${lang}] Batch ${bIdx + 1}/${batches.length} failed (${err.message}); falling back to single-item retries.`);
    }
    const list = Array.isArray(parsed) ? parsed : parsed?.items || [];
    for (const orig of batch) {
      let item = list.find((x) => x && x.slug === orig.slug);
      if (item) {
        item = sanitizeValue(
          {
            title: item.title,
            excerpt: item.excerpt,
            requirements: item.requirements,
            license: item.license,
          },
          lang
        );
      }
      const hasAllFields = Boolean(
        item?.title?.trim() && item?.excerpt?.trim() && item?.requirements?.trim() && item?.license?.trim()
      );
      if (!item || !hasAllFields || !isPurityValid(item, lang, lang === 'zh')) {
        const issue = !item ? 'missing in batch output' : !hasAllFields ? 'missing required field' : findPurityIssue(item, lang);
        // Single-item retry
        try {
          const singlePrompt = `${buildInstructionHeader(lang, [
            `CRITICAL RETRY: Previous attempt failed (${issue}). Verify ZERO Vietnamese characters remain and return all 4 fields (title, excerpt, requirements, license) non-empty!`,
          ])}\n\n${JSON.stringify({
            slug: orig.slug,
            title: orig.title,
            excerpt: orig.excerpt,
            requirements: orig.requirements,
            license: orig.license,
          })}`;
          const single = sanitizeValue(await callGeminiJson(singlePrompt, 0.1), lang);
          const clean = {
            title: single.title,
            excerpt: single.excerpt,
            requirements: single.requirements,
            license: single.license,
          };
          const cleanComplete = Boolean(
            clean.title?.trim() && clean.excerpt?.trim() && clean.requirements?.trim() && clean.license?.trim()
          );
          if (cleanComplete && isPurityValid(clean, lang, lang === 'zh')) {
            existing[orig.slug] = clean;
          } else {
            console.warn(`[resources-meta:${lang}] Still impure/incomplete for ${orig.slug}: ${findPurityIssue(clean, lang) || 'missing field'}`);
          }
        } catch (e) {
          console.warn(`[resources-meta:${lang}] Retry failed for ${orig.slug}: ${e.message}`);
        }
      } else {
        existing[orig.slug] = item;
      }
    }
    completed += batch.length;
    writeJsonSafe(outPath, existing);
    if ((bIdx + 1) % 5 === 0 || completed === todo.length) {
      console.log(`[resources-meta:${lang}] Saved progress: ${Object.keys(existing).length}/${resources.length}`);
    }
  });
}

async function translateResourcesContent(resources, lang) {
  const outPath = path.resolve(`src/data/resources-content.${lang}.json`);
  const existing = readJsonSafe(outPath, {});
  const pending = resources.filter((r) => {
    const cur = existing[r.slug];
    if (typeof cur !== 'string' || cur.trim().length < 20) return true;
    return !isPurityValid(cur, lang, lang === 'zh');
  });

  const todo = LIMIT > 0 ? pending.slice(0, LIMIT) : pending;
  console.log(`[resources-content:${lang}] Total=${resources.length}, already valid=${resources.length - pending.length}, todo=${todo.length}`);
  if (todo.length === 0) return;

  const BATCH_SIZE = 6;
  const batches = [];
  for (let i = 0; i < todo.length; i += BATCH_SIZE) batches.push(todo.slice(i, i + BATCH_SIZE));

  let completed = 0;
  await runPool(batches, CONCURRENCY, async (batch, bIdx) => {
    const payload = batch.map((r) => ({
      slug: r.slug,
      content: r.content || '',
    }));
    const prompt = `${buildInstructionHeader(lang, [
      'Preserve HTML tags (<h3>, <h2>, <p>, <ul>, <li>, <strong>, <a>, <code>) cleanly without escaping tags.',
      'Return a JSON array of {"slug": "...", "content": "..."}.',
    ])}\n\n${JSON.stringify(payload)}`;
    let parsed = [];
    try {
      parsed = await callGeminiJson(prompt);
    } catch (err) {
      console.error(`[resources-content:${lang}] Batch ${bIdx + 1}/${batches.length} failed (${err.message}); falling back to single-item retries.`);
    }
    const list = Array.isArray(parsed) ? parsed : parsed?.items || [];
    for (const orig of batch) {
      let entry = list.find((x) => x && x.slug === orig.slug);
      let html = entry ? sanitizeValue(entry.content, lang) : '';
      if (!html || !isPurityValid(html, lang, lang === 'zh')) {
        const issue = html ? findPurityIssue(html, lang) : 'missing/empty';
        try {
          const singlePrompt = `${buildInstructionHeader(lang, [
            `CRITICAL RETRY (${issue}). Translate the entire HTML body cleanly with ZERO Vietnamese characters.`,
            'Also translate any Vietnamese words inside <pre><code> blocks (e.g. diagram labels, --text "..." arguments) and describe character diacritics in words (e.g. 短音符、抑扬符、钩形符) rather than listing raw accented Vietnamese letters.',
            'Return JSON object {"slug": "...", "content": "..."}.',
          ])}\n\n${JSON.stringify({ slug: orig.slug, content: orig.content || '' })}`;
          const single = await callGeminiJson(singlePrompt, 0.1);
          html = sanitizeValue(single?.content || '', lang);
        } catch (e) {
          console.warn(`[resources-content:${lang}] Retry failed for ${orig.slug}: ${e.message}`);
        }
      }
      if (html && isPurityValid(html, lang, lang === 'zh')) {
        existing[orig.slug] = html;
      } else {
        const m = typeof html === 'string' ? html.match(VN_RE) : null;
        const snippet = m ? html.slice(Math.max(0, (m.index || 0) - 20), (m.index || 0) + 25).replace(/\s+/g, ' ') : '';
        console.warn(`[resources-content:${lang}] Skipped impure/empty ${orig.slug}: ${findPurityIssue(html, lang)} ${snippet ? `(...${snippet}...)` : ''}`);
      }
    }
    completed += batch.length;
    writeJsonSafe(outPath, existing);
    if ((bIdx + 1) % 10 === 0 || completed === todo.length) {
      console.log(`[resources-content:${lang}] Saved progress: ${Object.keys(existing).length}/${resources.length}`);
    }
  });
}

async function translateSection(payload, lang, desc) {
  const prompt = `${buildInstructionHeader(lang, [
    `Context: ${desc}.`,
    'Keep CLI commands, PowerShell commands, file paths, CSS/HTML code snippets, and [MSSV]/[PROJECT_NAME]/[PROJECT_DIR] placeholders functional. Translate comments/text inside prompts naturally into target language.',
  ])}\n\n${JSON.stringify(payload)}`;
  const raw = await callGeminiJson(prompt, 0.15);
  const clean = sanitizeValue(raw, lang);
  if (!isPurityValid(clean, lang, false)) {
    const issue = findPurityIssue(clean, lang);
    const retryPrompt = `${buildInstructionHeader(lang, [
      `CRITICAL RETRY (${issue}). Ensure ZERO Vietnamese diacritics remain in ANY string field.`,
    ])}\n\n${JSON.stringify(payload)}`;
    return sanitizeValue(await callGeminiJson(retryPrompt, 0.1), lang);
  }
  return clean;
}

async function translateGuides(guides, lang) {
  const outPath = path.resolve(`src/data/guides.${lang}.json`);
  const existing = readJsonSafe(outPath, {});

  for (const g of guides) {
    if (existing[g.slug] && isPurityValid(existing[g.slug], lang, lang === 'zh')) {
      console.log(`[guides:${lang}] Already valid: ${g.slug}`);
      continue;
    }
    console.log(`[guides:${lang}] Translating guide: ${g.slug}...`);

    // 1. Core metadata & small sections
    const metaPayload = {
      title: g.title,
      excerpt: g.excerpt,
      prerequisites: g.prerequisites,
      readTime: g.readTime,
      level: g.level,
      author: g.author,
      steps: g.steps,
      content: g.content,
      goldenRules: g.goldenRules,
      homeChecklist: g.homeChecklist,
      selfCheckPrompt: g.selfCheckPrompt,
      rescuePrompts: g.rescuePrompts,
      productionBridge: g.productionBridge,
      cleanupChecklist: g.cleanupChecklist,
      glossary: g.glossary,
      classroomSupport: g.classroomSupport,
      downloads: g.downloads,
      validationNote: g.validationNote,
    };
    // Remove undefined keys
    for (const k of Object.keys(metaPayload)) {
      if (metaPayload[k] === undefined) delete metaPayload[k];
    }

    const translated = await translateSection(metaPayload, lang, `Guide header & sections for ${g.slug}`);

    // 2. stepDetails in chunks of 2-3 to prevent truncation
    if (Array.isArray(g.stepDetails) && g.stepDetails.length > 0) {
      translated.stepDetails = [];
      for (let i = 0; i < g.stepDetails.length; i += 2) {
        const chunk = g.stepDetails.slice(i, i + 2);
        const resChunk = await translateSection(
          chunk,
          lang,
          `stepDetails[${i}..${i + chunk.length - 1}] for ${g.slug}`
        );
        if (Array.isArray(resChunk)) translated.stepDetails.push(...resChunk);
      }
    }

    // 3. slides in chunks of 4
    if (Array.isArray(g.slides) && g.slides.length > 0) {
      translated.slides = [];
      for (let i = 0; i < g.slides.length; i += 4) {
        const chunk = g.slides.slice(i, i + 4);
        const resChunk = await translateSection(
          chunk,
          lang,
          `slides[${i}..${i + chunk.length - 1}] for ${g.slug}`
        );
        if (Array.isArray(resChunk)) translated.slides.push(...resChunk);
      }
    }

    // 4. optionalModules one by one
    if (Array.isArray(g.optionalModules) && g.optionalModules.length > 0) {
      translated.optionalModules = [];
      for (const mod of g.optionalModules) {
        const resMod = await translateSection(mod, lang, `optionalModule ${mod.id} for ${g.slug}`);
        translated.optionalModules.push(resMod);
      }
    }

    existing[g.slug] = translated;
    writeJsonSafe(outPath, existing);
    const issue = findPurityIssue(translated, lang);
    console.log(`[guides:${lang}] Saved ${g.slug} (${issue ? `WARNING: ${issue}` : 'PURE'})`);
  }
}

async function main() {
  console.log(`Starting trilingual batch translation: target=${TARGET}, langs=${TARGET_LANGS.join(',')}, model=${MODEL}, concurrency=${CONCURRENCY}`);
  const { resources } = await loadCatalogData();
  const guides = await loadGuidesData();

  for (const lang of TARGET_LANGS) {
    if (TARGET === 'all' || TARGET === 'guides') {
      await translateGuides(guides, lang);
    }
    if (TARGET === 'all' || TARGET === 'resources-meta') {
      await translateResourcesMeta(resources, lang);
    }
    if (TARGET === 'all' || TARGET === 'resources-content') {
      await translateResourcesContent(resources, lang);
    }
  }
  console.log('Batch translation completed.');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
