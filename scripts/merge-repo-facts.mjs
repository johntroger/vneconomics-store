// Ghép số liệu GitHub mới (nhánh data/repo-facts) vào src/data/repoFacts.json lúc dựng web.
//   node scripts/merge-repo-facts.mjs <tệp mới>          ghép; tệp cũ hơn hoặc hỏng thì giữ nguyên số liệu trong main
//   node scripts/merge-repo-facts.mjs <tệp mới> --check  chỉ kiểm tệp mới, hỏng thì báo lỗi
// Kho chỉ có trong main (công cụ vừa thêm) luôn được giữ lại.
import fs from 'node:fs';

const TARGET = 'src/data/repoFacts.json';
const [file, mode] = process.argv.slice(2);
const current = JSON.parse(fs.readFileSync(TARGET, 'utf8'));

function problem(next) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(next?.fetchedAt || '') || !next.repos) return 'sai cấu trúc';
  const facts = Object.values(next.repos);
  const had = Object.keys(current.repos).length;
  if (facts.length < had * 0.9) return `chỉ có ${facts.length} kho, trong khi main có ${had}`;
  if (facts.some((f) => !Number.isInteger(f.st) || !Array.isArray(f.t) || typeof f.p !== 'string')) return 'có kho thiếu số liệu';
  return '';
}

let next;
let error;
try {
  next = JSON.parse(fs.readFileSync(file, 'utf8'));
  error = problem(next);
} catch (err) {
  error = err.message;
}

if (error) {
  console.log(`::${mode === '--check' ? 'error' : 'warning'}::Số liệu GitHub mới không dùng được: ${error}`);
  process.exit(mode === '--check' ? 1 : 0);
}
if (mode === '--check') {
  console.log(`Số liệu ngày ${next.fetchedAt} hợp lệ, ${Object.keys(next.repos).length} kho.`);
} else if (next.fetchedAt <= current.fetchedAt) {
  console.log(`Số liệu trong main (${current.fetchedAt}) mới hơn hoặc bằng ${next.fetchedAt}, giữ nguyên.`);
} else {
  const repos = { ...current.repos, ...next.repos };
  const sorted = Object.fromEntries(Object.keys(repos).sort().map((k) => [k, repos[k]]));
  fs.writeFileSync(TARGET, JSON.stringify({ fetchedAt: next.fetchedAt, repos: sorted }) + '\n');
  console.log(`Đã dùng số liệu ngày ${next.fetchedAt} (${Object.keys(sorted).length} kho).`);
}
