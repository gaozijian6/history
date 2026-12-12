// 《为什么中国的省界划得这么"犬牙交错"？》地图动画：RM01—RM22
// 每段里各个动作的时间（秒）在 design.json，按文案字数估算（每分钟338字）；
// 配音录好以后，用对时编辑器（./scripts/dev.sh shengjie-maps editor）按配音微调，调过的存进 src/timings.json。
// 历史上的行省、道、旧省都是用今天的省、市拼出来的近似范围，画面右下角写着"示意图"。
import React from 'react';
import type {Spec, FillLayer, Marker, Route, Caption} from '../lib/MapScene';
import type {LonLat} from '../lib/geo';
import {C, CORNER, SUB} from '../lib/theme';
import {ramp, vis} from '../lib/anim';
import {
  QINLING_HUAIHE, QINLING, HUAIHE, DABASHAN, NANLING, TAIHANG, HANJIANG, CHANGJIANG,
  HUANGHE_NOW, HUANGHE_1128, HUANGHE_1855, PT, YIDAO, PINGLU, HONGSHUIHE,
} from '../lib/lines';
import design from './design.json';

const D = design as Record<string, Record<string, number>>;
const P = C.P;

// ───────── 小工具 ─────────
const fill = (ids: string[], color: string, from = 0, until?: number, o: Partial<FillLayer> = {}): FillLayer => ({ids, color, from, until, ...o});
const mk = (at: LonLat, label: string, from = 0, until?: number, o: Partial<Marker> = {}): Marker => ({at, label, from, until, ...o});
// 区域名字（不带圆点的大字）
const lbl = (at: LonLat, label: string, from = 0, until?: number, o: Partial<Marker> = {}): Marker => ({at, label, from, until, kind: 'none', fontSize: 34, color: C.text, ...o});
const line = (pts: LonLat[], from: number, to: number, o: Partial<Route> = {}): Route => ({pts, from, to, ...o});
const river = (pts: LonLat[], from: number, o: Partial<Route> = {}) => line(pts, from, from + 2, {color: C.river, width: 5, ...o});
const ridge = (pts: LonLat[], from: number, o: Partial<Route> = {}) => line(pts, from, from + 2, {color: C.ridge, width: 9, glow: true, ...o});
const cap = (text: string, from: number, to?: number): Caption => ({text, from, to});
const cam = (t: number, lon: number, lat: number, zoom: number) => ({t, cam: {lon, lat, zoom}});
// 镜头：先停在上一个画面，到了 t 秒再用 1.8 秒推过去
const seq = (c0: [number, number, number], ...steps: [number, number, number, number][]) => {
  const keys = [cam(0, ...c0)];
  let prev = c0;
  steps.forEach(([t, lon, lat, z]) => {
    keys.push(cam(Math.max(t, keys[keys.length - 1].t + 0.01), ...prev));
    keys.push(cam(t + 1.8, lon, lat, z));
    prev = [lon, lat, z];
  });
  return keys;
};

// 一张信息卡（HTML），放在画面中间偏右，避开两个上角和字幕区
const Card: React.FC<{t: number; from: number; until?: number; x?: number; y?: number; w?: number; title: string; lines?: string[]; color?: string}> = ({
  t, from, until = Infinity, x = 1300, y = 300, w = 520, title, lines = [], color = C.gold,
}) => {
  const a = vis(t, from, until, 0.5);
  if (a <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: Math.max(y, CORNER.h + 10), width: w, opacity: a, background: C.panel, borderRadius: 14, padding: '18px 24px', borderLeft: `6px solid ${color}`, color: C.text, transform: `translateY(${(1 - ramp(t, from, from + 0.5)) * 16}px)`}}>
      <div style={{fontSize: 36, fontWeight: 800, color}}>{title}</div>
      {lines.map((l, i) => (
        <div key={i} style={{fontSize: 28, marginTop: 8, lineHeight: 1.35}}>{l}</div>
      ))}
    </div>
  );
};

// 一排时间标签（年份、朝代），依次点亮
const Chips: React.FC<{t: number; items: {text: string; at: number}[]; y?: number; until?: number}> = ({t, items, y = H_CHIPS, until = Infinity}) => {
  const a = vis(t, items[0].at - 0.3, until, 0.5);
  if (a <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 18, opacity: a}}>
      {items.map((it, i) => {
        const on = t >= it.at;
        return (
          <div key={i} style={{fontSize: 30, fontWeight: 800, padding: '8px 22px', borderRadius: 30, background: on ? C.gold : 'rgba(255,255,255,0.08)', color: on ? '#14202b' : C.muted, opacity: 0.4 + 0.6 * ramp(t, it.at - 0.3, it.at + 0.2)}}>
            {it.text}
          </div>
        );
      })}
    </div>
  );
};
const H_CHIPS = 1080 - SUB.h - 90;

// ───────── 常用的省、市分组 ─────────
const SU_S = ['南京市', '镇江市', '常州市', '无锡市', '苏州市'];
const SU_M = ['扬州市', '泰州市', '南通市', '盐城市', '淮安市'];
const SU_N = ['徐州市', '连云港市', '宿迁市'];
const AN_N = ['淮北市', '宿州市', '亳州市', '阜阳市', '蚌埠市', '淮南市'];
const AN_M = ['合肥市', '六安市', '滁州市', '安庆市'];
const AN_S = ['芜湖市', '马鞍山市', '铜陵市', '池州市', '宣城市', '黄山市'];
const HN_N = ['安阳市', '鹤壁市', '新乡市', '焦作市', '濮阳市', '济源市'];
const HN_M = ['郑州市', '开封市', '洛阳市', '平顶山市', '许昌市', '漯河市', '三门峡市', '商丘市', '周口市', '驻马店市'];
const HB_N = ['十堰市', '襄阳市', '随州市', '孝感市', '荆门市', '武汉市'];
const HB_S = ['宜昌市', '荆州市', '恩施土家族苗族自治州', '咸宁市', '黄石市', '鄂州市', '黄冈市', '仙桃市', '潜江市', '天门市', '神农架林区'];
const SX_NM = ['榆林市', '延安市', '西安市', '铜川市', '宝鸡市', '咸阳市', '渭南市'];
const SX_S = ['汉中市', '安康市', '商洛市'];
const GX_C = ['钦州市', '北海市', '防城港市'];
const BJ_IN = ['东城区', '西城区', '朝阳区', '丰台区', '石景山区', '海淀区', '门头沟区'];
const BJ_1958 = ['通州区', '大兴区', '顺义区', '房山区', '昌平区', '怀柔区', '平谷区', '密云区', '延庆区'];
const TJ_IN = ['和平区', '河东区', '河西区', '南开区', '河北区', '红桥区', '东丽区', '西青区', '津南区', '北辰区', '滨海新区'];
const TJ_1973 = ['武清区', '宝坻区', '蓟州区', '宁河区', '静海区'];
const LF3 = ['三河市', '大厂回族自治县', '香河县'];
const LF_REST = ['安次区', '广阳区', '固安县', '永清县', '大城县', '文安县', '霸州市'];
const HEBEI_CITIES = ['石家庄市', '唐山市', '秦皇岛市', '邯郸市', '邢台市', '保定市', '张家口市', '承德市', '沧州市', '衡水市'];

const COL = {hebei: '#7a8f5a', bj: '#c0533f', tj: '#3f86a8', gold: C.gold, sc: '#3f9a7a', sx: '#c9853c', gd: '#5b6fc0', gx: '#b8548f', gz: '#a8a04a'};

