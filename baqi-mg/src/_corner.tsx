import {makeProj} from './lib/geo';
import {camAt} from './lib/anim';
import {resolve} from './lib/resolve';
import {CORNER, SUB, W, H} from './lib/theme';
import shots from './shots.json';
// 用实际时间（含对时编辑器里调过的）检查
// 检查每个地名标注在它显示的时间段里，会不会落进左上角/右上角，或者最下方的字幕区
const bad: string[] = [];
for (const sh of shots as any[]) {
  const r = resolve(sh.id);
  const spec: any = r.spec;
  const end = sh.kind === 'still' ? 0 : r.seconds;
  for (const m of spec.markers ?? []) {
    if (!m.label && !m.sub) continue;
    const from = m.from ?? 0, until = Math.min(m.until ?? end, end);
    const times = sh.kind === 'still' ? [spec.cams[spec.cams.length - 1].t] : Array.from({length: 40}, (_, i) => from + ((until - from) * i) / 39);
    for (const t of times) {
      const xy = makeProj(camAt(spec.cams, t))(m.at);
      if (!xy) continue;
      const align = m.align ?? 'start';
      const len = Math.max((m.label || '').length * 30, (m.sub || '').length * 23);
      const dx = m.dx ?? (align === 'end' ? -16 : align === 'middle' ? 0 : 16);
      const dy = m.dy ?? (align === 'middle' ? -22 : 8);
      const x0 = align === 'end' ? xy[0] + dx - len : align === 'middle' ? xy[0] + dx - len / 2 : xy[0] + dx;
      const x1 = x0 + len, y0 = xy[1] + dy - 30, y1 = xy[1] + dy + (m.sub ? 40 : 8);
      const inCorner = y0 < CORNER.h && (x0 < CORNER.w || x1 > W - CORNER.w) && y1 > 0 && x1 > 0 && x0 < W;
      const inSub = y1 > H - SUB.h && y0 < H && x1 > 0 && x0 < W;
      if (inCorner || inSub) {
        bad.push(`${sh.id} ${m.label || m.sub}${inSub ? '（字幕区）' : ''} t=${t.toFixed(1)} x=${Math.round(x0)}-${Math.round(x1)} y=${Math.round(y0)}-${Math.round(y1)}`);
        break;
      }
    }
  }
}
console.log(bad.length ? bad.join('\n') : 'no corner conflicts');
