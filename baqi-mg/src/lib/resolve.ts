// 把"按设计时长写的动画时间"换算成"实际配音时长"，再叠加对时编辑器里手动调过的时间。
// Remotion 渲染和对时编辑器用的是同一套换算，所以编辑器里看到什么，渲染出来就是什么。
import type {Spec} from './MapScene';
import {ALL_SPECS} from '../scenes/specs';
import shotsJson from '../shots.json';
import timingsJson from '../timings.json';

export type Shot = {id: string; kind: 'video' | 'still'; seconds: number; designSeconds?: number; name: string};
export type ShotTiming = {seconds?: number; audioOffset?: number; t?: Record<string, number | null>};
export type Timings = {audioFile: string | null; shots: Record<string, ShotTiming>};

export const SHOTS = shotsJson as Shot[];
export const TIMINGS = timingsJson as Timings;

// 一个可调的时间点
export type Ev = {key: string; group: string; label: string; start: string; end?: string};

const short = (s: string, n = 12) => (s.length > n ? s.slice(0, n) + '…' : s);

// 列出某个画面里所有能调的时间点（key 形如 markers.3.from）
export const listEvents = (spec: Spec): Ev[] => {
  const ev: Ev[] = [];
  spec.cams.forEach((c, i) => {
    if (i > 0) ev.push({key: `cams.${i}`, group: '镜头', label: `镜头关键帧 ${i}`, start: `cams.${i}.t`});
  });
  (spec.fills ?? []).forEach((f, i) =>
    ev.push({key: `fills.${i}`, group: '上色', label: `上色 第${i + 1}层（${f.ids.length}个国家）`, start: `fills.${i}.from`, end: `fills.${i}.until`})
  );
  (spec.routes ?? []).forEach((r, i) =>
    ev.push({key: `routes.${i}`, group: '航线', label: `航线 ${i + 1}`, start: `routes.${i}.from`, end: `routes.${i}.to`})
  );
  (spec.markers ?? []).forEach((m, i) =>
    ev.push({key: `markers.${i}`, group: '地点', label: short(m.label || m.sub || `标注${i + 1}`), start: `markers.${i}.from`, end: `markers.${i}.until`})
  );
  (spec.captions ?? []).forEach((c, i) =>
    ev.push({key: `captions.${i}`, group: '字幕', label: `字幕「${short(c.text, 10)}」`, start: `captions.${i}.from`, end: `captions.${i}.to`})
  );
  Object.keys(spec.knobs ?? {}).forEach((name) => ev.push({key: `knobs.${name}`, group: '其他', label: name, start: `knobs.${name}`}));
  return ev;
};

// 读设计时间（秒）。未定义的结束时间返回 undefined
export const designValue = (spec: Spec, path: string): number | undefined => {
  const [kind, idx, field] = path.split('.');
  if (kind === 'knobs') return spec.knobs?.[idx];
  const arr = (spec as any)[kind];
  if (!arr) return undefined;
  const item = arr[Number(idx)];
  if (!item) return undefined;
  const v = item[field];
  if (v === undefined && field === 'from') return 0;
  return v === Infinity ? undefined : v;
};

export const shotSeconds = (shot: Shot, tm?: ShotTiming) => tm?.seconds ?? shot.seconds;

// 生成实际时间的 spec 和 knobs
export const resolve = (id: string, timings: Timings = TIMINGS) => {
  const shot = SHOTS.find((s) => s.id === id)!;
  const base = ALL_SPECS[id];
  const tm = timings.shots[id] ?? {};
  const seconds = shotSeconds(shot, tm);
  const scale = shot.kind === 'still' ? 1 : seconds / (shot.designSeconds ?? shot.seconds);
  const over = tm.t ?? {};
  const val = (path: string): number | undefined => {
    if (path in over) {
      const v = over[path];
      return v === null ? undefined : v;
    }
    const d = designValue(base, path);
    return d === undefined ? undefined : d * scale;
  };
  const mapArr = (kind: string, fields: string[]) =>
    ((base as any)[kind] ?? []).map((item: any, i: number) => {
      const out = {...item};
      fields.forEach((f) => {
        const v = val(`${kind}.${i}.${f}`);
        if (v === undefined) delete out[f];
        else out[f] = v;
      });
      return out;
    });
  const spec: Spec = {
    ...base,
    cams: base.cams.map((c, i) => ({...c, t: i === 0 ? c.t * scale : val(`cams.${i}.t`) ?? c.t * scale})),
    fills: mapArr('fills', ['from', 'until']),
    routes: mapArr('routes', ['from', 'to', 'until']),
    markers: mapArr('markers', ['from', 'until']),
    captions: mapArr('captions', ['from', 'to']),
  };
  // 镜头关键帧必须按时间先后排
  spec.cams = [...spec.cams].sort((a, b) => a.t - b.t);
  const k: Record<string, number> = {};
  Object.keys(base.knobs ?? {}).forEach((name) => (k[name] = val(`knobs.${name}`) ?? 0));
  return {spec, k, seconds, shot, audioOffset: tm.audioOffset};
};