// ───────── RM01 北三县飞地（开场：念标题时显示大标题）─────────
const k1 = D.RM01;
const beisanSpec = (still = false): Spec => ({
  title: '河北省的飞地：北三县',
  opening: still ? undefined : ['为什么中国的省界', '划得这么"犬牙交错"？'],
  knobs: {标题消失: k1.标题消失},
  cams: seq([116.0, 39.2, 3.2], [k1.三县, 116.8, 39.65, 7.5], [k1.开会, 115.9, 39.05, 4.6], [k1.两遍, 116.2, 39.2, 3.6]),
  fills: [
    fill([...HEBEI_CITIES, ...LF_REST], COL.hebei, 0, undefined, {opacity: 0.85}),
    fill(['北京'], COL.bj, 0, undefined, {opacity: 0.85}),
    fill(['天津'], COL.tj, 0, undefined, {opacity: 0.85}),
    fill(LF3, COL.gold, k1.三县, undefined, {blink: !still, stroke: '#fff4c2', strokeWidth: 3}),
    fill(LF_REST, '#a7bd7c', k1.廊坊, k1.开会, {opacity: 0.9}),
  ],
  routes: [
    line([PT.三河, PT.北京, PT.石家庄], k1.开会 + 0.5, k1.开会 + 3.5, {color: C.gold, dashed: true, arrow: true, width: 4}),
    line([PT.三河, [117.6, 39.6], PT.天津, PT.石家庄], k1.开会 + 1.5, k1.开会 + 4.5, {color: C.gold, dashed: true, arrow: true, width: 4}),
  ],
  markers: [
    mk(PT.北京, '北京', k1.京津, undefined, {color: COL.bj}),
    mk(PT.天津, '天津', k1.京津 + 0.6, undefined, {color: COL.tj}),
    mk(PT.廊坊, '廊坊市区', k1.廊坊, undefined, {color: '#a7bd7c', align: 'end'}),
    lbl([117.05, 39.9], '三河·大厂·香河', k1.三县, k1.开会, {fontSize: 36, color: C.gold, dy: -40}),
    lbl([117.05, 39.9], '1277平方公里 · 100多万人', k1.三县 + 1.2, k1.开会, {fontSize: 26, dy: 70}),
    mk(PT.石家庄, '石家庄', k1.开会, undefined, {color: C.gold, sub: '河北省会'}),
    mk([116.6, 38.4], '坐飞机', k1.飞机, k1.两遍, {kind: 'plane', color: C.gold}),
    lbl([115.2, 38.6], '河北', k1.两遍, undefined, {fontSize: 48, color: '#e8f0d0'}),
    lbl([117.25, 40.15], '河北', k1.两遍 + 0.8, undefined, {fontSize: 34, color: C.gold}),
  ],
  captions: [cap('跟河北其他地方一寸土都不挨着', k1.三县 + 0.5, k1.京津 + 2), cap('北京、天津被河北围在中间', k1.甜甜圈, k1.两截)],
});
const RM01 = beisanSpec();

// ───────── RM02 秦岭淮河线 ─────────
const k2 = D.RM02;
const RM02: Spec = {
  title: '秦岭—淮河：中国的南北分界线',
  cams: seq([112, 33.5, 1.9], [k2.汉中, 112, 33.2, 2.3]),
  routes: [line(QINLING_HUAIHE, k2.画线, k2.画线 + 4, {color: C.gold, width: 8, glow: true})],
  fills: [
    fill(['甘肃'], P[0], k2.沿线, k2.汉中, {opacity: 0.55}),
    fill(['陕西'], P[1], k2.沿线 + 1.2, k2.汉中, {opacity: 0.55}),
    fill(['河南'], P[2], k2.沿线 + 2.4, k2.汉中, {opacity: 0.55}),
    fill(['安徽'], P[3], k2.沿线 + 3.6, k2.汉中, {opacity: 0.55}),
    fill(['江苏'], P[5], k2.沿线 + 4.8, k2.汉中, {opacity: 0.55}),
    fill(['汉中市'], P[1], k2.汉中, undefined, {blink: true}),
    fill(['信阳市'], P[2], k2.信阳, undefined, {blink: true}),
    fill(['江苏', '安徽'], '#ffffff', k2.苏皖, k2.淮北徽州, {opacity: 0.25, stroke: C.gold, strokeWidth: 3}),
    fill(['淮北市'], P[3], k2.淮北徽州),
    fill(['黄山市'], P[6], k2.淮北徽州 + 1.5),
  ],
  markers: [
    lbl([110.5, 37.6], '线北：吃面 · 种麦 · 有暖气', k2.南北, undefined, {fontSize: 32, color: '#ffd9a0'}),
    lbl([110.5, 29.2], '线南：吃米 · 种稻 · 冬天硬扛', k2.南北 + 1.5, undefined, {fontSize: 32, color: '#a8e0ff'}),
    lbl([108.5, 34.5], '1月0℃ · 年降水800毫米', k2.等温线, k2.南北, {fontSize: 26, color: C.gold}),
    mk(PT.汉中, '汉中', k2.汉中, undefined, {color: P[1], sub: '秦岭以南，属陕西'}),
    mk(PT.信阳, '信阳', k2.信阳, undefined, {color: P[2], sub: '淮河以南，属河南', align: 'end'}),
    mk([116.8, 33.95], '淮北：面条和馍', k2.淮北徽州, undefined, {color: P[3]}),
    mk(PT.徽州, '徽州：米饭', k2.淮北徽州 + 1.5, undefined, {color: P[6]}),
  ],
  captions: [cap('线经过的几个省，几乎都骑在线上', k2.沿线 + 5.5, k2.汉中)],
};

// ───────── RM03 长江、黄河与南岭 ─────────
const k3 = D.RM03;
const RM03: Spec = {
  title: '长江、黄河、南岭，也没拦住省界',
  cams: seq([119.5, 32.3, 4.2], [k3.河南, 115.5, 34.6, 3.6], [k3.南岭, 111.5, 24.5, 2.6]),
  routes: [
    river(CHANGJIANG, 0),
    river(HUANGHE_NOW, k3.河南, {until: k3['1128'] - 0.5}),
    line(HUANGHE_1128, k3['1128'], k3['1128'] + 4, {color: C.oldRiver, width: 6, until: k3['1855'] + 1}),
    line(HUANGHE_1855, k3['1855'] + 0.5, k3['1855'] + 3, {color: C.river, width: 6}),
    ridge(NANLING, k3.南岭),
  ],
  fills: [
    fill(['上海'], P[5], 0, k3.上海 + 3),
    fill(['江苏'], P[5], 0, k3.河南, {opacity: 0.7}),
    fill(['上海'], P[8], k3.上海 + 3, k3.河南),
    fill(['安徽'], P[3], k3.跨江, k3.河南, {opacity: 0.6}),
    fill(['河南'], P[2], k3.河南, k3.南岭, {opacity: 0.5}),
    fill(HN_N, P[2], k3.河南 + 1, k3.南岭, {blink: true, stroke: C.gold, strokeWidth: 2}),
    fill(['广东'], COL.gd, k3.两广, undefined, {opacity: 0.75}),
    fill(['广西'], COL.gx, k3.两广 + 0.8, undefined, {opacity: 0.75}),
    fill(GX_C, COL.gd, k3.两广 + 0.8, k3.广西海 + 2),
  ],
  markers: [
    mk(PT.上海, '上海', k3.上海, k3.河南, {color: P[8], sub: '1927年从江苏分出'}),
    mk(PT.南京, '南京', k3.跨江, k3.河南, {align: 'end'}),
    mk(PT.扬州, '扬州', k3.跨江 + 0.8, k3.河南),
    mk(PT.徐州, '徐州：中原官话', k3.方言, k3.河南, {color: '#ffb36b'}),
    mk(PT.苏州, '苏州：吴语', k3.方言 + 1, k3.河南, {color: '#9fd6ff', dy: 40}),
    lbl([114.0, 35.6], '黄河以北，也归河南', k3.河南 + 1, k3.南岭, {fontSize: 30, color: C.gold}),
    mk(PT.新乡, '新乡', k3.河南 + 1.5, k3.南岭),
    lbl([118.0, 33.5], '1128年 黄河夺淮入海', k3['1128'] + 1, k3['1855'], {fontSize: 30, color: C.oldRiver}),
    lbl([119.6, 34.6], '废黄河', k3.废黄河, k3.南岭, {fontSize: 28, color: C.oldRiver}),
    mk(PT.铜瓦厢, '铜瓦厢', k3['1855'], k3.南岭, {color: C.river, sub: '1855年决口改道'}),
    lbl([112.8, 25.75], '南 岭', k3.南岭 + 1, undefined, {fontSize: 34, color: C.ridge}),
    lbl([113.4, 23.4], '广南东路→广东', k3.两广, undefined, {fontSize: 32}),
    lbl([108.4, 23.9], '广南西路→广西', k3.两广 + 0.8, undefined, {fontSize: 32}),
    lbl([108.9, 21.1], '这段海岸原属广东', k3.广西海, undefined, {fontSize: 26, color: C.gold}),
  ],
  legend: [
    {color: C.river, label: '今天的河道'},
    {color: C.oldRiver, label: '1128—1855年的黄河'},
  ],
};

