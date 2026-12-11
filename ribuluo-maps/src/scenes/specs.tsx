import React from 'react';
import {geoCircle} from 'd3-geo';
import type {Spec, Marker} from '../lib/MapScene';
import {fracAt, isDay, LonLat} from '../lib/geo';
import {ramp, vis} from '../lib/anim';
import {C, FONT} from '../lib/theme';
import {
  P,
  UK_HOME,
  DOMINIONS,
  BRITISH_INDIA,
  COLONIES,
  MANDATES,
  SPAIN_1580,
  PORTUGAL_1580,
  SOUTH_ASIA_1947,
  LATER_INDEP,
} from '../data/geo-data';

const WORLD = {lon: 15, lat: 8, zoom: 1.02};

// 右侧信息卡
const Panel: React.FC<{t: number; from: number; to?: number; children: React.ReactNode; top?: number}> = ({t, from, to, children, top = 270}) => {
  const a = vis(t, from, to ?? Infinity, 0.6);
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        right: 64,
        top,
        width: 560,
        background: C.panel,
        borderRadius: 18,
        padding: '28px 34px',
        color: C.text,
        opacity: a,
        transform: `translateY(${(1 - a) * 20}px)`,
        fontFamily: FONT,
        boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
      }}
    >
      {children}
    </div>
  );
};

const Big: React.FC<{children: React.ReactNode; color?: string}> = ({children, color}) => (
  <div style={{fontSize: 72, fontWeight: 900, color: color ?? C.text, lineHeight: 1.1}}>{children}</div>
);
const Small: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontSize: 28, color: C.muted, marginTop: 6, marginBottom: 18}}>{children}</div>
);

const empireLegend = [
  {color: C.britain, label: '英国本土及殖民地'},
  {color: C.britainSoft, label: '自治领'},
  {color: C.india, label: '英属印度'},
  {color: C.mandate, label: '委任统治地（一战后）'},
];

// ====================================================================
// RM01 开场：1920 年的大英帝国 + 面积对比
// ====================================================================
const squares = [
  {label: '英国本土', area: 24.4, color: C.britain, at: '英国本土方块'},
  {label: '广西', area: 23.8, color: '#4fb3a9', at: '广西方块'},
  {label: '中国', area: 960, color: '#e2b04a', at: '中国方块'},
  {label: '大英帝国（1920）', area: 3550, color: C.britain, at: '帝国方块'},
];
export const RM01: Spec = {
  title: '1920年的大英帝国',
  opening: ['为什么一个小小的英国', '能建起“日不落帝国”？'],
  subtitle: '地球上每四块陆地，就有一块插着英国旗',
  cams: [
    {t: 0, cam: WORLD},
    {t: 14, cam: {...WORLD, zoom: 1.08}},
  ],
  fills: [
    {ids: UK_HOME, color: C.britain, from: 1},
    {ids: DOMINIONS, color: C.britainSoft, from: 2.5, fade: 1.5},
    {ids: BRITISH_INDIA, color: C.india, from: 4, fade: 1.5},
    {ids: COLONIES, color: C.britain, from: 5.5, fade: 1.5},
    {ids: MANDATES, color: C.mandate, from: 7, fade: 1.5},
  ],
  legend: empireLegend,
  knobs: {标题消失: 3, 信息卡出现: 2, 面积数到头: 9, 信息卡消失: 15, 面积对比出现: 15, 英国本土方块: 16, 广西方块: 17.5, 中国方块: 21, 帝国方块: 24, 结论句出现: 26},
  htmlExtra: (t, k) => {
    const area = Math.round(3550 * ramp(t, k.信息卡出现, k.面积数到头));
    const comp = vis(t, k.面积对比出现, Infinity, 0.8);
    const maxSide = 600;
    const side = (a: number) => Math.sqrt(a / 3550) * maxSide;
    return (
      <>
        <Panel t={t} from={k.信息卡出现} to={k.信息卡消失}>
          <Big color={C.britain}>约{area}万</Big>
          <Small>平方公里 · 差不多三个半中国</Small>
          <Big>4亿多</Big>
          <Small>人口 · 占当时世界人口五分之一以上</Small>
        </Panel>
        {comp > 0 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `rgba(9,18,27,${0.98 * comp})`,
              fontFamily: FONT,
              color: C.text,
            }}
          >
            <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontSize: 48, fontWeight: 800, opacity: comp}}>
              面积对比（按比例）
            </div>
            <div style={{position: 'absolute', left: 120, right: 120, bottom: 110, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 70}}>
              {squares.map((s) => {
                const a = ramp(t, k[s.at], k[s.at] + 1);
                const sd = side(s.area) * (0.4 + 0.6 * a);
                return (
                  <div key={s.label} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: a}}>
                    <div style={{fontSize: 30, fontWeight: 700, marginBottom: 12, whiteSpace: 'nowrap'}}>{s.label}</div>
                    <div style={{fontSize: 24, color: C.muted, marginBottom: 14}}>{s.area >= 100 ? `${s.area}万km²` : `${s.area}万km²`}</div>
                    <div style={{width: sd, height: sd, background: s.color, borderRadius: 4, boxShadow: '0 0 30px rgba(0,0,0,0.5)'}} />
                  </div>
                );
              })}
            </div>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 130,
                textAlign: 'center',
                fontSize: 36,
                fontWeight: 800,
                opacity: ramp(t, k.结论句出现, k.结论句出现 + 1),
              }}
            >
              一个广西大小的岛国，管着三个半中国大的地盘
            </div>
          </div>
        ) : null}
      </>
    );
  },
  note: '面积为约数 · 疆域按今日国界近似',
};

