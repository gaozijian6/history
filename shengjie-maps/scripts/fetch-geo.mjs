// 下载中国省、市、县边界（阿里云 DataV 地图数据），存到 public/geo/
// 用法：npm run geo   （只需要运行一次；已经下载过的文件会跳过，加 --force 重新下载）
import {mkdirSync, existsSync, writeFileSync} from 'node:fs';
import {readFileSync} from 'node:fs';

// 文件列表和 src/lib/geo.ts 里的 GEO_FILES 保持一致
const src = readFileSync(new URL('../src/lib/geo.ts', import.meta.url), 'utf8');
const block = src.slice(src.indexOf('GEO_FILES = ['), src.indexOf('];', src.indexOf('GEO_FILES = [')));
const codes = [...block.matchAll(/'(\d{6})'/g)].map((m) => m[1]);
const force = process.argv.includes('--force');
mkdirSync(new URL('../public/geo/', import.meta.url), {recursive: true});

let fail = 0;
for (const code of codes) {
  const out = new URL(`../public/geo/${code}.json`, import.meta.url);
  if (existsSync(out) && !force) {
    console.log(`跳过 ${code}（已存在）`);
    continue;
  }
  const url = `https://geo.datav.aliyun.com/areas_v3/bound/${code}_full.json`;
  let ok = false;
  for (let i = 0; i < 3 && !ok; i++) {
    try {
      const r = await fetch(url, {headers: {'User-Agent': 'Mozilla/5.0', Referer: 'https://datav.aliyun.com/'}});
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      if (!j.features?.length) throw new Error('内容为空');
      writeFileSync(out, JSON.stringify(j));
      console.log(`✔ ${code}  ${j.features.length} 块`);
      ok = true;
    } catch (e) {
      console.log(`  ${code} 第${i + 1}次失败：${e.message}`);
      await new Promise((s) => setTimeout(s, 1500));
    }
  }
  if (!ok) fail++;
}
console.log(fail ? `\n有 ${fail} 个文件没下载成功，再运行一次 npm run geo 试试` : '\n地图数据都齐了');