// ───────── RM04 直线边界（静态图）─────────
const RM04: Spec = {
  title: '拿尺子画的直线 vs 中国的省界',
  cams: seq([25, 22, 0.3]),
  fills: [
    fill(['w:840', 'w:124'], '#6a7f9a', 0, undefined, {opacity: 0.8}),
    fill(['w:818', 'w:434', 'w:729', 'w:148', 'w:562', 'w:012', 'w:466', 'w:478'], '#9a7a52', 0, undefined, {opacity: 0.8}),
  ],
  routes: [line([[-123, 49], [-95, 49]], 0, 0.1, {color: C.gold, width: 4})],
  markers: [
    lbl([-88, 49], '北纬49度：直线国界', 0, undefined, {fontSize: 30, color: C.gold, align: 'start', dx: 14}),
    lbl([20, 21], '非洲：会议桌上画的直线', 0, undefined, {fontSize: 30, color: C.gold}),
    lbl([104, 33], '中国：弯弯曲曲的省界', 0, undefined, {fontSize: 30, color: C.gold}),
  ],
  note: '示意图',
};

// ───────── RM05 汉中：四川的北大门 ─────────
const k5 = D.RM05;
const RM05: Spec = {
  title: '汉中：进四川的北大门',
  cams: seq([107.2, 32.6, 5.2], [k5.盆地, 106.0, 31.6, 4.6], [k5.剑门, 106.3, 32.3, 5.6]),
  fills: [
    fill(['四川', '重庆'], COL.sc, 0, undefined, {opacity: 0.55}),
    fill(['陕西'], COL.sx, 0, undefined, {opacity: 0.55}),
    fill(['汉中市'], COL.sc, k5.归四川, k5.归陕西, {stroke: '#ffffff', strokeWidth: 3}),
    fill(['汉中市'], COL.sx, k5.归陕西, undefined, {stroke: '#ffffff', strokeWidth: 3}),
  ],
  routes: [
    ridge(QINLING, k5.地形),
    ridge(DABASHAN, k5.地形 + 1),
    river(HANJIANG, k5.地形 + 2),
    line([PT.西安, [107.6, 33.8], PT.汉中, [106.0, 32.6], PT.剑门关, PT.成都], k5.路线, k5.路线 + 5, {color: C.gold, dashed: true, arrow: true, width: 5}),
    line(QINLING, k5.归四川, k5.归四川 + 0.3, {color: COL.sc, width: 16, until: k5.归陕西, glow: true}),
  ],
  markers: [
    lbl([108.4, 34.25], '秦 岭', k5.地形, undefined, {color: C.ridge}),
    lbl([108.2, 32.0], '大巴山', k5.地形 + 1, undefined, {color: C.ridge, fontSize: 30}),
    mk(PT.西安, '关中·西安', k5.地形),
    mk(PT.汉中, '汉中盆地', k5.地形 + 0.6, undefined, {color: C.gold}),
    lbl([105.2, 30.4], '四川盆地', k5.地形 + 1.2, undefined, {color: '#bff0d8'}),
    lbl([107.6, 34.6], '汉中归四川：秦岭成了四川的城墙', k5.归四川, k5.归陕西, {fontSize: 28, color: COL.sc}),
    lbl([106.6, 32.75], '北大门开在别人家院子里', k5.归陕西 + 0.5, k5.盆地 + 2, {fontSize: 28, color: COL.sx}),
    mk(PT.剑门关, '剑门关', k5.剑门, undefined, {kind: 'gate', color: C.gold, sub: '一夫当关，万夫莫开'}),
  ],
  captions: [cap('蜀道之难，难于上青天', k5.蜀道, k5.剑门)],
};

// ───────── RM06 割据与邓艾偷渡阴平 ─────────
const k6 = D.RM06;
const REG = [
  {text: '公孙述', at: k6.公孙述},
  {text: '刘备', at: k6.刘备},
  {text: '成汉', at: k6.成汉},
  {text: '前蜀·后蜀', at: k6.前后蜀},
  {text: '明玉珍', at: k6.明玉珍},
  {text: '张献忠', at: k6.张献忠},
];
const RM06: Spec = {
  title: '263年：邓艾绕过剑门关',
  cams: seq([104.8, 30.6, 3.4], [k6.魏军, 105.4, 31.9, 6.0]),
  fills: [fill(['四川', '重庆'], COL.sc, 0, undefined, {opacity: 0.5})],
  routes: [
    line([PT.汉中, [106.0, 32.6], PT.剑门关], k6.魏军, k6.魏军 + 3, {color: C.red, width: 7, arrow: true}),
    line([[106.3, 33.6], PT.阴平, [104.95, 32.4], PT.江油, PT.绵竹, PT.成都], k6.邓艾, k6.成都 + 1, {color: C.gold, width: 5, dashed: true, arrow: true}),
  ],
  markers: [
    mk(PT.剑门关, '剑门关', k6.魏军, undefined, {kind: 'gate', color: C.gold, sub: '姜维死守'}),
    mk(PT.阴平, '阴平', k6.邓艾, undefined, {color: C.gold, align: 'end'}),
    lbl([104.2, 32.25], '七百多里无人山路', k6.邓艾 + 1, undefined, {fontSize: 26, color: C.gold}),
    lbl([104.0, 31.95], '裹毡滚下悬崖', k6.滚, undefined, {fontSize: 26, color: C.gold}),
    mk(PT.成都, '成都', k6.成都, undefined, {color: C.red, pulse: true, sub: '刘禅出城投降', align: 'end'}),
    lbl([106.0, 32.0], '人家压根没从关前过', k6.没从关前过, k6.蜀先乱, {fontSize: 28, color: C.gold}),
  ],
  captions: [cap('天下未乱蜀先乱，天下已治蜀未治', k6.蜀先乱)],
  htmlExtra: (t) => (
    <>
      <Card t={t} from={k6.割据} until={k6.另辟蹊径} title="在四川关起门当过皇帝的" lines={[]} x={680} y={262} w={560} />
      <Chips t={t} items={REG} until={k6.另辟蹊径} y={380} />
    </>
  ),
};

// ───────── RM07 汉中划归陕西 ─────────
const k7 = D.RM07;
const RM07: Spec = {
  title: '元朝起，汉中一直归陕西',
  cams: seq([107.5, 32.2, 3.6]),
  fills: [
    fill(['四川', '重庆'], COL.sc, 0, undefined, {opacity: 0.55}),
    fill(['陕西'], COL.sx, 0, undefined, {opacity: 0.55}),
    fill(['汉中市'], COL.sx, k7.元, undefined, {stroke: '#ffffff', strokeWidth: 3}),
  ],
  routes: [
    ridge(QINLING, 0),
    line([PT.西安, [107.6, 33.8], PT.汉中, [106.0, 32.6], PT.成都], k7.南下, k7.南下 + 3.5, {color: C.red, width: 7, arrow: true}),
  ],
  markers: [
    mk(PT.汉中, '汉中', 0, undefined, {color: C.gold}),
    mk(PT.成都, '成都', 0, undefined, {align: 'end'}),
    lbl([108.4, 34.3], '秦 岭', 0, undefined, {color: C.ridge}),
    lbl([106.4, 31.4], '北方的兵一抬脚就进四川', k7.南下 + 1, k7.汉王, {fontSize: 28, color: C.red}),
    lbl([107.2, 33.55], '说话吃饭像四川，户口写陕西', k7.别扭, k7.汉王, {fontSize: 26, color: C.gold}),
  ],
  htmlExtra: (t) => (
    <>
      <Chips t={t} items={[{text: '元', at: k7.元}, {text: '明', at: k7.明}, {text: '清', at: k7.清}, {text: '今天', at: k7.今}]} until={k7.汉王} />
      <Card t={t} from={k7.汉王} title="汉中 → 汉王 → 汉朝" lines={['项羽封刘邦为汉王，王巴蜀、汉中', '国号"汉"，汉人、汉字、汉语都从这儿来']} x={1240} y={300} w={600} />
    </>
  ),
};