// ====================================================================
// RM02 静态图：16 世纪 80 年代西班牙国王名下的领土
// ====================================================================
export const RM02: Spec = {
  title: '第一个"日不落帝国"：西班牙',
  subtitle: '16世纪80年代 · 1580年起西班牙国王兼任葡萄牙国王 · 另有意大利南部、米兰等地',
  cams: [{t: 0, cam: {lon: -15, lat: 8, zoom: 1.02}}],
  fills: [
    {ids: SPAIN_1580, color: C.spain, opacity: 0.85},
    {ids: PORTUGAL_1580, color: C.portugal, opacity: 0.85},
  ],
  legend: [
    {color: C.spain, label: '西班牙国王名下'},
    {color: C.portugal, label: '葡萄牙及其殖民地（1580年并入）'},
  ],
  markers: [
    {at: P.madrid, label: '马德里', align: 'start', dy: 30, color: C.spain},
    {at: P.lisbon, label: '里斯本', align: 'end', color: C.portugal},
    {at: P.manila, label: '马尼拉', align: 'start', dy: 30, color: C.spain},
    {at: P.goa, label: '果阿', align: 'end', color: C.portugal},
    {at: P.malacca, label: '马六甲', align: 'end', dy: 30, color: C.portugal},
    {at: P.macau, label: '澳门', align: 'end', dy: -10, color: C.portugal},
    {at: P.luanda, label: '罗安达', align: 'end', color: C.portugal},
    {at: P.mozambique, label: '莫桑比克', align: 'start', color: C.portugal},
  ],
  note: '示意图 · 美洲内陆多为名义控制 · 疆域按今日国界近似',
};

// ====================================================================
// RM03 1494 年托尔德西利亚斯条约
// ====================================================================
const LINE_LON = -46.6; // 佛得角群岛以西 370 里格，约西经 46.6 度
const meridian: LonLat[] = Array.from({length: 81}, (_, i) => [LINE_LON, -80 + i * 2] as LonLat);
export const RM03: Spec = {
  title: '1494年 一条线分了地球',
  subtitle: '《托尔德西利亚斯条约》· 罗马教皇主持',
  cams: [
    {t: 0, cam: {lon: -25, lat: 5, zoom: 1.5}},
    {t: 14, cam: {lon: -25, lat: 5, zoom: 1.6}},
  ],
  knobs: {西半边上色: 5, 东半边上色: 6.5},
  svgExtra: ({t, path, k}) => {
    const west = path(geoCircle().center([LINE_LON - 90, 0]).radius(90)());
    const east = path(geoCircle().center([LINE_LON + 90, 0]).radius(90)());
    return (
      <g>
        <path d={west ?? ''} fill={C.spain} fillOpacity={0.28 * ramp(t, k.西半边上色, k.西半边上色 + 1.5)} />
        <path d={east ?? ''} fill={C.portugal} fillOpacity={0.28 * ramp(t, k.东半边上色, k.东半边上色 + 1.5)} />
      </g>
    );
  },
  routes: [{pts: meridian, from: 1.5, to: 4.5, color: '#ffffff', width: 5, glow: true}],
  markers: [
    {at: P.capeVerde, label: '佛得角群岛', sub: '往西约2000公里画线', from: 0.8, align: 'start'},
    {at: [-95, 22], label: '归西班牙', from: 5.5, kind: 'none', align: 'middle', color: C.spain},
    {at: [5, 22], label: '归葡萄牙', from: 7, kind: 'none', align: 'middle', color: C.portugal},
    {at: [-40, -10], label: '巴西东部落在线东', sub: '后来成了葡萄牙的', from: 9, align: 'start', color: C.portugal},
  ],
  captions: [{text: '其他国家：一个都没被问过', from: 11.5}],
  note: '示意图 · 分界线约在西经46度',
};

