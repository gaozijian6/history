// 一键渲染全部画面：node render-all.mjs
// 只渲染其中几个：node render-all.mjs MG08 MG14
import {spawnSync} from 'node:child_process';
import {mkdirSync, readFileSync, renameSync, existsSync, writeFileSync} from 'node:fs';

// headless Chrome 不跑 requestAnimationFrame，根组件会一直等到超时
const entry = new URL('./node_modules/@remotion/studio/dist/esm/renderEntry.mjs', import.meta.url);
let renderEntry = readFileSync(entry, 'utf8');
renderEntry = renderEntry
  .replaceAll('requestAnimationFrame(() => globalContinueRender(handle));', 'setTimeout(() => globalContinueRender(handle), 0);')
  .replaceAll('requestAnimationFrame(() => {\n      globalContinueRender(delay);\n    });', 'setTimeout(() => {\n      globalContinueRender(delay);\n    }, 0);');
writeFileSync(entry, renderEntry);

const shots = JSON.parse(readFileSync('./src/shots.json', 'utf8'));
const timings = JSON.parse(readFileSync('./src/timings.json', 'utf8'));
const voice = process.argv.includes('--voice'); // 带上配音一起渲染（需要先在对时编辑器里载入配音、设好每段开头）
const pick = process.argv.slice(2).filter((a) => !a.startsWith('--'));
mkdirSync('out', {recursive: true});
writeFileSync('out/props.json', JSON.stringify({withVoice: voice}));
const isWin = process.platform === 'win32';

for (const s of shots) {
  if (pick.length && !pick.includes(s.id)) continue;
  const ext = s.kind === 'still' ? 'png' : 'mp4';
  const final = `out/${s.id}_${s.name}.${ext}`;
  const tmp = `out/${s.id}_rendering.${ext}`;
  const args = s.kind === 'still'
    ? ['remotion', 'still', 'src/index.ts', s.id, tmp, '--timeout=180000']
    : ['remotion', 'render', 'src/index.ts', s.id, tmp, '--codec=h264', '--crf=18', '--concurrency=2', '--timeout=180000', '--props=out/props.json'];
  const sec = timings.shots[s.id]?.seconds ?? s.seconds;
  console.log(`\n==== ${s.id} ${s.name} (${s.kind === 'still' ? '图片' : sec + '秒视频'}${voice && s.kind !== 'still' ? '，带配音' : ''}) ====`);
  const r = spawnSync('npx', args, {stdio: 'inherit', shell: isWin});
  if (r.status !== 0) {
    console.error(`!! ${s.id} 渲染失败，跳过`);
    continue;
  }
  if (existsSync(tmp)) renameSync(tmp, final);
  console.log(`✔ 输出 ${final}`);
}