// ───────── RM08 贞观十道 ─────────
const k8 = D.RM08;
const DAO: {name: string; ids: string[]; at: LonLat}[] = [
  {name: '关内道', ids: [...SX_NM, '宁夏', '鄂尔多斯市'], at: [108.6, 37.0]},
  {name: '河东道', ids: ['山西'], at: [112.3, 37.6]},
  {name: '河北道', ids: ['河北', '北京', '天津', ...HN_N], at: [115.6, 38.6]},
  {name: '河南道', ids: [...HN_M, '山东', ...SU_N, ...AN_N], at: [116.0, 35.2]},
  {name: '山南道', ids: ['湖北', ...SX_S, '重庆', '南阳市'], at: [111.0, 31.2]},
  {name: '陇右道', ids: ['甘肃', '青海'], at: [99.5, 37.0]},
  {name: '淮南道', ids: [...SU_M, ...AN_M, '信阳市'], at: [118.2, 32.4]},
  {name: '江南道', ids: ['浙江', '福建', '江西', '湖南', '上海', '贵州', ...SU_S, ...AN_S], at: [115.0, 27.6]},
  {name: '剑南道', ids: ['四川'], at: [103.0, 30.4]},
  {name: '岭南道', ids: ['广东', '广西', '海南'], at: [111.0, 23.3]},
];
const RM08: Spec = {
  title: '唐朝：顺着山川分十道',
  cams: seq([109, 30.3, 1.45], [k8.节度使, 114.5, 37.6, 3.0]),
  fills: [
    ...DAO.map((d, i) => fill(d.ids, P[i], k8.十道 + i * 0.5, undefined, {opacity: 0.6})),
    fill(['河北', '北京', '天津'], '#ffffff', k8.三镇, undefined, {opacity: 0.15, stroke: C.gold, strokeWidth: 6, blink: true}),
  ],
  routes: [ridge(QINLING, k8.十道), ridge(TAIHANG, k8.城墙), river(HUANGHE_NOW, k8.十道, {opacity: 0.8})],
  markers: [
    ...DAO.map((d, i) => lbl(d.at, d.name, k8.十道 + i * 0.5 + 0.3, k8.节度使, {fontSize: 30})),
    lbl([116.0, 39.5], '河北三镇', k8.三镇, undefined, {fontSize: 40, color: C.gold}),
    lbl([113.0, 38.6], '太行山', k8.城墙, undefined, {fontSize: 28, color: C.ridge}),
  ],
  captions: [cap('627年 贞观十道 · 因山川形便', k8.十道 + 1, k8.十五道), cap('733年 细分成十五道', k8.十五道, k8.监察 + 1), cap('一百五十来年，一直熬到唐朝亡国', k8.三镇 + 2, k8.城墙)],
};

// ───────── RM09 元朝行省 vs 四条老边界 ─────────
const k9 = D.RM09;
const YUAN = {
  腹里: {ids: ['河北', '北京', '天津', '山西', '山东', ...HN_N], at: [115.5, 37.5] as LonLat, c: P[2]},
  陕西: {ids: ['陕西', '宁夏'], at: [108.6, 35.6] as LonLat, c: P[1]},
  河南江北: {ids: [...HN_M, '南阳市', '信阳市', ...HB_N, ...AN_N, ...AN_M, ...SU_N, ...SU_M], at: [115.0, 32.6] as LonLat, c: P[0]},
  江西: {ids: ['江西', '广东'], at: [115.0, 25.6] as LonLat, c: P[5]},
  湖广: {ids: ['湖南', ...HB_S, '广西', '海南', '贵州'], at: [110.0, 26.5] as LonLat, c: P[3]},
  江浙: {ids: ['浙江', '福建', '上海', ...SU_S, ...AN_S], at: [119.2, 28.0] as LonLat, c: P[7]},
  四川: {ids: ['四川', '重庆'], at: [103.5, 30.3] as LonLat, c: P[4]},
  云南: {ids: ['云南'], at: [101.5, 24.8] as LonLat, c: P[9]},
  甘肃: {ids: ['甘肃'], at: [100.5, 39.0] as LonLat, c: P[10]},
  辽阳: {ids: ['辽宁', '吉林', '黑龙江'], at: [126.5, 44.5] as LonLat, c: P[6]},
};
const yf = (n: keyof typeof YUAN, from: number) => fill(YUAN[n].ids, YUAN[n].c, from, undefined, {opacity: 0.62});
const yl = (n: keyof typeof YUAN, from: number) => lbl(YUAN[n].at, n === '腹里' ? '腹里' : `${n}行省`, from + 0.3, undefined, {fontSize: 30});
const BORDER = (pts: LonLat[], from: number, off: number) => line(pts, from, from + 1.5, {color: '#ffffff', width: 8, glow: true, until: off});
const RM09: Spec = {
  title: '元朝划行省：专挑山川反着来',
  cams: seq([112, 32.5, 1.7], [k9.全图, 110, 34, 1.35]),
  fills: [
    yf('陕西', k9.秦岭), yf('河南江北', k9.淮河), yf('江西', k9.南岭), yf('湖广', k9.湖广), yf('腹里', k9.太行),
    yf('江浙', k9.全图), yf('四川', k9.全图 + 0.4), yf('云南', k9.全图 + 0.8), yf('甘肃', k9.全图 + 1.2), yf('辽阳', k9.全图 + 1.6),
  ],
  routes: [
    BORDER(QINLING, k9.反着来, k9.秦岭 + 1.5),
    BORDER(HUAIHE, k9.反着来 + 0.5, k9.淮河 + 1.5),
    BORDER(NANLING, k9.反着来 + 1, k9.南岭 + 1.5),
    BORDER(TAIHANG, k9.反着来 + 1.5, k9.太行 + 1.5),
  ],
  markers: [
    lbl([108.5, 33.4], '秦岭', k9.反着来, k9.秦岭 + 1.5, {fontSize: 28}),
    lbl([116.5, 33.0], '淮河', k9.反着来 + 0.5, k9.淮河 + 1.5, {fontSize: 28}),
    lbl([113.0, 24.6], '南岭', k9.反着来 + 1, k9.南岭 + 1.5, {fontSize: 28}),
    lbl([112.9, 37.6], '太行山', k9.反着来 + 1.5, k9.太行 + 1.5, {fontSize: 28}),
    yl('陕西', k9.秦岭), yl('河南江北', k9.淮河), yl('江西', k9.南岭), yl('湖广', k9.湖广), yl('腹里', k9.太行),
    yl('江浙', k9.全图), yl('四川', k9.全图 + 0.4), yl('云南', k9.全图 + 0.8), yl('甘肃', k9.全图 + 1.2), yl('辽阳', k9.全图 + 1.6),
  ],
  captions: [cap('四条老边界，一条没留', k9.一条没留, k9.全图 + 3)],
};