// ====================================================================
// RM04 德雷克环球航行 1577—1580
// ====================================================================
const DRAKE: LonLat[] = [
  P.plymouth, [-12, 43], P.capeVerde, [-35, -5], [-48, -28], [-56, -35], [-67.7, -49.3], P.magellan, [-72.5, -54], [-75, -57],
  [-76, -48], [-71.6, -33], P.callao, [-81, -1], [-96, 15.7], P.california, [-160, 20], [134.5, 7.5], [126, 7], P.ternate,
  [120, -4], P.java, [90, -20], [50, -32], P.capeGood, [8, -20], P.sierraLeone, [-22, 30], P.plymouth,
];
const D0 = 1.5;
const D1 = 21;
const dAt = (i: number) => D0 + (D1 - D0) * fracAt(DRAKE, i);
export const RM04: Spec = {
  title: '德雷克的环球航行',
  subtitle: '1577—1580年 · "金鹿号"',
  cams: [{t: 0, cam: {lon: 20, lat: 2, zoom: 1.02}}],
  // 分两段画：第一段画到秘鲁外海，第二段从秘鲁画回英国，方便跟口播对上
  routes: [
    {pts: DRAKE.slice(0, 13), from: D0, to: dAt(12), color: C.route, width: 4, ship: true},
    {pts: DRAKE.slice(12), from: dAt(12), to: D1, color: C.route, width: 4, ship: true},
  ],
  markers: [
    {at: P.plymouth, label: '普利茅斯', sub: '1577年12月 5艘船出发', from: 0.5, until: D1 - 0.5, align: 'start', dy: -30},
    {at: P.magellan, label: '麦哲伦海峡', sub: '1578年', from: dAt(7), align: 'end'},
    {at: P.callao, label: '秘鲁外海', sub: '1579年 截获西班牙运银船', from: dAt(12), align: 'end', color: C.spain, pulse: true},
    {at: P.california, label: '加利福尼亚', sub: '1579年', from: dAt(15), align: 'end'},
    {at: P.ternate, label: '香料群岛', sub: '1579年', from: dAt(19), align: 'start'},
    {at: P.capeGood, label: '好望角', sub: '1580年', from: dAt(24), align: 'start'},
    {at: P.plymouth, label: '普利茅斯', sub: '1580年9月 只剩1艘回港', from: D1, align: 'start', dy: -30, pulse: true},
  ],
  captions: [{text: '第一个指挥船队完成环球航行的英国人', from: D1 + 0.5}],
  note: '示意航线 · 途经点为约略位置',
};

// ====================================================================
// RM05 1588 年无敌舰队
// ====================================================================
const ARMADA_IN: LonLat[] = [P.coruna, [-7, 46.5], [-5.2, 49.8], [-3, 50.15], [-2.45, 50.4], [-1.3, 50.5], [0.5, 50.6], P.calais];
const ARMADA_OUT: LonLat[] = [
  P.gravelines, [3, 53], [1.5, 57], [-1, 59.6], [-3.5, 59.9], [-7, 59], [-11, 57], [-12.5, 54], [-11.5, 52], [-11, 48], [-8.5, 44.5], [-3.8, 43.6],
];
const ENGLISH: LonLat[] = [P.plymouth, [-3, 50.05], [-1.2, 50.35], [1.2, 50.75], [2.6, 52.5], [1.6, 55.6]];
export const RM05: Spec = {
  title: '1588年 无敌舰队',
  captionTop: true,
  subtitle: '西班牙约130艘船出征英格兰',
  cams: [
    {t: 0, cam: {lon: -4, lat: 48, zoom: 9}},
    {t: 9, cam: {lon: -1, lat: 50.5, zoom: 10.5}},
    {t: 17, cam: {lon: -1, lat: 50.5, zoom: 10.5}},
    {t: 21, cam: {lon: -5, lat: 52.5, zoom: 7.6}},
  ],
  routes: [
    {pts: ARMADA_IN, from: 1, to: 9, color: C.spain, width: 6, ship: true},
    {pts: ENGLISH, from: 4, to: 16, color: C.britain, width: 5, ship: true, dashed: true},
    {pts: ARMADA_OUT, from: 17, to: 31, color: C.spain, width: 6, ship: true},
  ],
  markers: [
    {at: P.coruna, label: '拉科鲁尼亚', sub: '1588年7月 起航', from: 0.5, align: 'start', color: C.spain},
    {at: P.plymouth, label: '普利茅斯', sub: '英格兰舰队', from: 3.5, align: 'end', color: C.britain, dy: -24},
    {at: P.gravelines, label: '加莱外海', sub: '8月 一夜8艘火船冲进锚地', from: 10.5, align: 'start', color: '#ff6b35', pulse: true, dy: -40},
    {at: [-2.6, 59.4], label: '', from: 22, kind: 'storm'},
    {at: [-9.6, 56], label: '大风暴', from: 24, kind: 'storm', align: 'start', dx: 26, dy: -10, color: '#8fd3ff'},
    {at: [-10.4, 53.4], label: '', from: 25.5, kind: 'storm'},
    {at: [-8.6, 55.1], label: '', from: 26.5, kind: 'cross', color: '#ff6b6b'},
    {at: [-10.1, 53.6], label: '', from: 27, kind: 'cross', color: '#ff6b6b'},
    {at: [-10.4, 52.2], label: '爱尔兰西海岸 大批船只触礁', from: 27.5, kind: 'cross', color: '#ff6b6b', align: 'start', dx: 22},
  ],
  legend: [
    {color: C.spain, label: '西班牙无敌舰队'},
    {color: C.britain, label: '英格兰舰队（虚线）'},
  ],
  captions: [
    {text: '火船冲散阵型，舰队被迫绕道北上', from: 13, to: 20},
    {text: '出发约130艘 · 据说逃回西班牙的只剩一半多', from: 31.5},
  ],
  note: '示意航线',
};

