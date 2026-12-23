// Chạy dist/ bằng Apache thật với đúng public/.htaccess như production, để kiểm cả luật chuyển hướng và mã 404.
// Dùng trong tests/web.test.mjs; mở tay: `node scripts/serve-dist.mjs` rồi vào http://127.0.0.1:4180
// Cần apache2 (máy chạy GitHub Actions có sẵn; Ubuntu/Debian: apt-get install apache2).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export async function serveDist(port = 4180) {
  const root = path.resolve('dist');
  if (!fs.existsSync(path.join(root, '404.html'))) throw new Error('Chưa có dist/, hãy chạy npm run build trước.');
  fs.copyFileSync('public/.htaccess', path.join(root, '.htaccess'));
  const bin = ['/usr/sbin/apache2', '/usr/sbin/httpd'].find((f) => fs.existsSync(f));
  if (!bin) throw new Error('Cần apache2 để chạy bộ kiểm tra này (xem đầu file scripts/serve-dist.mjs).');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vne-apache-'));
  const modules = process.env.APACHE_MODULES || '/usr/lib/apache2/modules';
  const load = ['mpm_event', 'authz_core', 'mime', 'dir', 'filter', 'deflate', 'headers', 'rewrite']
    .map((m) => `LoadModule ${m}_module ${modules}/mod_${m}.so`)
    .join('\n');
  const conf = path.join(dir, 'httpd.conf');
  fs.writeFileSync(
    conf,
    `${load}
ServerName 127.0.0.1
Listen 127.0.0.1:${port}
PidFile ${dir}/httpd.pid
Mutex sem default
${process.getuid() === 0 ? 'User www-data\nGroup www-data' : ''}
ErrorLog ${dir}/error.log
TypesConfig /etc/mime.types
AddType application/javascript .js
AddType application/json .json
DocumentRoot "${root}"
DirectoryIndex index.html
<Directory "${root}">
  AllowOverride All
  Options FollowSymLinks
  Require all granted
</Directory>
`
  );
  const child = spawn(bin, ['-f', conf, '-D', 'FOREGROUND'], { stdio: 'inherit' });
  const stop = async () => {
    if (child.exitCode === null) {
      const done = new Promise((r) => child.once('exit', r));
      child.kill('SIGTERM');
      await done;
    }
    fs.rmSync(dir, { recursive: true, force: true });
  };
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 50; i++) {
    if (child.exitCode !== null) break;
    // Apache chỉ ghi tệp pid sau khi đã mở được cổng
    if (fs.existsSync(path.join(dir, 'httpd.pid'))) return { base, stop };
    await new Promise((r) => setTimeout(r, 100));
  }
  const log = fs.existsSync(`${dir}/error.log`) ? fs.readFileSync(`${dir}/error.log`, 'utf8') : '';
  await stop();
  throw new Error(`Apache không khởi động được.\n${log}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { base, stop } = await serveDist(Number(process.env.PORT) || 4180);
  console.log(`dist/ đang chạy tại ${base} (Ctrl+C để dừng)`);
  for (const s of ['SIGINT', 'SIGTERM']) process.once(s, () => stop().then(() => process.exit(0)));
}