// ───────── RM10 南直隶与江北 ─────────
const k10 = D.RM10;
const RM10: Spec = {
  title: '明朝的南直隶：跨长江、淮河',
  cams: seq([117.6, 32.3, 3.6], [k10.合肥, 117.6, 31.9, 4.6], [k10.天堑, 116.0, 31.0, 2.4]),
  fills: [
    fill(['江苏', '安徽', '上海'], P[7], k10.直隶, undefined, {opacity: 0.55, stroke: C.gold, strokeWidth: 3}),
  ],
  routes: [
    river(CHANGJIANG, k10.跨江淮),
    river(HUAIHE, k10.跨江淮 + 0.8),
    line(CHANGJIANG, k10.天堑, k10.天堑 + 3, {color: C.red, width: 12, glow: true, until: k10.两岸}),
  ],
  markers: [
    mk(PT.南京, '南京', k10.直隶, undefined, {color: C.gold, sub: '京师', align: 'end'}),
    mk(PT.凤阳, '凤阳', k10.凤阳, undefined, {color: C.gold, sub: '朱元璋老家 · 明中都'}),
    lbl([118.9, 32.75], '江北', k10.江北, k10.天堑, {fontSize: 36, color: C.gold}),
    mk(PT.合肥, '合肥', k10.合肥, undefined, {color: C.red, pulse: true, align: 'end'}),
    lbl([112.0, 29.4], '划江而治？', k10.天堑, k10.两岸, {fontSize: 40, color: C.red}),
  ],
  captions: [cap('东晋 · 南朝 · 南宋：靠长江偏安南方', k10.划江, k10.两岸 + 2)],
  htmlExtra: (t) => (
    <>
      <Card t={t} from={k10.三司} until={k10.直隶} title="一个省，三个衙门" lines={['布政使：民政、钱粮', '按察使：司法', '都指挥使：军队']} x={1260} y={300} w={520} />
      <Card t={t} from={k10.孙十万} until={k10.缓冲 + 2} title="孙十万" lines={['孙权号称十万人攻合肥', '张辽带八百人冲阵']} color={C.red} x={1260} y={300} w={500} />
    </>
  ),
};

// ───────── RM11 广西丢海与贵州拼省 ─────────
const k11 = D.RM11;
const RM11: Spec = {
  title: '广西丢了海，贵州拼成省',
  cams: seq([109.5, 23.0, 3.6], [k11.贵州, 107.0, 26.6, 3.4]),
  fills: [
    fill(['广东'], COL.gd, 0, undefined, {opacity: 0.6}),
    fill(['广西'], COL.gx, 0, undefined, {opacity: 0.6}),
    fill(GX_C, COL.gx, 0, k11.钦廉 + 1.5),
    fill(GX_C, COL.gd, k11.钦廉 + 1.5, undefined, {stroke: C.gold, strokeWidth: 3}),
    fill(['贵州'], COL.gz, k11.贵州, undefined, {opacity: 0.75, stroke: C.gold, strokeWidth: 3}),
    fill(['湖南'], P[3], k11.拼, undefined, {opacity: 0.35}),
    fill(['四川', '重庆'], COL.sc, k11.拼, undefined, {opacity: 0.35}),
    fill(['云南'], P[9], k11.拼, undefined, {opacity: 0.35}),
  ],
  routes: [
    line([[110.6, 27.4], [108.8, 27.0]], k11.拼 + 0.3, k11.拼 + 1.5, {color: P[3], width: 6, arrow: true}),
    line([[106.2, 29.2], [106.6, 27.6]], k11.拼 + 0.8, k11.拼 + 2, {color: COL.sc, width: 6, arrow: true}),
    line([[103.4, 26.2], [105.0, 26.2]], k11.拼 + 1.3, k11.拼 + 2.5, {color: P[9], width: 6, arrow: true}),
    line(YIDAO, k11.驿道, k11.驿道 + 4, {color: C.gold, width: 6, glow: true}),
  ],
  markers: [
    lbl([109.0, 21.2], '钦州·廉州 → 广东', k11.钦廉 + 1.5, k11.贵州, {fontSize: 30, color: C.gold}),
    lbl([108.6, 23.6], '广西：没有出海口', k11.内陆, k11.贵州, {fontSize: 32}),
    lbl([108.5, 28.6], '1413年 贵州建省', k11.贵州 + 0.5, undefined, {fontSize: 32, color: C.gold}),
    lbl([111.2, 27.8], '湖广', k11.拼, undefined, {fontSize: 28}),
    lbl([105.6, 29.6], '四川', k11.拼, undefined, {fontSize: 28}),
    lbl([102.6, 26.6], '云南', k11.拼, undefined, {fontSize: 28}),
    mk(PT.贵阳, '贵阳', k11.贵阳, undefined, {color: C.gold, sub: '驿道上 · 全省正中'}),
    mk(PT.昆明, '昆明', k11.驿道 + 3, undefined, {align: 'end'}),
  ],
  captions: [cap('开一线通云南', k11.驿道 + 0.5, k11.贵阳 + 2)],
};

// ───────── RM12 江南东西一刀 ─────────
const k12 = D.RM12;
const RM12: Spec = {
  title: '清初江南省：南北切，还是东西切？',
  cams: seq([118.2, 32.0, 3.7], [k12.吵, 119.2, 32.9, 4.6]),
  subBorders: ['江苏'],
  fills: [
    fill(['江苏', '安徽', '上海'], P[7], k12.江南省, k12.东西切, {opacity: 0.6}),
    fill(['江苏', '上海'], P[5], k12.东西切, k12.方言, {opacity: 0.65}),
    fill(['安徽'], P[0], k12.东西切 + 0.5, undefined, {opacity: 0.65}),
    fill(['徐州市'], '#e8964a', k12.方言),
    fill([...SU_M, '南京市', '镇江市', '连云港市', '宿迁市'], '#c9b03c', k12.方言 + 0.8),
    fill(['苏州市', '无锡市', '常州市', '上海'], '#5fb4e8', k12.方言 + 1.6),
  ],
  routes: [
    line(CHANGJIANG.slice(12), k12.南北切, k12.南北切 + 2, {color: '#ffffff', width: 6, dashed: true, until: k12.东西切}),
  ],
  markers: [
    lbl([118.0, 31.0], '✕ 不这么切', k12.南北切 + 2, k12.东西切, {fontSize: 34, color: C.red}),
    lbl([119.6, 33.3], '江苏', k12.东西切, k12.方言, {fontSize: 44}),
    lbl([117.0, 32.3], '安徽', k12.东西切 + 0.5, undefined, {fontSize: 44}),
    mk(PT.南京, '江宁', k12.省名, k12.方言, {color: C.gold}),
    mk(PT.苏州, '苏州', k12.省名, k12.方言, {color: C.gold}),
    mk(PT.安庆, '安庆', k12.省名 + 1, undefined, {color: C.gold, align: 'end'}),
    mk(PT.徽州, '徽州', k12.省名 + 1, undefined, {color: C.gold}),
    lbl([118.6, 30.5], '每个省：富江南 + 穷淮北', k12.穷富, k12.衙门, {fontSize: 30, color: C.gold}),
    mk([118.8, 32.3], '安徽衙门在南京', k12.衙门, k12['1760'], {kind: 'star', color: P[0], dy: -30, align: 'middle'}),
    mk(PT.安庆, '1760年 安徽衙门搬到安庆', k12['1760'], k12.方言, {kind: 'star', color: P[0], dy: 46, align: 'middle'}),
    lbl([117.6, 34.6], '中原官话', k12.方言, undefined, {fontSize: 28, color: '#ffd0a0'}),
    lbl([119.6, 33.2], '江淮官话', k12.方言 + 0.8, undefined, {fontSize: 28, color: '#fff2a0'}),
    lbl([120.6, 31.2], '吴语', k12.方言 + 1.6, undefined, {fontSize: 28, color: '#c8ecff'}),
    mk(PT.沛县, '沛县：刘邦', k12.楚汉, undefined, {color: C.red, align: 'end'}),
    mk(PT.宿迁, '宿迁：项羽', k12.楚汉 + 0.8, undefined, {color: C.red}),
  ],
  captions: [cap('1667年 东边江苏，西边安徽', k12.东西切 + 0.5, k12.省名 + 3), cap('十三个地级市："十三太保"', k12.十三太保, k12.楚汉)],
};