// ====================================================================
// RM06 香料群岛：英国人斗不过荷兰人，转向印度
// ====================================================================
const RETREAT: LonLat[] = [P.amboyna, [118, -8], [105, -9], [95, -3], [86, 6], P.madras];
export const RM06: Spec = {
  title: '香料群岛之争',
  captionTop: true,
  subtitle: '17世纪初 · 英荷两家东印度公司',
  cams: [
    {t: 0, cam: {lon: 112, lat: 2, zoom: 5.2}},
    {t: 12, cam: {lon: 112, lat: 2, zoom: 5.2}},
    {t: 17, cam: {lon: 100, lat: 9.5, zoom: 4.4}},
  ],
  fills: [{ids: ['360'], color: C.dutch, from: 1.5, opacity: 0.55}],
  markers: [
    {at: P.batavia, label: '巴达维亚', sub: '荷兰东印度公司亚洲总部', from: 2.5, align: 'end', color: C.dutch, dy: 30},
    {at: [127.8, 1.2], label: '香料群岛', sub: '丁香 · 肉豆蔻', from: 5, align: 'start', color: C.dutch},
    {at: P.amboyna, label: '安汶岛', sub: '1623年 10名英国商人被处死', from: 8.5, align: 'start', color: '#ff6b6b', kind: 'cross', dy: 34},
    {at: P.madras, label: '马德拉斯', sub: '英国转做印度棉布', from: 18, align: 'end', color: C.britain, pulse: true},
    {at: P.surat, label: '苏拉特', sub: '英国商馆', from: 19, align: 'end', color: C.britain, dy: 40},
  ],
  routes: [{pts: RETREAT, from: 12.5, to: 18, color: C.britain, width: 5, dashed: true}],
  legend: [
    {color: C.dutch, label: '荷兰势力范围'},
    {color: C.britain, label: '英国商馆'},
  ],
  captions: [{text: '香料抢不过荷兰人，英国人退到了印度', from: 21}],
};

// ====================================================================
// RM07 静态图：英国人在大西洋对岸
// ====================================================================
const SLAVE: LonLat[] = [P.westAfrica, [-20, 8], [-45, 12], P.barbados];
export const RM07: Spec = {
  title: '17世纪 英国人在大西洋对岸',
  subtitle: '北美定居点 · 加勒比糖岛 · 从荷兰手里截下纽约',
  cams: [{t: 0, cam: {lon: -46, lat: 28, zoom: 3.3}}],
  routes: [{pts: SLAVE, from: 0, to: 1, color: '#b58b3a', width: 5, dashed: true}],
  markers: [
    {at: P.jamestown, label: '詹姆斯敦', sub: '1607年', align: 'end', dy: 34, color: C.britain},
    {at: P.newYork, label: '新阿姆斯特丹→纽约', sub: '1664年 从荷兰手里夺得', align: 'end', dy: -26, color: C.britain},
    {at: P.plymouthMA, label: '普利茅斯', sub: '1620年 "五月花号"', align: 'start', color: C.britain},
    {at: P.jamaica, label: '牙买加', sub: '1655年', align: 'end', color: C.britain},
    {at: P.barbados, label: '巴巴多斯', sub: '17世纪20年代 甘蔗种植园', align: 'start', color: C.britain},
    {at: P.suriname, label: '苏里南', sub: '荷兰人换走', align: 'start', color: C.dutch, dy: 26},
    {at: P.westAfrica, label: '西非', sub: '奴隶被一船船运往美洲', align: 'end', color: '#b58b3a', dy: 34},
  ],
  note: '示意图',
};

// ====================================================================
// RM08 东印度公司在印度：三大据点到普拉西
// ====================================================================
export const RM08: Spec = {
  title: '东印度公司在印度',
  subtitle: '从海边商馆到普拉西之战',
  cams: [
    {t: 0, cam: {lon: 80, lat: 21, zoom: 6.6}},
    {t: 27, cam: {lon: 80, lat: 21, zoom: 6.6}},
    {t: 31, cam: {lon: 88.5, lat: 23.4, zoom: 15}},
    {t: 48, cam: {lon: 88.5, lat: 23.4, zoom: 15}},
    {t: 52, cam: {lon: 80, lat: 21, zoom: 6.6}},
  ],
  markers: [
    {at: P.madras, label: '马德拉斯', sub: '1639年', from: 1.5, align: 'start', color: C.britain},
    {at: P.bombay, label: '孟买', sub: '1668年 年租10英镑', from: 5, align: 'end', color: C.britain, pulse: true},
    {at: P.calcutta, label: '加尔各答', sub: '1690年', from: 10, align: 'start', color: C.britain, dy: 30},
    {at: P.delhi, label: '德里', sub: '莫卧儿帝国都城', from: 14, until: 27.5, align: 'start', color: '#c9a227'},
    {at: P.pondicherry, label: '本地治里', sub: '法国东印度公司', from: 19, align: 'end', color: C.france, until: 28},
    {at: P.plassey, label: '普拉西', sub: '1757年6月', from: 31, align: 'start', color: '#ffd166', kind: 'star', dy: -10},
  ],
  captions: [
    {text: '18世纪 莫卧儿帝国四分五裂', from: 14.5, to: 19.5},
    {text: '英法两家公司各自雇当地人当兵', from: 20, to: 27},
    {text: '对方大将事先被买通，大半军队压根没动', from: 41, to: 49},
  ],
  knobs: {兵力卡出现: 33, 兵力卡消失: 48.5},
  htmlExtra: (t, k) => (
    <Panel t={t} from={k.兵力卡出现} to={k.兵力卡消失}>
      <div style={{fontSize: 30, color: C.muted}}>克莱武（东印度公司）</div>
      <Big color={C.britain}>约3000人</Big>
      <div style={{height: 18}} />
      <div style={{fontSize: 30, color: C.muted}}>孟加拉纳瓦卜</div>
      <Big color="#c9a227">号称5万人</Big>
      <div style={{fontSize: 22, color: C.muted, marginTop: 8}}>对方人数为据说</div>
    </Panel>
  ),
};

