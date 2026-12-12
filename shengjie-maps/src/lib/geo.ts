// 地图数据和投影。
// 中国省、市、县的边界来自阿里云 DataV（npm run geo 下载到 public/geo/），国外的陆地来自 world-atlas。
import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {feature} from 'topojson-client';
import {geoArea, geoConicEqualArea, geoDistance, geoInterpolate} from 'd3-geo';
import world from 'world-atlas/countries-50m.json';
import {W, H} from './theme';

export type LonLat = [number, number];
export type Cam = {lon: number; lat: number; zoom: number};

// 要下载的 DataV 文件（行政区划代码）。100000 是全国分省，其余是各省分市（或分区县）
export const GEO_FILES = [
  '100000', // 全国 → 各省
  '110000', '120000', // 北京、天津 → 各区
  '130000', '131000', // 河北 → 各市；廊坊 → 各县（北三县）
  '140000', '150000', '210000', '220000', '230000', // 山西、内蒙古、东北三省
  '320000', '340000', '370000', '410000', '420000', // 江苏、安徽、山东、河南、湖北
  '440000', '450000', '510000', '520000', '540000', // 广东、广西、四川、贵州、西藏
  '610000', '620000', // 陕西、甘肃
];

const topo: any = world;
// 国外的陆地：去掉中国（156）和台湾（158），中国部分用 DataV 的省界画
export const worldLand: any[] = (feature(topo, topo.objects.countries) as any).features.filter(
  (f: any) => !['156', '158'].includes(String(f.id))
);
export const worldById = new Map<string, any>(
  (feature(topo, topo.objects.countries) as any).features.map((f: any) => [String(f.id), f])
);

export type Geo = {
  provinces: any[]; // 全国各省
  byName: Map<string, any>; // 省、市、县，按名字查
  error?: string;
};

let DATA: Geo | null = null;

// d3 要求外圈顺时针。不同来源的数据方向不一定，面积大于半个地球的多边形就是绕反了，翻过来
const fixPolygon = (rings: any[]) => (geoArea({type: 'Polygon', coordinates: rings} as any) > 2 * Math.PI ? rings.map((r: any[]) => [...r].reverse()) : rings);
const fixFeature = (f: any) => {
  const g = f.geometry;
  if (!g) return f;
  if (g.type === 'Polygon') g.coordinates = fixPolygon(g.coordinates);
  if (g.type === 'MultiPolygon') g.coordinates = g.coordinates.map(fixPolygon);
  return f;
};
let LOADING: Promise<Geo> | null = null;

// Remotion 里用 staticFile；对时编辑器（editor/main.tsx 会设 __SHENGJIE_EDITOR__）直接走 /geo/
const geoUrl = (code: string) => {
  const p = `geo/${code}.json`;
  return typeof window !== 'undefined' && (window as any).__SHENGJIE_EDITOR__ ? `/${p}` : staticFile(p);
};

const buildGeo = (files: any[]): Geo => {
  files.forEach((fc: any) => fc.features.forEach(fixFeature));
  const byName = new Map<string, any>();
  const provinces = files[0].features.filter((f: any) => f.properties?.name);
  // 先放市、县，最后放省，同名时省优先
  files.slice(1).forEach((fc: any) =>
    fc.features.forEach((f: any) => {
      const n = f.properties?.name;
      if (n && !byName.has(n)) byName.set(n, f);
    })
  );
  provinces.forEach((f: any) => byName.set(f.properties.name, f));
  DATA = {provinces, byName};
  return DATA;
};
// 测试用：直接塞数据，不走网络
export const primeGeo = (files: any[]) => buildGeo(files);

const loadAll = (): Promise<Geo> => {
  if (LOADING) return LOADING;
  LOADING = Promise.all(
    GEO_FILES.map((c) =>
      fetch(geoUrl(c)).then((r) => {
        if (!r.ok) throw new Error(`缺少地图数据 public/geo/${c}.json`);
        return r.json();
      })
    )
  )
    .then((files) => buildGeo(files))
    .catch((e) => {
      DATA = {provinces: [], byName: new Map(), error: String(e.message ?? e)};
      return DATA;
    });
  return LOADING;
};

// 组件里用：数据没到之前，Remotion 会等着，不会渲染出空地图
export const useGeo = (): Geo | null => {
  const [geo, setGeo] = useState<Geo | null>(DATA);
  const [handle] = useState(() => (DATA ? null : delayRender('加载地图数据')));
  useEffect(() => {
    if (DATA) {
      setGeo(DATA);
      if (handle !== null) continueRender(handle);
      return;
    }
    loadAll().then((g) => {
      setGeo(g);
      if (handle !== null) continueRender(handle);
    });
  }, [handle]);
  return geo;
};

// 名字查边界：可以写全称（河北省、汉中市、三河市），也可以写简称（河北、内蒙古、汉中）
// 国外国家写 w:编号，比如 w:840 是美国
const SUFFIX = ['', '省', '市', '自治区', '壮族自治区', '回族自治区', '维吾尔自治区', '特别行政区', '区', '县', '盟', '地区'];
export const findFeature = (geo: Geo, id: string): any => {
  if (id.startsWith('w:')) return worldById.get(id.slice(2)) ?? null;
  for (const s of SUFFIX) {
    const f = geo.byName.get(id + s);
    if (f) return f;
  }
  for (const [n, f] of geo.byName) if (n.startsWith(id)) return f;
  return null;
};

// 投影：中国常用的等积圆锥投影。zoom = 1 时全国刚好铺满画面
const CHINA_BOX = {
  type: 'Feature',
  geometry: {type: 'MultiPoint', coordinates: [[73, 18], [135, 18], [73, 54], [135, 54], [104, 54], [104, 18]]},
};
const base = () => geoConicEqualArea().parallels([25, 47]);
const BASE = base()
  .rotate([-105, 0])
  .fitExtent(
    [
      [120, 150],
      [W - 120, H - 190],
    ],
    CHINA_BOX as any
  )
  .scale();

export const makeProj = (cam: Cam) =>
  base()
    .rotate([-cam.lon, 0])
    .center([0, cam.lat])
    .scale(BASE * cam.zoom)
    .translate([W / 2, H / 2])
    .precision(0.3);

// 沿折线取前 p (0~1) 那一段，返回折线和箭头位置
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
      const steps = Math.max(1, Math.ceil(f * 12));
      for (let s = 1; s <= steps; s++) line.push(inter((f * s) / steps) as LonLat);
      return {line, head: line[line.length - 1]};
    }
    line.push(pts[i + 1]);
    target -= seg[i];
  }
  return {line, head: pts[pts.length - 1]};
};