// ───────── RM13 清朝分省与总督 ─────────
const k13 = D.RM13;
const RM13: Spec = {
  title: '清朝：拆大省，上面再压总督',
  cams: seq([110, 31, 1.9], [k13.雍正, 106.5, 26.5, 3.0], [k13.清末, 108, 36, 1.2]),
  fills: [
    fill(['湖北', '湖南'], P[3], 0, k13.湖广 + 1.5, {opacity: 0.6}),
    fill(['湖北'], P[3], k13.湖广 + 1.5, undefined, {opacity: 0.6}),
    fill(['湖南'], P[5], k13.湖广 + 1.5, undefined, {opacity: 0.6}),
    fill(['陕西', '甘肃', '宁夏'], P[1], 0, k13.陕甘 + 1, {opacity: 0.6}),
    fill(['陕西'], P[1], k13.陕甘 + 1, undefined, {opacity: 0.6}),
    fill(['甘肃', '宁夏'], P[10], k13.陕甘 + 1, undefined, {opacity: 0.6}),
    fill(['江苏', '安徽', '上海', '江西'], '#ffffff', k13.两江, k13.十八省 + 2, {opacity: 0.12, stroke: C.gold, strokeWidth: 5, dash: true}),
    fill(['湖北', '湖南'], '#ffffff', k13.湖广督, k13.十八省 + 2, {opacity: 0.12, stroke: '#9fd6ff', strokeWidth: 5, dash: true}),
    fill(['广东', '广西', '海南'], '#ffffff', k13.两广, k13.十八省 + 2, {opacity: 0.12, stroke: '#ffb3c8', strokeWidth: 5, dash: true}),
    fill(['贵州'], COL.gz, k13.雍正, undefined, {opacity: 0.7}),
    fill(['四川', '重庆'], COL.sc, k13.雍正, undefined, {opacity: 0.5}),
    fill(['广西'], COL.gx, k13.雍正, undefined, {opacity: 0.5}),
    fill(['黔西南布依族苗族自治州'], COL.gx, k13.雍正, k13['1727'] + 1),
    fill(['黔西南布依族苗族自治州'], COL.gz, k13['1727'] + 1, undefined, {stroke: C.gold, strokeWidth: 3}),
    fill(['遵义市'], COL.sc, k13.雍正, k13['1728'] + 1),
    fill(['遵义市'], COL.gz, k13['1728'] + 1, undefined, {stroke: C.gold, strokeWidth: 3}),
    fill(['新疆'], P[11], k13.清末 + 0.5, undefined, {opacity: 0.6}),
    fill(['台湾'], P[12], k13.清末 + 1.2, undefined, {opacity: 0.7}),
    fill(['辽宁', '吉林', '黑龙江'], P[6], k13.清末 + 1.9, undefined, {opacity: 0.6}),
  ],
  routes: [river(HONGSHUIHE, k13['1727'], {width: 4})],
  markers: [
    lbl([112.3, 31.2], '湖北', k13.湖广 + 1.5, k13.雍正, {fontSize: 32}),
    lbl([111.6, 27.4], '湖南', k13.湖广 + 1.5, k13.雍正, {fontSize: 32}),
    mk(PT.洞庭湖, '洞庭湖', k13.湖广 + 1.5, k13.雍正, {color: C.river}),
    lbl([108.8, 35.2], '陕西', k13.陕甘 + 1, k13.雍正, {fontSize: 32}),
    lbl([103.6, 36.0], '甘肃', k13.陕甘 + 1, k13.雍正, {fontSize: 32}),
    lbl([117.2, 29.2], '两江总督', k13.两江, k13.十八省 + 2, {fontSize: 30, color: C.gold}),
    lbl([112.0, 29.2], '湖广总督', k13.湖广督, k13.十八省 + 2, {fontSize: 30, color: '#9fd6ff', dy: 50}),
    lbl([110.5, 23.0], '两广总督', k13.两广, k13.十八省 + 2, {fontSize: 30, color: '#ffb3c8'}),
    lbl([105.0, 24.4], '1727 红水河以北 → 贵州', k13['1727'] + 1, k13.清末, {fontSize: 26, color: C.gold}),
    mk(PT.遵义, '遵义', k13['1728'] + 1, k13.清末, {color: C.gold, sub: '1728 四川 → 贵州'}),
  ],
  captions: [cap('关内十八省', k13.十八省, k13.雍正)],
  htmlExtra: (t) => {
    const a = vis(t, k13.清末, Infinity, 0.5);
    if (a <= 0) return null;
    const n = Math.round(18 + 4 * ramp(t, k13.清末 + 0.5, k13['22']));
    return (
      <div style={{position: 'absolute', right: 120, top: 300, opacity: a, background: C.panel, borderRadius: 14, padding: '16px 30px', color: C.text, textAlign: 'center'}}>
        <div style={{fontSize: 28, color: C.muted}}>清末</div>
        <div style={{fontSize: 84, fontWeight: 900, color: C.gold}}>{n}</div>
        <div style={{fontSize: 28}}>个省</div>
      </div>
    );
  },
};

// ───────── RM14 民国新省与东北九省 ─────────
const k14 = D.RM14;
const NE9: {name: string; ids: string[]; at: LonLat}[] = [
  {name: '辽宁', ids: ['沈阳市', '鞍山市', '营口市', '锦州市', '盘锦市', '葫芦岛市', '阜新市', '朝阳市', '大连市', '辽阳市'], at: [121.8, 40.9]},
  {name: '安东', ids: ['丹东市', '本溪市', '抚顺市', '通化市', '白山市'], at: [125.4, 41.6]},
  {name: '辽北', ids: ['铁岭市', '四平市', '辽源市', '通辽市'], at: [122.6, 43.4]},
  {name: '吉林', ids: ['长春市', '吉林市', '延边朝鲜族自治州', '松原市'], at: [127.6, 43.5]},
  {name: '松江', ids: ['哈尔滨市', '牡丹江市'], at: [128.8, 45.3]},
  {name: '合江', ids: ['佳木斯市', '鸡西市', '双鸭山市', '七台河市', '鹤岗市', '伊春市'], at: [131.0, 46.9]},
  {name: '黑龙江', ids: ['黑河市', '绥化市', '大兴安岭地区'], at: [126.6, 49.6]},
  {name: '嫩江', ids: ['齐齐哈尔市', '大庆市', '白城市'], at: [124.2, 46.9]},
  {name: '兴安', ids: ['呼伦贝尔市', '兴安盟'], at: [120.6, 49.3]},
];
const RM14: Spec = {
  title: '民国：边疆设新省，东北拆成九省',
  cams: seq([107, 39.2, 1.45], [k14['1939'], 102, 32.2, 1.9], [k14.东北, 125, 45.5, 2.4]),
  fills: [
    fill(['承德市', '赤峰市', '朝阳市'], P[0], k14['1928'], k14.东北, {opacity: 0.7}),
    fill(['张家口市', '锡林郭勒盟'], P[1], k14['1928'] + 0.8, k14.东北, {opacity: 0.7}),
    fill(['呼和浩特市', '包头市', '鄂尔多斯市', '巴彦淖尔市', '乌兰察布市', '乌海市'], P[2], k14['1928'] + 1.6, k14.东北, {opacity: 0.7}),
    fill(['宁夏', '阿拉善盟'], P[3], k14['1928'] + 2.4, k14.东北, {opacity: 0.7}),
    fill(['青海'], P[4], k14['1928'] + 3.2, k14.东北, {opacity: 0.7}),
    fill(['甘孜藏族自治州', '雅安市', '昌都市', '凉山彝族自治州'], P[5], k14['1939'], k14.东北, {opacity: 0.7}),
    fill(['辽宁', '吉林', '黑龙江'], P[6], k14.东北, k14.九省, {opacity: 0.6}),
    ...NE9.map((d, i) => fill(d.ids, P[i], k14.九省 + i * 0.45, undefined, {opacity: 0.7})),
  ],
  markers: [
    lbl([118.6, 41.6], '热河', k14['1928'], k14['1939']),
    lbl([115.0, 43.3], '察哈尔', k14['1928'] + 0.8, k14['1939']),
    lbl([109.0, 40.6], '绥远', k14['1928'] + 1.6, k14['1939']),
    lbl([104.0, 39.0], '宁夏', k14['1928'] + 2.4, k14['1939']),
    lbl([96.5, 35.6], '青海', k14['1928'] + 3.2, k14['1939']),
    lbl([99.8, 30.6], '西康', k14['1939'], k14.东北),
    ...NE9.map((d, i) => lbl(d.at, d.name, k14.九省 + i * 0.45 + 0.2, undefined, {fontSize: 30})),
  ],
  captions: [cap('1928年 新设五省', k14['1928'] + 0.5, k14['1939']), cap('1939年 西康', k14['1939'] + 0.5, k14.东北), cap('东北三省 → 九省', k14.九省, k14.用意)],
};