// ====================================================================
// RM09 七年战争（1756—1763）
// ====================================================================
const SUBSIDY: LonLat[] = [P.london, [6, 53.5], P.berlin];
export const RM09: Spec = {
  title: '七年战争 1756—1763',
  subtitle: '从欧洲打到北美和印度',
  cams: [{t: 0, cam: {lon: 8, lat: 32, zoom: 2.2}}],
  fills: [{ids: ['124'], color: C.britain, from: 33, fade: 2, opacity: 0.85}],
  routes: [{pts: SUBSIDY, from: 3.5, to: 6, color: '#ffd166', width: 5, dashed: true}],
  markers: [
    {at: P.london, label: '伦敦', from: 2, align: 'end', color: C.britain},
    {at: P.berlin, label: '普鲁士', sub: '英国出钱，在欧洲拖住法国', from: 5.5, align: 'start', color: '#9ad', dy: -20},
    {at: P.quebec, label: '魁北克', sub: '1759年 夜攀悬崖拿下', from: 12, align: 'start', color: C.britain, pulse: true},
    {at: P.lagos, label: '拉各斯海战', sub: '1759年', from: 19, align: 'end', color: C.britain},
    {at: P.quiberon, label: '基伯龙湾海战', sub: '1759年', from: 20, align: 'end', color: C.britain},
    {at: P.plassey, label: '普拉西', sub: '1757年', from: 25, align: 'end', color: C.britain, dy: -20},
    {at: P.pondicherry, label: '本地治里', sub: '法国只剩几个小港口', from: 28, align: 'end', color: C.france},
  ],
  captions: [{text: '1763年 英国拿下加拿大，在印度压过法国', from: 34}],
  legend: [
    {color: C.britain, label: '英国'},
    {color: C.france, label: '法国'},
  ],
  note: '示意图 · 加拿大按今日国界近似',
};

// ====================================================================
// RM10 静态图：第一舰队开往澳大利亚
// ====================================================================
const CONVICT: LonLat[] = [P.portsmouth, [-12, 40], P.tenerife, [-25, 5], P.rio, [-20, -30], P.capeTown, [40, -40], [90, -42], [130, -43], [148, -41], P.botany];
export const RM10: Spec = {
  title: '1787—1788年 第一批流放船',
  subtitle: '11艘船 · 七百多名犯人 · 单程约8个月',
  cams: [{t: 0, cam: {lon: 45, lat: 12, zoom: 1.55}}],
  routes: [{pts: CONVICT, from: 0, to: 1, color: C.route, width: 5}],
  markers: [
    {at: P.portsmouth, label: '朴次茅斯', sub: '1787年5月出发', align: 'start', color: C.britain, dy: 4},
    {at: P.rio, label: '里约热内卢', align: 'start'},
    {at: P.capeTown, label: '开普敦', align: 'end'},
    {at: P.botany, label: '悉尼', sub: '1788年1月到达', align: 'end', color: C.britain, dy: -36},
  ],
  htmlExtra: () => (
    <div
      style={{
        position: 'absolute',
        right: 64,
        top: 270,
        background: C.panel,
        padding: '22px 30px',
        borderRadius: 16,
        color: C.text,
        fontFamily: FONT,
      }}
    >
      <div style={{fontSize: 28, color: C.muted}}>1788—1868年</div>
      <div style={{fontSize: 60, fontWeight: 900, color: C.britain}}>约16万名犯人</div>
      <div style={{fontSize: 28, color: C.muted}}>被流放到澳大利亚</div>
    </div>
  ),
  note: '示意航线',
};

