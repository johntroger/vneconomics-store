// Kiểm tra firestore.rules bằng Firestore emulator (cần Java). Chạy: npm run test:rules
// Tệp jar được tải một lần vào node_modules/.cache; có sẵn thì đặt FIRESTORE_EMULATOR_JAR.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';

const VERSION = '1.19.8';
const PORT = 8785;
const ROOT = 'projects/vibelab-store/databases/(default)/documents';
const API = `http://127.0.0.1:${PORT}/v1/${ROOT}`;
let emulator;

before(async () => {
  let jar = process.env.FIRESTORE_EMULATOR_JAR;
  if (!jar) {
    jar = path.resolve(`node_modules/.cache/cloud-firestore-emulator-v${VERSION}.jar`);
    if (!fs.existsSync(jar)) {
      const res = await fetch(
        `https://storage.googleapis.com/firebase-preview-drop/emulator/cloud-firestore-emulator-v${VERSION}.jar`
      );
      assert.ok(res.ok, `không tải được emulator: ${res.status}`);
      fs.mkdirSync(path.dirname(jar), { recursive: true });
      fs.writeFileSync(jar, Buffer.from(await res.arrayBuffer()));
    }
  }
  emulator = spawn('java', ['-jar', jar, '--host', '127.0.0.1', '--port', String(PORT), '--rules', 'firestore.rules'], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  emulator.stdout.on('data', (d) => (log += d));
  emulator.stderr.on('data', (d) => (log += d));
  for (let i = 0; i < 150; i++) {
    if (await fetch(`http://127.0.0.1:${PORT}/`).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Emulator không khởi động được:\n${log}`);
});
after(() => emulator?.kill());

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (uid, provider = 'google.com') =>
  `${b64({ alg: 'none' })}.${b64({ sub: uid, user_id: uid, aud: 'vibelab-store', iss: 'https://securetoken.google.com/vibelab-store', iat: 1, exp: 9999999999, firebase: { sign_in_provider: provider, identities: {} } })}.`;

const NOW = Symbol('serverTimestamp');
const encode = (v) =>
  v instanceof Date
    ? { timestampValue: v.toISOString() }
    : Number.isInteger(v)
      ? { integerValue: String(v) }
      : { stringValue: v };
/** Một lệnh ghi; giá trị NOW thành giờ máy chủ như serverTimestamp() trên web. */
function write(name, data, { merge = false } = {}) {
  const plain = Object.entries(data).filter(([, v]) => v !== NOW);
  return {
    update: { name: `${ROOT}/${name}`, fields: Object.fromEntries(plain.map(([k, v]) => [k, encode(v)])) },
    ...(merge ? { updateMask: { fieldPaths: plain.map(([k]) => k) } } : {}),
    updateTransforms: Object.entries(data)
      .filter(([, v]) => v === NOW)
      .map(([k]) => ({ fieldPath: k, setToServerValue: 'REQUEST_TIME' })),
  };
}
async function commit(auth, ...writes) {
  const res = await fetch(`${API}:commit`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(auth ? { authorization: `Bearer ${auth}` } : {}) },
    body: JSON.stringify({ writes }),
  });
  const body = await res.text();
  assert.ok(res.status === 200 || res.status === 403, `phản hồi lạ ${res.status}: ${body}`);
  return res.status === 200;
}
const review = (uid, slug, extra = {}) =>
  write(extra.id || `reviews/${uid}_${slug}`, {
    productSlug: slug,
    productTitle: 'Ollama',
    userId: uid,
    userName: 'Người dùng',
    userAvatar: 'https://lh3.googleusercontent.com/a/x',
    rating: 5,
    comment: 'Chạy ổn trên máy cá nhân.',
    createdAt: NOW,
    ...extra.data,
  });
const firstLimit = (uid, slug) =>
  write(`reviewLimits/${uid}`, { lastAt: NOW, lastId: `${uid}_${slug}`, dayStart: NOW, dayCount: 1 });
const ago = (seconds) => new Date(Date.now() - seconds * 1000);
/** Đặt sẵn dữ liệu với quyền quản trị ("owner" là token quản trị của emulator). */
const seed = async (...writes) => assert.ok(await commit('owner', ...writes));

test('đánh giá đầu tiên hợp lệ được nhận, gửi lần hai cho cùng trang bị chặn', async () => {
  const me = token('u1');
  assert.ok(await commit(me, review('u1', 'ollama'), firstLimit('u1', 'ollama')));
  assert.ok(!(await commit(me, review('u1', 'ollama'), firstLimit('u1', 'ollama'))));
});

test('chặn người chưa đăng nhập, tài khoản ẩn danh và mạo danh người khác', async () => {
  assert.ok(!(await commit(null, review('u2', 'ollama'), firstLimit('u2', 'ollama'))));
  assert.ok(!(await commit(token('u2', 'anonymous'), review('u2', 'ollama'), firstLimit('u2', 'ollama'))));
  assert.ok(!(await commit(token('u2', 'password'), review('u2', 'ollama'), firstLimit('u2', 'ollama'))));
  assert.ok(!(await commit(token('u3'), review('u2', 'ollama'), firstLimit('u2', 'ollama'))));
});

test('chặn nội dung không hợp lệ', async () => {
  const bad = [
    { comment: 'Mua ngay tại HTTPS://spam.example/x nhé' },
    { comment: 'Dòng đầu\nxem www.spam.example' },
    { comment: 'ok' },
    { comment: '          ' },
    { comment: 'x'.repeat(2001) },
    { rating: 6 },
    { userName: 'https://spam.example' },
    { userAvatar: 'https://spam.example/a.png' },
    { userAvatar: 'https://spam.example/.googleusercontent.com/a.png' },
    { extra: 'trường lạ' },
    { createdAt: ago(5) },
  ];
  for (const data of bad) {
    assert.ok(
      !(await commit(token('u4'), review('u4', 'ollama', { data }), firstLimit('u4', 'ollama'))),
      `lẽ ra phải chặn ${JSON.stringify(data).slice(0, 80)}`
    );
  }
  assert.ok(await commit(token('u4'), review('u4', 'ollama'), firstLimit('u4', 'ollama')));
});

test('không né được giới hạn: thiếu lượt ghi, ID khác, hoặc nhiều đánh giá trong một lần gửi', async () => {
  const me = token('u5');
  assert.ok(!(await commit(me, review('u5', 'ollama'))));
  assert.ok(!(await commit(me, review('u5', 'ollama', { id: 'reviews/ngau-nhien' }), firstLimit('u5', 'ollama'))));
  assert.ok(!(await commit(me, review('u5', 'ollama'), review('u5', 'dify'), firstLimit('u5', 'ollama'))));
});

test('cách nhau 60 giây và tối đa 10 đánh giá trong 24 giờ', async () => {
  const me = token('u6');
  const start = ago(3600);
  const limit = (lastAt, dayStart, dayCount) => write('reviewLimits/u6', { lastAt, lastId: 'u6_cu', dayStart, dayCount });
  const next = (slug, dayStart, dayCount) =>
    commit(me, review('u6', slug), write('reviewLimits/u6', { lastAt: NOW, lastId: `u6_${slug}`, dayStart, dayCount }));

  await seed(limit(ago(30), start, 3));
  assert.ok(!(await next('a', start, 4)), 'gửi sau 30 giây phải bị chặn');
  await seed(limit(ago(90), start, 3));
  assert.ok(!(await next('a', start, 3)), 'không tăng bộ đếm phải bị chặn');
  assert.ok(!(await next('a', NOW, 1)), 'tự đặt lại bộ đếm sớm phải bị chặn');
  assert.ok(await next('a', start, 4));
  await seed(limit(ago(90), start, 10));
  assert.ok(!(await next('b', start, 11)), 'đánh giá thứ 11 trong ngày phải bị chặn');
  await seed(limit(ago(90), ago(90000), 10));
  assert.ok(await next('b', NOW, 1), 'sang ngày mới phải gửi được');
  const del = await fetch(`${API}/reviewLimits/u6`, { method: 'DELETE', headers: { authorization: `Bearer ${me}` } });
  assert.equal(del.status, 403, 'không được tự xóa bộ đếm');
});

test('chủ đánh giá sửa được nội dung (cả đánh giá cũ), người khác thì không', async () => {
  await seed(review('u7', 'ollama', { id: 'reviews/cu-ngau-nhien', data: { createdAt: ago(1e6) } }));
  const edit = (data) => write('reviews/cu-ngau-nhien', data, { merge: true });
  assert.ok(await commit(token('u7'), edit({ rating: 4, comment: 'Dùng lâu thấy hơi nặng máy.' })));
  assert.ok(!(await commit(token('u8'), edit({ rating: 1, comment: 'Phá đánh giá của người khác' }))));
  assert.ok(!(await commit(token('u7'), edit({ comment: 'xem https://spam.example nhé' }))));
  assert.ok(!(await commit(token('u7'), edit({ userName: 'Quản trị viên' }))));
});

test('ai cũng đọc được đánh giá, chỉ chủ tài khoản đọc được giới hạn của mình', async () => {
  const get = (p, auth) =>
    fetch(`${API}/${p}`, { headers: auth ? { authorization: `Bearer ${auth}` } : {} }).then((r) => r.status);
  await seed(review('u9', 'ollama'), firstLimit('u9', 'ollama'));
  assert.equal(await get('reviews/u9_ollama'), 200);
  assert.equal(await get('reviewLimits/u9', token('u9')), 200);
  assert.equal(await get('reviewLimits/u9', token('u1')), 403);
  assert.equal(await get('khac/x', token('u9')), 403);
});