// ───────── RM15 平原省与六大区 ─────────
const k15 = D.RM15;
const REGIONS: {name: string; ids: string[]; at: LonLat}[] = [
  {name: '华北', ids: ['北京', '天津', '河北', '山西', '内蒙古'], at: [112.5, 41.5]},
  {name: '东北', ids: ['辽宁', '吉林', '黑龙江'], at: [126.5, 45.5]},
  {name: '华东', ids: ['上海', '江苏', '浙江', '安徽', '福建', '山东', '台湾'], at: [118.5, 31.0]},
  {name: '中南', ids: ['河南', '湖北', '湖南', '江西', '广东', '广西', '海南'], at: [112.5, 27.5]},
  {name: '西南', ids: ['四川', '重庆', '贵州', '云南', '西藏'], at: [96.0, 30.5]},
  {name: '西北', ids: ['陕西', '甘肃', '宁夏', '青海', '新疆'], at: [92.0, 39.5]},
];
const RM15: Spec = {
  title: '新中国初年：设了又撤的省',
  cams: seq([115.6, 35.6, 4.4], [k15.四省, 108, 37, 1.25]),
  fills: [
    fill([...HN_N, '聊城市', '菏泽市', '济宁市'], P[0], k15.平原省, k15.撤, {opacity: 0.75, stroke: C.gold, strokeWidth: 3}),
    fill(['张家口市', '锡林郭勒盟'], P[1], k15.四省 + 1.8, k15.四省 + 5.8),
    fill(['呼和浩特市', '包头市', '鄂尔多斯市', '巴彦淖尔市', '乌兰察布市', '乌海市'], P[2], k15.四省 + 1.8, k15.四省 + 6.4),
    fill(['承德市', '赤峰市', '朝阳市'], P[3], k15.四省 + 1.8, k15.四省 + 5.2),
    fill(['甘孜藏族自治州', '雅安市', '昌都市', '凉山彝族自治州'], P[5], k15.四省 + 1.8, k15.四省 + 5.8),
    ...REGIONS.map((r, i) => fill(r.ids, P[i * 2], k15.大区 + i * 0.4, k15.撤大区 + 1.5, {opacity: 0.6})),
  ],
  routes: [river(HUANGHE_NOW, 0)],
  markers: [
    mk(PT.新乡, '新乡', k15.平原省 + 1, k15.撤, {color: C.gold, sub: '平原省省会'}),
    lbl([115.6, 36.4], '平原省', k15.平原省 + 0.5, k15.撤, {fontSize: 44, color: C.gold}),
    lbl([115.6, 35.6], '1949—1952', k15.平原省 + 1, k15.撤, {fontSize: 30}),
    lbl([115.0, 43.0], '察哈尔', k15.四省 + 1.8, k15.四省 + 5.8),
    lbl([109.0, 40.6], '绥远', k15.四省 + 1.8, k15.四省 + 6.4),
    lbl([118.6, 41.6], '热河', k15.四省 + 1.8, k15.四省 + 5.2),
    lbl([99.8, 30.6], '西康', k15.四省 + 1.8, k15.四省 + 5.8),
    ...REGIONS.map((r, i) => lbl(r.at, r.name, k15.大区 + i * 0.4 + 0.2, k15.撤大区 + 1.5, {fontSize: 40})),
  ],
  captions: [cap('1949—1954 六大行政区', k15.大区 + 0.5, k15.撤大区 + 2)],
};

// ───────── RM16 钦州三次换省 ─────────
const k16 = D.RM16;
const RM16: Spec = {
  title: '广西的出海口：来回划了三次',
  cams: seq([109.0, 22.4, 5.4], [k16.运河, 108.8, 22.3, 6.6]),
  fills: [
    fill(['广东'], COL.gd, 0, undefined, {opacity: 0.6}),
    fill(['广西'], COL.gx, 0, undefined, {opacity: 0.6}),
    fill(GX_C, COL.gd, 0, k16['1952']),
    fill(GX_C, COL.gx, k16['1952'], k16['1955']),
    fill(GX_C, COL.gd, k16['1955'], k16['1965']),
    fill(GX_C, COL.gx, k16['1965'], undefined, {stroke: C.gold, strokeWidth: 3}),
  ],
  routes: [line(PINGLU, k16.运河 + 1, k16.运河 + 4, {color: C.canal, width: 7, glow: true})],
  markers: [
    mk(PT.钦州, '钦州', 0, undefined, {color: C.gold}),
    mk(PT.北海, '北海', 0, undefined, {color: C.gold}),
    mk(PT.南宁, '南宁', 0, undefined, {align: 'end'}),
    lbl([110.6, 21.9], '至今说粤语、吃早茶', k16.粤语, k16.运河, {fontSize: 28, color: C.gold}),
    lbl([109.6, 22.6], '平陆运河 2026年通航', k16.运河 + 2, undefined, {fontSize: 30, color: C.canal}),
  ],
  legend: [
    {color: COL.gd, label: '归广东'},
    {color: COL.gx, label: '归广西'},
  ],
  htmlExtra: (t) => {
    const y = t < k16['1952'] ? '1952年以前' : t < k16['1955'] ? '1952' : t < k16['1965'] ? '1955' : '1965';
    const who = t < k16['1952'] ? '广东' : t < k16['1955'] ? '广西' : t < k16['1965'] ? '广东' : '广西';
    const a = vis(t, 0, k16.粤语, 0.5);
    if (a <= 0) return null;
    return (
      <div style={{position: 'absolute', right: 120, top: 300, opacity: a, background: C.panel, borderRadius: 14, padding: '16px 34px', color: C.text, textAlign: 'center'}}>
        <div style={{fontSize: 64, fontWeight: 900, color: C.gold}}>{y}</div>
        <div style={{fontSize: 34, marginTop: 6}}>钦州一带归{who}</div>
      </div>
    );
  },
};