// ====================================================================
// RM11 海上要道：一条英国的"高速公路"
// ====================================================================
const SEA_ROAD: LonLat[] = [
  P.london, [-2, 50], [-6, 48], [-10, 43], [-9.8, 38], [-5.6, 35.95], [3, 37.6], P.malta, [25, 33.6], P.portSaid, P.suez,
  [35, 25], [40, 17], [45, 12.4], [55, 13], [65, 11], [78, 5.5], [95, 6.5], [100, 3], P.singapore, [108, 5], [112, 15], P.hongKong,
];
const WIDE = {lon: 52, lat: 8, zoom: 1.95};
export const RM11: Spec = {
  title: '一条英国的海上高速公路',
  subtitle: '把全世界最要紧的海上路口一个个攥在手里',
  cams: [
    {t: 0, cam: {lon: 4, lat: 38, zoom: 6.5}},
    {t: 9, cam: {lon: 4, lat: 38, zoom: 6.5}},
    {t: 14, cam: WIDE},
    {t: 44, cam: WIDE},
    {t: 46.5, cam: {lon: 36, lat: 26, zoom: 6}},
    {t: 51, cam: {lon: 36, lat: 26, zoom: 6}},
    {t: 54, cam: WIDE},
  ],
  markers: [
    {at: P.gibraltar, label: '直布罗陀', sub: '1704年 至今未还给西班牙', from: 2.5, until: 44, align: 'start', color: C.britain, pulse: true, dy: 52},
    {at: P.gibraltar, label: '直布罗陀', from: 54, align: 'start', color: C.britain, dy: 52},
    {at: P.malta, label: '马耳他', sub: '1800年 从法军手里夺得', from: 7, until: 45, align: 'start', color: C.britain, dy: -18},
    {at: P.malta, label: '马耳他', from: 54, align: 'start', color: C.britain, dy: -18},
    {at: P.capeGood, label: '好望角', sub: '1806年 从荷兰人手里拿下', from: 16, align: 'start', color: C.britain},
    {at: P.singapore, label: '新加坡', sub: '1819年 当时还是小渔村', from: 21, align: 'start', color: C.britain, dy: 30},
    {at: P.aden, label: '亚丁', sub: '1839年', from: 27, align: 'start', color: C.britain, dy: 26},
    {at: P.hongKong, label: '香港', sub: '1842年割让 · 1898年租借新界 · 1997年回归', from: 31, align: 'end', color: C.britain, pulse: true, dy: -14},
    {at: P.suez, label: '苏伊士运河', sub: '1875年 买下近一半股份', from: 46.5, align: 'start', color: '#ffd166', pulse: true},
  ],
  routes: [{pts: SEA_ROAD, from: 54, to: 64, color: C.route, width: 5, ship: true}],
  captions: [{text: '从伦敦到香港，一路都能停在自家的港口', from: 64}],
  note: '示意图 · 航线为约略走向',
};

// ====================================================================
// RM12 海底电缆
// ====================================================================
const CYAN = '#5ee6ff';
const CABLE_ATL: LonLat[] = [P.valentia, [-30, 50.5], P.heartsContent];
const CABLE_IND: LonLat[] = [P.porthcurno, [-10, 45], P.lisbon, [-9, 37], P.gibraltar, [3, 37.6], P.malta, P.alexandria, P.suez, [36, 23], [43, 13.2], P.aden, [60, 16], P.bombay];
const CABLE_AUS: LonLat[] = [P.madras, [88, 6], P.penang, P.singapore, P.batavia, [118, -9.5], P.darwin];
const CABLE_HK: LonLat[] = [P.singapore, [108, 6], [112, 15], P.hongKong];
export const RM12: Spec = {
  title: '海底电报电缆',
  subtitle: '伦敦的命令，几个小时传到半个地球以外',
  cams: [{t: 0, cam: {lon: 40, lat: 22, zoom: 1.75}}],
  routes: [
    {pts: CABLE_ATL, from: 1, to: 4, color: CYAN, width: 4},
    {pts: CABLE_IND, from: 5, to: 11, color: CYAN, width: 4},
    {pts: CABLE_AUS, from: 11.5, to: 15, color: CYAN, width: 4},
    {pts: CABLE_HK, from: 13.5, to: 16, color: CYAN, width: 4},
  ],
  markers: [
    {at: P.heartsContent, label: '纽芬兰', sub: '1866年 跨大西洋', from: 4, align: 'end', color: CYAN},
    {at: P.porthcurno, label: '英国', from: 5, align: 'start', color: CYAN, dy: 36},
    {at: P.bombay, label: '孟买', sub: '1870年 接通伦敦', from: 11, align: 'end', color: CYAN},
    {at: P.darwin, label: '达尔文港', sub: '1871年 接到澳大利亚', from: 15, align: 'end', color: CYAN, dy: 34},
    {at: P.hongKong, label: '香港', sub: '1871年', from: 16, align: 'start', color: CYAN},
  ],
  captions: [{text: '从前一封信走几个月，如今伦敦当天就知道', from: 17}],
  note: '示意图 · 电缆为约略走向',
};

