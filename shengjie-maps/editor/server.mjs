// 对时编辑器的本地服务：./scripts/dev.sh editor
// 打开 http://localhost:3123 ，载入配音、拖时间、保存，都在本机完成，不上传到任何地方。
import http from 'node:http';
import {createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync, createWriteStream} from 'node:fs';
import {dirname, extname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import * as esbuild from 'esbuild';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TIMINGS = join(ROOT, 'src', 'timings.json');
const PUBLIC = join(ROOT, 'public');
const PORT = Number(process.env.PORT || 3123);

const readTimings = () => JSON.parse(readFileSync(TIMINGS, 'utf8'));

const page = `<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>对时编辑器</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0b141c;color:#e8edf1;font:14px/1.5 "PingFang SC","Microsoft YaHei",system-ui,sans-serif}
button{background:#22313d;color:#e8edf1;border:1px solid #34495a;border-radius:6px;padding:5px 12px;cursor:pointer;font:inherit}
button:hover{background:#2c4051}button.primary{background:#d7263d;border-color:#d7263d}
button.mini{padding:1px 7px;font-size:12px}button.set{background:#1d4e5c;border-color:#2b6f82}
select,input{background:#0f1d28;color:#e8edf1;border:1px solid #34495a;border-radius:6px;padding:4px 6px;font:inherit}
.wrap{padding:12px 16px}.bar,.audio{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
.bar label,.audio label{display:flex;gap:6px;align-items:center}.msg{color:#ffd166}.hint{color:#8aa0b0;font-size:12px}.stillnote{padding:12px 16px;line-height:1.9}.stillnote button{margin-right:4px}
.audio{background:#111f2b;padding:8px 12px;border-radius:10px}.audio audio{height:32px;width:360px}
.file{background:#1d4e5c;padding:5px 12px;border-radius:6px;cursor:pointer}.file input{display:none}
.main{display:grid;grid-template-columns:minmax(560px,1fr) minmax(620px,1.05fr);gap:16px;align-items:start}
.now{margin:8px 0;color:#a9b4bd}.now b{color:#fff;font-size:18px}.keys{float:right;font-size:12px}
.wave{width:100%;height:80px;border-radius:8px;cursor:pointer;display:block}
.right{max-height:calc(100vh - 140px);overflow:auto;background:#0f1a24;border-radius:10px}
table{border-collapse:collapse;width:100%;font-size:13px}th{position:sticky;top:0;background:#16232f;text-align:left;padding:6px;font-weight:600;z-index:1}
td{padding:4px 6px;border-top:1px solid #1c2b38;white-space:nowrap}tr.sel td{background:#162a38}tr.chg td{box-shadow:inset 3px 0 0 #ff9f43}
tr.chg .num input{color:#ffb347}.grp{color:#8aa0b0}.lbl{max-width:170px;overflow:hidden;text-overflow:ellipsis}.na{color:#55697a;margin-right:6px}
.num{display:inline-flex;gap:2px;align-items:center;margin-right:4px}.num input{width:58px;text-align:center;padding:2px 4px}
.tc{display:flex;gap:3px;align-items:center}
.track{position:relative;height:14px;background:#1a2836;border-radius:7px;cursor:pointer}
.seg{position:absolute;top:2px;bottom:2px;background:#d7263d;border-radius:5px}.head{position:absolute;top:-2px;bottom:-2px;width:2px;background:#ff4d4d}
.foot{display:flex;gap:12px;align-items:center;padding:10px}
</style></head><body><div id="root"></div><script type="module" src="/app.js"></script></body></html>`;

const build = async () => {
  const r = await esbuild.build({
    entryPoints: [join(ROOT, 'editor', 'main.tsx')],
    bundle: true,
    write: false,
    format: 'esm',
    jsx: 'automatic',
    loader: {'.json': 'json'},
    define: {'process.env.NODE_ENV': '"development"'},
    banner: {js: 'globalThis.process=globalThis.process||{env:{NODE_ENV:"development"}};'},
    logLevel: 'silent',
  });
  return r.outputFiles[0].text;
};

const send = (res, code, body, type = 'text/plain; charset=utf-8') => {
  res.writeHead(code, {'content-type': type});
  res.end(body);
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/') return send(res, 200, page, 'text/html; charset=utf-8');
    if (url.pathname === '/app.js') return send(res, 200, await build(), 'text/javascript; charset=utf-8');
    // 地图数据（npm run geo 下载到 public/geo/）
    if (url.pathname.startsWith('/geo/')) {
      const p = join(PUBLIC, decodeURIComponent(url.pathname.slice(1)));
      if (p.startsWith(PUBLIC) && existsSync(p)) return send(res, 200, readFileSync(p), 'application/json');
      return send(res, 404, 'missing ' + url.pathname);
    }
    if (url.pathname === '/api/timings' && req.method === 'GET') return send(res, 200, readFileSync(TIMINGS), 'application/json');
    if (url.pathname === '/api/timings' && req.method === 'POST') {
      let body = '';
      for await (const c of req) body += c;
      const t = JSON.parse(body);
      if (!t || typeof t.shots !== 'object') return send(res, 400, '数据格式不对');
      writeFileSync(TIMINGS, JSON.stringify(t, null, 1) + '\n');
      return send(res, 200, 'ok');
    }
    if (url.pathname === '/api/audio' && req.method === 'POST') {
      const name = decodeURIComponent(req.headers['x-filename'] || 'voice.mp3');
      const ext = (extname(name) || '.mp3').toLowerCase();
      if (!['.mp3', '.wav', '.m4a', '.aac', '.ogg'].includes(ext)) return send(res, 400, '只支持 mp3 / wav / m4a / aac / ogg');
      mkdirSync(PUBLIC, {recursive: true});
      const file = 'voice' + ext;
      await new Promise((ok, bad) => req.pipe(createWriteStream(join(PUBLIC, file))).on('finish', ok).on('error', bad));
      const t = readTimings();
      t.audioFile = file;
      writeFileSync(TIMINGS, JSON.stringify(t, null, 1) + '\n');
      return send(res, 200, 'ok');
    }
    if (url.pathname === '/voice') {
      const t = readTimings();
      const p = t.audioFile ? join(PUBLIC, t.audioFile) : '';
      if (!p || !existsSync(p)) return send(res, 404, '还没有载入配音');
      const size = statSync(p).size;
      const type = {'.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.ogg': 'audio/ogg'}[extname(p)] || 'audio/mpeg';
      const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
      if (range) {
        const start = range[1] ? Number(range[1]) : 0;
        const end = range[2] ? Number(range[2]) : size - 1;
        res.writeHead(206, {'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1});
        return createReadStream(p, {start, end}).pipe(res);
      }
      res.writeHead(200, {'content-type': type, 'accept-ranges': 'bytes', 'content-length': size});
      return createReadStream(p).pipe(res);
    }
    send(res, 404, 'not found');
  } catch (e) {
    console.error(e);
    send(res, 500, String(e && e.message ? e.message : e));
  }
});

server.listen(PORT, () => {
  const link = `http://localhost:${PORT}`;
  console.log(`\n对时编辑器已启动：${link}\n（关闭：在这个窗口按 Ctrl+C）\n`);
  if (!process.env.NO_OPEN) {
    const cmd = process.platform === 'win32' ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open';
    const args = process.platform === 'win32' ? ['/c', 'start', '', link] : [link];
    try {
      spawn(cmd, args, {stdio: 'ignore', detached: true}).unref();
    } catch {}
  }
});