// ───────── RM17 内蒙古的柳叶 ─────────
const k17 = D.RM17;
const RM17: Spec = {
  title: '内蒙古：划出去十年，又划回来',
  cams: seq([113, 44, 1.6]),
  fills: [
    fill(['内蒙古'], P[4], k17['1947'], undefined, {opacity: 0.7}),
    fill(['黑龙江', '吉林', '辽宁', '河北', '山西', '陕西', '宁夏', '甘肃'], '#ffffff', k17.柳叶 + 1, k17['1969'], {opacity: 0.12, stroke: '#ffffff', strokeWidth: 2}),
    fill(['黑龙江'], P[6], k17['1969'], undefined, {opacity: 0.45}),
    fill(['吉林'], P[0], k17['1969'], undefined, {opacity: 0.45}),
    fill(['辽宁'], P[2], k17['1969'], undefined, {opacity: 0.45}),
    fill(['甘肃'], P[10], k17['1969'], undefined, {opacity: 0.45}),
    fill(['呼伦贝尔市'], P[6], k17['1969'] + 0.8, k17['1979']),
    fill(['通辽市'], P[0], k17['1969'] + 1.4, k17['1979']),
    fill(['赤峰市'], P[2], k17['1969'] + 2.0, k17['1979']),
    fill(['阿拉善盟'], P[10], k17.阿拉善, k17['1979']),
  ],
  markers: [
    lbl([111.0, 42.6], '内蒙古', k17['1947'], undefined, {fontSize: 44}),
    lbl([111.0, 41.6], '东西两千四百多公里 · 邻接八个省区', k17.柳叶, k17['1969'], {fontSize: 26, color: C.gold}),
    lbl([121.0, 49.3], '呼伦贝尔 → 黑龙江', k17['1969'] + 0.8, k17['1979'], {fontSize: 26}),
    lbl([122.0, 44.0], '哲里木 → 吉林', k17['1969'] + 1.4, k17['1979'], {fontSize: 26}),
    lbl([118.6, 42.0], '昭乌达 → 辽宁', k17['1969'] + 2.0, k17['1979'], {fontSize: 26}),
    lbl([102.0, 40.6], '阿拉善 → 甘肃、宁夏', k17.阿拉善, k17['1979'], {fontSize: 26}),
  ],
  htmlExtra: (t) => <Chips t={t} items={[{text: '1947 成立', at: k17['1947']}, {text: '1969 划出', at: k17['1969']}, {text: '1979 划回', at: k17['1979']}]} />,
};

// ───────── RM18 北三县是怎么被夹出来的 ─────────
const k18 = D.RM18;
const RM18: Spec = {
  title: '北三县：被北京、天津一前一后挤出来',
  cams: seq([116.9, 39.6, 3.8], [k18.挤, 117.1, 39.55, 5.4], [k18.燕郊, 116.7, 39.85, 6.8]),
  fills: [
    fill([...HEBEI_CITIES, ...LF_REST, ...LF3], COL.hebei, 0, undefined, {opacity: 0.8}),
    fill(BJ_IN, COL.bj, 0, undefined, {opacity: 0.85}),
    fill(TJ_IN, COL.tj, 0, undefined, {opacity: 0.85}),
    fill(BJ_1958, COL.hebei, 0, k18['1958'] + 0.5, {opacity: 0.8}),
    fill(BJ_1958, COL.bj, k18['1958'] + 0.5, undefined, {opacity: 0.85}),
    fill(TJ_1973, COL.hebei, 0, k18['1973'] + 0.5, {opacity: 0.8}),
    fill(TJ_1973, COL.tj, k18['1973'] + 0.5, undefined, {opacity: 0.85}),
    fill(LF3, COL.gold, k18.挤, undefined, {blink: true, stroke: '#fff4c2', strokeWidth: 3}),
    fill(['武清区'], COL.tj, k18.挤 + 1, k18.长出来 + 2, {stroke: C.red, strokeWidth: 5}),
  ],
  markers: [
    mk(PT.北京, '北京', 0, undefined, {color: COL.bj}),
    mk(PT.天津, '天津', 0, undefined, {color: COL.tj}),
    mk(PT.廊坊, '廊坊', 0, undefined, {color: '#a7bd7c', align: 'end'}),
    lbl([116.9, 40.5], '1958 通县等县并入北京', k18['1958'] + 0.5, k18['1973'], {fontSize: 28, color: '#ffb3a0'}),
    lbl([117.5, 39.0], '1973 五县并入天津', k18['1973'] + 0.5, k18.挤 + 2, {fontSize: 28, color: '#9fd6ff', dy: 60}),
    lbl([117.05, 39.45], '武清隔断', k18.挤 + 1, k18.长出来 + 2, {fontSize: 28, color: C.red}),
    lbl([117.05, 39.9], '北三县', k18.挤, undefined, {fontSize: 36, color: C.gold, dy: -40}),
    mk(PT.燕郊, '燕郊', k18.燕郊, undefined, {color: C.gold, sub: '常住约70万 · 河北人口最多的镇', align: 'end', pulse: true}),
  ],
};

// ───────── RM19 其他飞地（静态图）─────────
const RM19: Spec = {
  title: '中国的其他飞地',
  cams: seq([115, 38, 1.35]),
  fills: [
    fill(['北京'], COL.bj, 0),
    fill(['天津'], COL.tj, 0, undefined, {opacity: 0.5}),
    fill(['黑龙江'], P[6], 0, undefined, {opacity: 0.35}),
    fill(['贵州'], COL.gz, 0, undefined, {opacity: 0.6}),
    fill(['湖南'], P[3], 0, undefined, {opacity: 0.35}),
  ],
  markers: [
    mk([123.5, 47.9], '双河农场', 0, undefined, {color: COL.bj, sub: '北京 · 在黑龙江甘南 · 380平方公里'}),
    mk([117.6, 39.4], '清河农场', 0, undefined, {color: COL.bj, sub: '北京 · 在天津宁河 · 115平方公里'}),
    mk([109.5, 26.95], '地湖乡', 0, undefined, {color: COL.gz, sub: '贵州天柱 · 在湖南会同 · 30平方公里'}),
  ],
};

// ───────── RM20 海南建省与重庆直辖（静态图）─────────
const RM20: Spec = {
  title: '改革开放后的两次大调整',
  cams: seq([109, 25.5, 2.1]),
  fills: [
    fill(['广东'], COL.gd, 0, undefined, {opacity: 0.4}),
    fill(['海南'], P[0], 0, undefined, {stroke: C.gold, strokeWidth: 3}),
    fill(['四川'], COL.sc, 0, undefined, {opacity: 0.4}),
    fill(['重庆'], P[2], 0, undefined, {stroke: C.gold, strokeWidth: 3}),
  ],
  markers: [
    mk(PT.海口, '1988 海南建省', 0, undefined, {color: C.gold, sub: '从广东分出 · 最大经济特区'}),
    mk(PT.重庆, '1997 重庆直辖', 0, undefined, {color: C.gold, sub: '从四川分出 · 三峡移民'}),
  ],
};

// ───────── RM21 苏鲁豫皖交界（静态图）─────────
const RM21: Spec = {
  title: '四省交界：离哪个省会都远',
  cams: seq([116.3, 34.6, 3.6]),
  fills: [
    fill(['江苏'], P[5], 0, undefined, {opacity: 0.45}),
    fill(['山东'], P[2], 0, undefined, {opacity: 0.45}),
    fill(['河南'], P[0], 0, undefined, {opacity: 0.45}),
    fill(['安徽'], P[3], 0, undefined, {opacity: 0.45}),
  ],
  routes: [
    line([PT.宿州, PT.合肥], 0, 0.1, {color: C.gold, dashed: true, width: 4}),
    line([PT.商丘, PT.郑州], 0, 0.1, {color: C.gold, dashed: true, width: 4}),
    line([PT.菏泽, PT.济南], 0, 0.1, {color: C.gold, dashed: true, width: 4}),
  ],
  markers: [
    mk(PT.宿州, '宿州', 0, undefined, {color: C.red}),
    mk(PT.商丘, '商丘', 0, undefined, {color: C.red, align: 'end'}),
    mk(PT.菏泽, '菏泽', 0, undefined, {color: C.red, align: 'end'}),
    mk(PT.合肥, '合肥', 0, undefined, {sub: '安徽省会'}),
    mk(PT.郑州, '郑州', 0, undefined, {sub: '河南省会', align: 'end'}),
    mk(PT.济南, '济南', 0, undefined, {sub: '山东省会'}),
    lbl([116.6, 35.0], '离省会两三百公里', 0, undefined, {fontSize: 30, color: C.gold}),
  ],
};

// ───────── RM22 回到北三县（静态图）─────────
const RM22: Spec = {...beisanSpec(true), title: '北三县：几层道理叠出来的活样本', captions: []};

export const ALL_SPECS: Record<string, Spec> = {
  RM01, RM02, RM03, RM04, RM05, RM06, RM07, RM08, RM09, RM10, RM11,
  RM12, RM13, RM14, RM15, RM16, RM17, RM18, RM19, RM20, RM21, RM22,
};