// ====================================================================
// RM13 移民潮 1815—1914
// ====================================================================
const GOLD = '#ffcf5a';
export const RM13: Spec = {
  title: '1815—1914年 两千多万人移民海外',
  subtitle: '大多数去了美国，也有好几百万去了英国自己的殖民地',
  cams: [{t: 0, cam: {lon: 0, lat: 10, zoom: 1.05}}],
  routes: [
    {pts: [P.liverpool, [-40, 48], P.newYork], from: 1, to: 4, color: GOLD, width: 18},
    {pts: [P.liverpool, [-40, 53], P.quebec], from: 3.5, to: 6, color: GOLD, width: 8},
    {pts: [P.liverpool, [-20, 5], [5, -30], P.capeTown], from: 5.5, to: 8.5, color: GOLD, width: 4},
    {pts: [P.liverpool, [-20, 5], [20, -38], [100, -42], P.melbourne, P.sydney], from: 7, to: 11, color: GOLD, width: 8},
    {pts: [[100, -42], [150, -42], P.auckland], from: 10.5, to: 12.5, color: GOLD, width: 4},
  ],
  markers: [
    {at: P.liverpool, label: '利物浦', from: 0.5, align: 'start', color: GOLD, dy: -14},
    {at: P.newYork, label: '美国', sub: '去的人最多', from: 4, align: 'end', color: GOLD, dy: 34},
    {at: P.quebec, label: '加拿大', from: 6, align: 'end', color: GOLD, dy: -14},
    {at: P.capeTown, label: '南非', from: 8.5, align: 'end', color: GOLD},
    {at: P.sydney, label: '澳大利亚', from: 11, align: 'end', color: GOLD, dy: -20},
    {at: P.auckland, label: '新西兰', from: 12.5, align: 'end', color: GOLD, dy: 34},
  ],
  note: '示意图 · 线条粗细只表示多少的大致对比',
};

// ====================================================================
// RM14 静态图：一千名文官管三亿人
// ====================================================================
export const RM14: Spec = {
  title: '19世纪后期的英属印度',
  subtitle: '极少的人，管着极大的地盘',
  cams: [{t: 0, cam: {lon: 80, lat: 21, zoom: 5}}],
  fills: [{ids: BRITISH_INDIA, color: C.india, opacity: 0.8}],
  htmlExtra: () => (
    <div
      style={{
        position: 'absolute',
        left: 64,
        bottom: 110,
        width: 520,
        background: C.panel,
        borderRadius: 18,
        padding: '30px 36px',
        color: C.text,
        fontFamily: FONT,
      }}
    >
      <div style={{fontSize: 30, color: C.muted}}>英国高级文官</div>
      <div style={{fontSize: 84, fontWeight: 900, color: C.britain}}>约1000人</div>
      <div style={{fontSize: 30, color: C.muted, marginTop: 18}}>要管的人口</div>
      <div style={{fontSize: 84, fontWeight: 900}}>约3亿人</div>
      <div style={{height: 2, background: 'rgba(255,255,255,0.2)', margin: '22px 0'}} />
      <div style={{fontSize: 40, fontWeight: 800}}>
        平均 <span style={{color: C.britain}}>1</span> 人 对 <span style={{color: '#ffd166'}}>30万</span> 人
      </div>
    </div>
  ),
  note: '示意图 · 数字为约数 · 范围含今巴基斯坦、孟加拉、缅甸',
};

// ====================================================================
// RM15 静态图：1920 年前后英国在非洲
// ====================================================================
const AFRICA_UK = ['818', '729', '728', '404', '800', '834', '454', '894', '716', '072', '710', '426', '748', '516', '566', '288', '694', '270'];
const CAPE_CAIRO: LonLat[] = [P.cairo, [32.5, 15.6], [32.6, 0.3], [31, -13], [28, -20], [26, -27], P.capeTown];
export const RM15: Spec = {
  title: '1920年前后 英国在非洲',
  subtitle: '从北边的埃及，一直到南边的开普',
  cams: [{t: 0, cam: {lon: 14, lat: 1, zoom: 2.55}}],
  fills: [{ids: AFRICA_UK, color: C.britain, opacity: 0.8}],
  routes: [{pts: CAPE_CAIRO, from: 0, to: 1, color: '#ffd166', width: 6, dashed: true}],
  markers: [
    {at: P.cairo, label: '开罗', align: 'start', color: '#ffd166', dy: -10},
    {at: P.capeTown, label: '开普敦', align: 'end', color: '#ffd166'},
    {at: [33.5, 5], label: '罗德斯的"开罗—开普敦"铁路梦', sub: '最终没有修通', kind: 'none', align: 'start', dx: 40, color: '#ffd166'},
    {at: [27.5, -16.5], label: '罗得西亚', sub: '今赞比亚、津巴布韦一带', kind: 'none', align: 'end', dx: -40, color: '#ffd166'},
  ],
  note: '示意图 · 含一战后的委任统治地 · 疆域按今日国界近似',
};

