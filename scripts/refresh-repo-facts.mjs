#!/usr/bin/env node
// Làm mới dữ liệu GitHub cho bộ lọc sàn /tai-nguyen: ngôn ngữ chính, chủ đề (topics),
// mã giấy phép SPDX, ngày cập nhật mã gần nhất, trạng thái lưu trữ (archived), sao, fork.
// Ghi ra src/data/repoFacts.json (được commit; build không gọi mạng).
//
// Cách chạy:  node scripts/refresh-repo-facts.mjs
//   - Có lệnh `gh` đã đăng nhập: dùng `gh api` (tự xử lý xác thực/proxy).
//   - Không có `gh`: đặt biến GITHUB_TOKEN rồi chạy, script gọi REST API bằng fetch.
// Dùng Search API, gộp nhiều `repo:` trong một truy vấn (giới hạn 30 truy vấn/phút).
// Thuộc mảng /tai-nguyen (Claude Code phụ trách).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadCatalogData } from './lib/catalog-data.mjs';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'src/data/repoFacts.json');
const BATCH = 25;
const PAUSE_MS = 2200;
const MAX_TOPICS = 6;
// Topic chung chung, không giúp lọc hay tìm kiếm: bỏ để file nhẹ hơn.
const NOISE_TOPICS = new Set(['hacktoberfest', 'open-source', 'opensource', 'free', 'self-hosted', 'selfhosted', 'awesome', 'awesome-list', 'foss', 'oss', 'hacktoberfest2020', 'hacktoberfest2021', 'hacktoberfest2022', 'hacktoberfest2023']);

const hasGh = (() => {
  try {
    execFileSync('gh', ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
})();

async function searchRepos(names) {
  const q = names.map((n) => `repo:${n}`).join(' ');
  if (hasGh) {
    const out = execFileSync(
      'gh',
      ['api', '-X', 'GET', 'search/repositories', '-f', `q=${q}`, '-f', 'per_page=100'],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
    );
    return JSON.parse(out).items || [];
  }
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('Cần lệnh gh đã đăng nhập hoặc biến GITHUB_TOKEN.');
  const url = `https://api.github.com/search/repositories?per_page=100&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${await res.text()}`);
  return (await res.json()).items || [];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function repoName(url) {
  const m = (url || '').match(/github\.com\/([^/#?\s]+)\/([^/#?\s]+)/i);
  if (!m) return null;
  return `${m[1]}/${m[2].replace(/\.git$/i, '')}`;
}

const { resources } = await loadCatalogData(ROOT);
const names = [...new Set(resources.map((r) => repoName(r.source_url)).filter(Boolean))];
console.log(`Có ${names.length} kho GitHub cần làm mới (${resources.length} công cụ).`);

const repos = {};
for (let i = 0; i < names.length; i += BATCH) {
  const batch = names.slice(i, i + BATCH);
  let items = [];
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      items = await searchRepos(batch);
      break;
    } catch (err) {
      // Một kho không tồn tại làm cả truy vấn lỗi 422: tách lô làm đôi để bỏ qua kho đó.
      if (String(err.message || err).includes('422') && batch.length > 1) {
        const half = Math.ceil(batch.length / 2);
        const a = batch.slice(0, half);
        const b = batch.slice(half);
        for (const part of [a, b]) {
          await sleep(PAUSE_MS);
          try {
            items.push(...(await searchRepos(part)));
          } catch {
            for (const one of part) {
              await sleep(PAUSE_MS);
              try {
                items.push(...(await searchRepos([one])));
              } catch {
                /* kho đã xoá, đổi tên hoặc chuyển sang riêng tư */
              }
            }
          }
        }
        break;
      }
      if (attempt === 3) throw err;
      await sleep(30000);
    }
  }
  for (const it of items) {
    const fact = {
      l: it.language || '',
      s: it.license?.spdx_id || '',
      p: (it.pushed_at || '').slice(0, 10),
      st: it.stargazers_count || 0,
      t: (it.topics || []).filter((t) => !NOISE_TOPICS.has(t)).slice(0, MAX_TOPICS),
    };
    if (it.archived) fact.a = 1;
    repos[it.full_name.toLowerCase()] = fact;
  }
  process.stdout.write(`\r${Math.min(i + BATCH, names.length)}/${names.length}`);
  await sleep(PAUSE_MS);
}
process.stdout.write('\n');

const missing = names.filter((n) => !repos[n.toLowerCase()]);
const sorted = Object.fromEntries(Object.keys(repos).sort().map((k) => [k, repos[k]]));
const data = { fetchedAt: new Date().toISOString().slice(0, 10), repos: sorted };
fs.writeFileSync(OUT, JSON.stringify(data) + '\n');
console.log(`Đã ghi ${Object.keys(repos).length} kho vào ${path.relative(ROOT, OUT)}.`);
if (missing.length) {
  console.log(`Không tìm thấy ${missing.length} kho (có thể đã đổi tên, xoá hoặc chuyển riêng tư):`);
  for (const n of missing) console.log('  - ' + n);
}
