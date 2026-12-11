import {feature} from 'topojson-client';
import {geoNaturalEarth1, geoDistance, geoInterpolate} from 'd3-geo';
// 50m 精度：放大到欧洲、印度时海岸线也够细
import world from 'world-atlas/countries-50m.json';
import {W, H} from './theme';

export type LonLat = [number, number];
export type Cam = {lon: number; lat: number; zoom: number};

const topo: any = world;
export const countries: any[] = (feature(topo, topo.objects.countries) as any).features;

// zoom = 1 时整个地球刚好铺满画面
const BASE = geoNaturalEarth1()
  .fitExtent(
    [
      [60, 60],
      [W - 60, H - 60],
    ],
    {type: 'Sphere'} as any
  )
  .scale();

export const makeProj = (cam: Cam) =>
  geoNaturalEarth1()
    .rotate([-cam.lon, 0])
    .center([0, cam.lat])
    .scale(BASE * cam.zoom)
    .translate([W / 2, H / 2])
    .precision(0.2);

// 沿大圆航线取前 p (0~1) 那一段，返回折线和船头位置
export const partialRoute = (pts: LonLat[], p: number): {line: LonLat[]; head: LonLat | null} => {
  if (p <= 0 || pts.length < 2) return {line: [], head: null};
  const seg = pts.slice(1).map((q, i) => geoDistance(pts[i], q));
  const total = seg.reduce((a, b) => a + b, 0);
  let target = Math.min(p, 1) * total;
  const line: LonLat[] = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (target <= seg[i]) {
      const f = seg[i] === 0 ? 1 : target / seg[i];
      const inter = geoInterpolate(pts[i], pts[i + 1]);
      // 长航段中间加点，保证曲线圆滑
      const steps = Math.max(1, Math.ceil(f * 24));
      for (let s = 1; s <= steps; s++) line.push(inter((f * s) / steps) as LonLat);
      return {line, head: line[line.length - 1]};
    }
    line.push(pts[i + 1]);
    target -= seg[i];
  }
  return {line, head: pts[pts.length - 1]};
};

// 航线上第 idx 个航点，位于整条航线的什么比例（0~1），用来给标注卡时间
export const fracAt = (pts: LonLat[], idx: number) => {
  const seg = pts.slice(1).map((q, i) => geoDistance(pts[i], q));
  const total = seg.reduce((a, b) => a + b, 0);
  return seg.slice(0, idx).reduce((a, b) => a + b, 0) / total;
};

// 一个点此刻是否在白天（太阳直射点 sun）
export const isDay = (p: LonLat, sun: LonLat) => geoDistance(p, sun) < Math.PI / 2;