// ====================================================================
// RM16 帝国的落幕
// ====================================================================
export const RM16: Spec = {
  title: '从巅峰到落幕',
  subtitle: '1920—1997',
  cams: [{t: 0, cam: WORLD}],
  fills: [
    {ids: ['826'], color: C.britain, from: 0, fade: 0.01},
    {ids: DOMINIONS, color: C.britainSoft, from: 0, fade: 0.01},
    {ids: ['372'], color: C.britain, from: 0, fade: 0.01, until: 44},
    {ids: SOUTH_ASIA_1947, color: C.india, from: 0, fade: 0.01, until: 22},
    {ids: LATER_INDEP, color: C.britain, from: 0, fade: 0.01, until: 44, opacity: 1},
    {ids: MANDATES, color: C.mandate, from: 1.5, fade: 1.2, until: 44},
    {ids: ['344'], color: C.britain, from: 0, fade: 0.01, until: 57},
  ],
  markers: [
    {at: [44, 33], label: '委任统治地', sub: '一战后从德国、奥斯曼手里接过', from: 2, until: 9, kind: 'none', align: 'start', color: C.mandate},
    {at: [78, 22], label: '1947年 印度独立', sub: '印巴分治', from: 21.5, until: 33, kind: 'none', align: 'middle', color: '#ffffff'},
    {at: P.suez, label: '1956年 苏伊士危机', sub: '美国施压，英国撤兵', from: 33.5, until: 43, align: 'start', color: '#ffd166', pulse: true},
    {at: P.hongKong, label: '1997年 香港交接', from: 55, align: 'start', color: '#ffd166', pulse: true},
  ],
  captions: [
    {text: '两次世界大战：海外投资卖了七七八八，欠下美国大笔债务', from: 10, to: 20},
    {text: '此后几十年，亚非殖民地陆续独立', from: 44.5, to: 53},
    {text: '很多人把这一天，看作大英帝国真正落幕', from: 58},
  ],
  legend: empireLegend,
  note: '示意图 · 独立时间各地不一 · 疆域按今日国界近似',
};

// ====================================================================
// RM17 太阳至今没在英国领土上落下
// ====================================================================
const TERRITORIES: {at: LonLat; name?: string; align?: 'start' | 'end'}[] = [
  {at: P.pitcairn, name: '皮特凯恩群岛', align: 'end'},
  {at: P.chagos, name: '查戈斯群岛', align: 'start'},
  {at: [-1.5, 52.5], name: '英国本土', align: 'start'},
  {at: P.falklands},
  {at: P.southGeorgia},
  {at: P.stHelena},
  {at: P.ascension},
  {at: P.tristan},
  {at: P.bermuda},
  {at: P.cayman},
  {at: P.bvi},
  {at: P.anguilla},
  {at: P.montserrat},
  {at: P.turks},
  {at: P.gibraltar},
  {at: P.akrotiri},
];
// 太阳从"太阳开始转"那一秒起，到"转完一整天"那一秒，正好转一圈
const sunAt = (t: number, k: Record<string, number>): LonLat => {
  const len = Math.max(k.转完一整天 - k.太阳开始转, 1);
  return [180 - 360 * ((Math.max(t - k.太阳开始转, 0) / len) % 1), 0];
};
export const RM17: Spec = {
  title: '太阳至今没在英国领土上落下',
  subtitle: '十几块海外领地，东一块西一块，正好把白天接上',
  cams: [{t: 0, cam: {lon: -20, lat: 0, zoom: 1.02}}],
  knobs: {太阳开始转: 1, 转完一整天: 17},
  night: (t, k) => sunAt(t, k),
  svgExtra: ({t, proj, k}) => {
    const sun = sunAt(t, k);
    return (
      <g>
        {TERRITORIES.map((p, i) => {
          const xy = proj(p.at);
          if (!xy) return null;
          const lit = isDay(p.at, sun);
          return (
            <g key={i} transform={`translate(${xy[0]},${xy[1]})`}>
              {lit ? <circle r={18} fill={C.sun} fillOpacity={0.25} /> : null}
              <circle r={8} fill={lit ? C.sun : '#5b6670'} stroke="#0b141c" strokeWidth={3} />
              {p.name ? (
                <text
                  x={p.align === 'end' ? -16 : 16}
                  y={8}
                  textAnchor={p.align ?? 'start'}
                  fill={lit ? C.sun : C.text}
                  fontSize={30}
                  fontWeight={700}
                  stroke="#0b141c"
                  strokeWidth={7}
                  paintOrder="stroke"
                  style={{fontFamily: FONT}}
                >
                  {p.name}
                </text>
              ) : null}
            </g>
          );
        })}
      </g>
    );
  },
  htmlExtra: (t, k) => {
    const sun = sunAt(t, k);
    const n = TERRITORIES.filter((p) => isDay(p.at, sun)).length;
    return (
      <div
        style={{
          position: 'absolute',
          right: 64,
          bottom: 70,
          background: C.panel,
          borderRadius: 16,
          padding: '18px 28px',
          color: C.text,
          fontFamily: FONT,
          textAlign: 'right',
        }}
      >
        <div style={{fontSize: 26, color: C.muted}}>此刻照得到阳光的英国领土</div>
        <div style={{fontSize: 72, fontWeight: 900, color: C.sun}}>{n} 处</div>
        <div style={{fontSize: 22, color: C.muted}}>转完一整天，这个数从没变成 0</div>
      </div>
    );
  },
  note: '示意图 · 按春分日昼夜计算 · 南极领地未标出',
};

export const ALL_SPECS: Record<string, Spec> = {
  RM01, RM02, RM03, RM04, RM05, RM06, RM07, RM08, RM09, RM10, RM11, RM12, RM13, RM14, RM15, RM16, RM17,
};

// 静态图的标记单独留着，Root 里用
export type {Marker};
