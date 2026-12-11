// 《“正黄旗”“镶白旗”到底是什么意思？八旗是怎么来的？》16 段 MG 动画
// 每段的 knobs 是这段里各个动作开始的时间（秒），按文案字数在 338字/分 下估算，见 design.json；
// 配音录好以后，在对时编辑器里调，调过的时间存进 src/timings.json。
import React from 'react';
import type {Spec, Marker, Route} from '../lib/MapScene';
import {C} from '../lib/theme';
import {Flag, Txt, Card, Person, Arrow, Cross, Stamp, banner, ORDER, EARLY, BannerId, ramp, vis, lerp} from '../lib/mg';
import design from './design.json';

type K = Record<string, number>;
const D = design as Record<string, K>;
const v = (t: number, a: number, b = Infinity, f = 0.5) => vis(t, a, b, f);
const r = (t: number, a: number, d = 0.8) => ramp(t, a, a + d);

// 一段 MG：不画地图，图形全在 draw 里
const MG = (title: string, id: string, draw: (t: number, k: K) => React.ReactNode, extra: Partial<Spec> = {}): Spec => ({
  title,
  noMap: true,
  note: '',
  cams: [{t: 0, cam: {lon: 0, lat: 0, zoom: 1}}],
  knobs: D[id],
  svgExtra: ({t, k}) => <>{draw(t, k)}</>,
  ...extra,
});

const BF: React.FC<{id: BannerId} & Omit<React.ComponentProps<typeof Flag>, 'field'>> = ({id, ...p}) => {
  const b = banner(id);
  return <Flag field={b.field} edge={p.edge === undefined ? b.edge : p.edge} {...p} />;
};

const Dim: React.FC<{op: number}> = ({op}) => (op > 0 ? <rect width={1920} height={1080} fill="#0b0e12" opacity={op * 0.65} /> : null);

const Bracket: React.FC<{x0: number; x1: number; y: number; label: string; color: string; op: number}> = ({x0, x1, y, label, color, op}) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <path d={`M ${x0} ${y - 14} V ${y} H ${x1} V ${y - 14}`} fill="none" stroke={color} strokeWidth={4} />
      <Txt x={(x0 + x1) / 2} y={y + 48} size={38} anchor="middle" color={color}>
        {label}
      </Txt>
    </g>
  );

// ───────── MG01 八旗座次（从配音第0秒开始，念标题时正中显示大标题）─────────
const MG01 = MG(
  '八旗的官方座次',
  'MG01',
  (t, k) => {
    const x0 = 180,
      dx = 212,
      y = 340;
    const sink = r(t, k.正字旗下沉, 1);
    return (
      <>
        {ORDER.map((id, i) => {
          const a = r(t, k.八旗排开 + i * 0.25, 0.5);
          const isZ = id === '正红' || id === '正蓝';
          const hi = i === 0 ? Math.max(v(t, k.镶黄第一, k.常见理解), v(t, k.偏偏带镶, k.正字旗下沉)) : isZ ? v(t, k.正字旗下沉, k.对不上号) : 0;
          return (
            <g key={id}>
              <BF id={id} x={x0 + i * dx} y={y + (isZ ? sink * 36 : 0)} w={150} h={110} op={a} label={id + '旗'} glow={hi > 0.5} wave={t + i} />
              <Txt x={x0 + i * dx + 75} y={y - 42} size={30} anchor="middle" color={C.gold} op={a}>
                {'第' + (i + 1)}
              </Txt>
            </g>
          );
        })}
        <Bracket x0={x0 - 20} x1={x0 + 2 * dx + 170} y={600} label="上三旗" color={C.gold} op={v(t, k.正字旗下沉)} />
        <Bracket x0={x0 + 3 * dx - 20} x1={x0 + 7 * dx + 170} y={600} label="下五旗" color="#ff7b7b" op={v(t, k.正字旗下沉)} />
        <Card x={580} y={680} w={760} lines={['常见的理解', '正 ＝ 正宗、嫡出？', '镶 ＝ 后添的、低一等？']} op={v(t, k.常见理解, k.偏偏带镶)} />
        <Txt x={960} y={780} size={72} anchor="middle" color="#ff7b7b" op={v(t, k.对不上号, k.标题再现)}>
          名字 ≠ 地位
        </Txt>
      </>
    );
  },
  {opening: ['“正黄旗”“镶白旗”到底是什么意思？', '八旗是怎么来的？']}
);

// ───────── MG02 正与镶 ─────────
const MG02 = MG('“正”和“镶”', 'MG02', (t, k) => {
  const tx = v(t, 0, k.台词);
  return (
    <>
      <Txt x={530} y={292} size={40} anchor="middle" op={r(t, 0, 0.6)}>
        正黄旗
      </Txt>
      <BF id="正黄" x={330} y={320} w={400} h={250} op={r(t, 0, 0.6)} wave={t} />
      <Txt x={530} y={690} size={44} anchor="middle" color={C.gold} op={Math.min(tx, r(t, k.整幅))}>
        正 → 整：整幅一块布
      </Txt>
      <Txt x={530} y={745} size={32} anchor="middle" op={Math.min(tx, r(t, k.古鲁))}>
        满语 gulu（古鲁）：纯色的
      </Txt>
      <Txt x={1390} y={292} size={40} anchor="middle" op={r(t, k.库布赫, 0.6)}>
        镶黄旗
      </Txt>
      <BF id="镶黄" x={1190} y={320} w={400} h={250} op={r(t, k.库布赫, 0.6)} sew={r(t, k.缝边, 2.5)} wave={t + 1} />
      <Txt x={1390} y={690} size={44} anchor="middle" color={C.gold} op={Math.min(tx, r(t, k.库布赫))}>
        镶 → 镶边：包一圈边
      </Txt>
      <Txt x={1390} y={745} size={32} anchor="middle" op={Math.min(tx, r(t, k.库布赫 + 1))}>
        满语 kubuhe（库布赫）：镶了边的
      </Txt>
      <Card x={460} y={660} w={1000} lines={['“本宫是镶黄旗的”', '＝ 本宫家那面黄旗子，是包了红边的']} head={44} size={36} op={v(t, k.台词)} />
    </>
  );
});

// ───────── MG03 镶红旗换白边 ─────────
const MG03 = MG('为什么只有镶红旗是白边', 'MG03', (t, k) => {
  const xs = [180, 600, 1020];
  const ids: BannerId[] = ['镶黄', '镶白', '镶蓝'];
  const sw = r(t, k.换白边, 0.5);
  const fade = 1 - r(t, k.只看长相, 0.8) * 0.6;
  return (
    <>
      {ids.map((id, i) => (
        <g key={id} opacity={fade}>
          <BF id={id} x={xs[i]} y={330} w={260} h={180} sew={r(t, k.缝红边 + i * 0.6, 2)} label={id + '旗'} wave={t + i} />
          <Txt x={xs[i] + 130} y={640} size={28} anchor="middle" color={C.muted} op={r(t, k.缝红边 + i * 0.6 + 1)}>
            缝红边
          </Txt>
        </g>
      ))}
      <g opacity={fade}>
        <Flag x={1440} y={330} w={260} h={180} field={C.red} edge="#a81f23" sew={r(t, k.红上加红, 2)} op={1 - sw} label="镶红旗" wave={t + 3} />
        <Flag x={1440} y={330} w={260} h={180} field={C.red} edge={C.white} sew={r(t, k.换白边 + 0.3, 2)} op={sw} label="镶红旗" wave={t + 3} />
        <Txt x={1570} y={300} size={34} anchor="middle" color="#ff9b9b" op={v(t, k.红上加红 + 1.5, k.换白边)}>
          红上加红，看不出来
        </Txt>
        <Cross x={1570} y={420} r={70} op={v(t, k.打叉, k.换白边 + 0.3)} />
        <Txt x={1570} y={640} size={28} anchor="middle" color={C.gold} op={r(t, k.换白边 + 1)}>
          改缝白边
        </Txt>
      </g>
      <Txt x={960} y={780} size={44} anchor="middle" op={v(t, k.换白边 + 2, k.只看长相)}>
        几百步外，一眼分清纯色还是带边
      </Txt>
      <Txt x={960} y={790} size={62} anchor="middle" color={C.gold} op={v(t, k.只看长相)}>
        正 / 镶 ＝ 旗子长什么样
      </Txt>
    </>
  );
});

// ───────── MG04 女真人与牛录（前半段地图，后半段十支箭）─────────
const k4 = D.MG04;
const MG04: Spec = {
  title: '牛录：一支一支的箭',
  cams: [{t: 0, cam: {lon: 126.5, lat: 43.2, zoom: 19}}],
  markers: [
    {at: [128.06, 42.0], label: '长白山', from: k4.长白山, until: k4.猎人登场 + 0.3, kind: 'star', color: C.white},
    {at: [126.6, 45.0], label: '松花江一带', from: k4.松花江, until: k4.猎人登场 + 0.3, color: '#7fc8ff'},
    {at: [122.6, 40.9], label: '辽东（明朝）', from: k4.辽东, until: k4.猎人登场 + 0.3, color: C.ming, align: 'end'},
    {at: [124.9, 41.7], label: '建州女真', from: k4.建州, until: k4.猎人登场 + 0.3, color: C.jin, pulse: true, align: 'end', dy: -18},
  ],
  knobs: k4,
  note: '示意图 · 位置为近似',
  svgExtra: ({t, k}) => {
    const o = r(t, k.猎人登场 - 0.3, 0.8);
    const fly = r(t, k.头领 + 0.8, 1.6);
    return (
      <>
        <Card x={1330} y={300} w={500} lines={['女真人', '种一点地', '打猎 · 采人参 · 挖貂皮']} op={v(t, k.打猎, k.猎人登场)} />
        {o > 0 ? (
          <g opacity={o}>
            <rect width={1920} height={1080} fill="url(#paper)" />
            {Array.from({length: 10}, (_, i) => {
              const x = 420 + i * 120;
              const ax = lerp(x, 960 + (i - 4.5) * 7, fly);
              const ay = lerp(650, 470, fly);
              return (
                <g key={i}>
                  <Person x={x} y={800} s={1.3} op={r(t, k.猎人登场 + i * 0.12, 0.4)} color={C.white} />
                  <Arrow x={ax} y={ay} rot={(i - 4.5) * 3 * fly} op={r(t, k.十支箭 + i * 0.18, 0.4)} />
                </g>
              );
            })}
            {fly > 0.95 ? <rect x={935} y={462} width={50} height={16} rx={4} fill={C.gold} /> : null}
            <Person x={960} y={650} s={1.5} color={C.gold} op={r(t, k.头领, 0.5)} />
            <Txt x={1000} y={640} size={34} color={C.gold} op={r(t, k.头领, 0.5)}>
              头领
            </Txt>
            <Txt x={1060} y={470} size={50} color={C.gold} op={r(t, k.牛录)}>
              牛录 niru ＝ 大箭
            </Txt>
            <Txt x={1060} y={530} size={30} color={C.muted} op={r(t, k.牛录 + 0.6)}>
              十个人、十支箭的小队
            </Txt>
            <Txt x={1120} y={655} size={44} color={C.text} op={r(t, k.箭主)}>
              牛录额真 ＝ 箭主
            </Txt>
            <Txt x={960} y={330} size={42} anchor="middle" color={C.text} op={r(t, k.整套)}>
              整套八旗，拆到最底下都是这一支支箭
            </Txt>
          </g>
        ) : null}
      </>
    );
  },
};

// ───────── MG05 围猎阵型（面朝南：左翼在东、右翼在西）─────────
const huntPos = (t: number, k: K, cx = 960, cy = 590, R = 270) => {
  const open = r(t, k.撒开, Math.max(0.5, k.合拢 - k.撒开));
  const close = r(t, k.合拢, 2.2);
  const th = 8 + 107 * open + 62 * close;
  const pts: {x: number; y: number; side: number}[] = [];
  [-1, 1].forEach((s) => {
    for (let j = 0; j < 12; j++) {
      const a = ((th * (j + 1)) / 12) * (Math.PI / 180);
      pts.push({x: cx + s * R * Math.sin(a), y: cy - R * Math.cos(a), side: s});
    }
  });
  return pts;
};
const MG05 = MG('围猎：左翼和右翼', 'MG05', (t, k) => {
  const pts = huntPos(t, k);
  const drive = r(t, k.撒开, k.合拢 - k.撒开 + 1.5);
  const end = 1 - r(t, k.三百年, 0.8) * 0.5;
  return (
    <>
      <g opacity={end}>
        <rect x={944} y={274} width={32} height={32} fill={C.gold} />
        <Txt x={995} y={300} size={26} color={C.muted}>
          指挥：面朝南，左手是东
        </Txt>
        {Array.from({length: 6}, (_, i) => {
          const x = lerp(760 + i * 80, 900 + (i % 3) * 60, drive);
          const y = lerp(860, 560 + Math.floor(i / 3) * 60, drive);
          return <ellipse key={i} cx={x} cy={y} rx={16} ry={10} fill="#a0703c" opacity={r(t, k.撒开, 0.6)} />;
        })}
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={13} fill={p.side > 0 ? C.yellow : C.red} stroke="#0b0e12" strokeWidth={3} opacity={r(t, 0, 0.6)} />
        ))}
        <Txt x={1290} y={610} size={52} color={C.yellow} op={r(t, k.左右翼)}>
          左翼（东）
        </Txt>
        <Txt x={630} y={610} size={52} anchor="end" color="#ff8a8a" op={r(t, k.左右翼)}>
          （西）右翼
        </Txt>
      </g>
      {['冲', '围', '合', '射'].map((w, i) => (
        <Txt key={w} x={1720} y={400 + i * 110} size={72} anchor="middle" color={C.gold} op={v(t, k.冲围合射 + i * 0.35, k.三百年)}>
          {w}
        </Txt>
      ))}
      <Card x={1310} y={330} w={540} lines={['左翼 · 右翼', '跟着八旗用了三百年']} op={v(t, k.三百年)} />
    </>
  );
});

// ───────── MG06 编制金字塔 ─────────
const MG06 = MG('牛录 · 甲喇 · 固山', 'MG06', (t, k) => {
  const g = 1 - r(t, k.招牌, 0.8);
  const n = t < k.甲喇 ? 300 : t < k.七千五 ? 1500 : Math.round(1500 + 6000 * r(t, k.七千五, 1.5));
  const cell = 64,
    gap = 14,
    x0 = 720,
    y0 = 300;
  return (
    <>
      <g opacity={g}>
        {Array.from({length: 25}, (_, i) => {
          const row = Math.floor(i / 5),
            col = i % 5;
          const at = i === 0 ? 0 : row === 0 ? k.甲喇 + col * 0.12 : k.固山 + row * 0.2;
          return (
            <rect
              key={i}
              x={x0 + col * (cell + gap)}
              y={y0 + row * (cell + gap)}
              width={cell}
              height={cell}
              rx={6}
              fill={C.yellow}
              opacity={r(t, at, 0.4)}
              stroke={i === 0 && v(t, k.词元, k.固山是旗) > 0.5 ? '#fff' : 'none'}
              strokeWidth={5}
            />
          );
        })}
        <Txt x={680} y={345} size={34} anchor="end">
          1个牛录 · 300人
        </Txt>
        <Txt x={680} y={430} size={34} anchor="end" op={r(t, k.甲喇)}>
          5个牛录 ＝ 1个甲喇
        </Txt>
        <Txt x={680} y={515} size={34} anchor="end" op={r(t, k.固山)}>
          5个甲喇 ＝ 1个固山
        </Txt>
        <Txt x={680} y={385} size={28} anchor="end" color={C.muted} op={r(t, k.车间)}>
          ≈ 车间
        </Txt>
        <Txt x={680} y={470} size={28} anchor="end" color={C.muted} op={r(t, k.分厂)}>
          ≈ 分厂
        </Txt>
        <Txt x={680} y={555} size={28} anchor="end" color={C.muted} op={r(t, k.事业部)}>
          ≈ 事业部
        </Txt>
        <Txt x={1450} y={520} size={110} anchor="middle" color={C.gold}>
          {n + '人'}
        </Txt>
        <Txt x={1450} y={590} size={32} anchor="middle" color={C.muted} op={r(t, k.七千五)}>
          300 × 5 × 5，满编
        </Txt>
        <Txt x={915} y={780} size={40} anchor="middle" op={v(t, k.词元, k.固山是旗)}>
          最小单位：一个牛录
        </Txt>
        <Txt x={1450} y={690} size={46} anchor="middle" op={r(t, k.固山是旗)}>
          固山 gūsa ＝ 旗
        </Txt>
      </g>
      <BF id="正黄" x={720} y={340} w={320} h={220} op={r(t, k.招牌 + 0.4)} wave={t} />
      <Card x={1150} y={380} w={560} lines={['一个旗', '约7500人的编制', '那块黄布只是招牌']} op={r(t, k.招牌 + 0.6)} />
    </>
  );
});

// ───────── MG07 四旗变八旗 ─────────
const MG07 = MG('四旗变八旗', 'MG07', (t, k) => {
  const top: BannerId[] = ['正黄', '正白', '正红', '正蓝'];
  const bot: BannerId[] = ['镶黄', '镶白', '镶红', '镶蓝'];
  const dragon = t >= k.画龙 && t < k.定镶边;
  return (
    <>
      <Txt x={960} y={292} size={38} anchor="middle" op={v(t, 0, k.添四旗 + 3)}>
        1615年 · 人又翻了一倍，四个固山装不下了
      </Txt>
      {top.map((id, i) => (
        <g key={id}>
          <BF id={id} x={300 + i * 420} y={340} w={200} h={140} wave={t + i} />
          <Txt x={400 + i * 420} y={540} size={34} anchor="middle" color={C.gold} op={r(t, k.正字)}>
            {id + '旗'}
          </Txt>
        </g>
      ))}
      <Txt x={960} y={580} size={30} anchor="middle" color={C.muted} op={v(t, k.画龙, k.定镶边)}>
        据朝鲜方面记载：先用画不画龙来区分
      </Txt>
      {bot.map((id, i) => (
        <g key={id}>
          <BF id={id} x={300 + i * 420} y={610} w={200} h={140} op={r(t, k.添四旗 + i * 0.4, 0.6)} sew={r(t, k.定镶边 + i * 0.3, 1.8)} dragon={dragon} wave={t + i + 2} />
          <Txt x={400 + i * 420} y={810} size={34} anchor="middle" op={r(t, k.定镶边 + 1)}>
            {id + '旗'}
          </Txt>
        </g>
      ))}
      <Dim op={v(t, k.称汗)} />
      <Card x={560} y={400} w={800} lines={['1616年', '努尔哈赤在赫图阿拉称汗', '建立后金']} head={56} op={v(t, k.称汗)} />
    </>
  );
});

// ───────── MG08 萨尔浒之战（地图）─────────
const k8 = D.MG08;
const P8: Record<string, [number, number]> = {
  赫图阿拉: [124.83, 41.63],
  抚顺: [123.92, 41.88],
  沈阳: [123.43, 41.8],
  萨尔浒: [124.15, 41.88],
  开原: [124.04, 42.55],
  尚间崖: [124.45, 42.15],
  宽甸: [124.78, 40.73],
  阿布达里冈: [125.05, 41.35],
  清河: [124.15, 41.42],
  鸦鹘关: [124.55, 41.45],
  辽阳: [123.17, 41.27],
};
const ming = (pts: [number, number][], from: number, until: number): Route => ({pts, from, to: from + 3, until, color: C.routeEnemy, width: 6, dashed: true});
const MG08: Spec = {
  title: '1619年 · 萨尔浒之战',
  cams: [{t: 0, cam: {lon: 124.2, lat: 41.72, zoom: 52}}],
  knobs: k8,
  note: '示意图 · 位置为近似',
  routes: [
    ming([P8.沈阳, P8.抚顺, P8.萨尔浒], k8.四路 + 0.5, k8.杜松 + 0.6),
    ming([P8.开原, P8.尚间崖], k8.四路 + 1.0, k8.北路 + 1.8),
    ming([P8.宽甸, P8.阿布达里冈], k8.四路 + 1.5, k8.刘綎 + 0.6),
    ming([P8.清河, P8.鸦鹘关], k8.四路 + 2.0, k8.南路 + 0.8),
    {pts: [P8.赫图阿拉, P8.萨尔浒], from: k8.西路, to: k8.西路 + 2.5, color: C.jin, width: 10},
    {pts: [P8.萨尔浒, P8.尚间崖], from: k8.北路, to: k8.北路 + 1.4, color: C.jin, width: 10},
    {pts: [P8.尚间崖, P8.赫图阿拉, P8.阿布达里冈], from: k8.东路, to: k8.东路 + 1.6, color: C.jin, width: 10},
    {pts: [P8.赫图阿拉, P8.沈阳], from: k8.迁都, to: k8.迁都 + 2.5, color: C.jin, width: 6, dashed: true},
  ],
  markers: [
    {at: P8.赫图阿拉, label: '赫图阿拉', sub: '后金老巢', kind: 'star', color: C.jin, pulse: true, from: 0},
    {at: P8.抚顺, label: '抚顺（1618年攻下）', align: 'middle', dy: -26, from: k8.抚顺, until: k8.四路 + 3, color: C.jin},
    {at: P8.沈阳, label: '沈阳', sub: '西路·杜松', align: 'end', from: k8.四路, color: C.ming},
    {at: P8.开原, label: '北路·马林', align: 'middle', dy: -24, from: k8.四路 + 0.5, color: C.ming},
    {at: P8.宽甸, label: '东路·刘綎', from: k8.四路 + 1.0, color: C.ming},
    {at: P8.清河, label: '南路·李如柏', align: 'end', from: k8.四路 + 1.5, until: k8.南路 + 0.8, color: C.ming},
    {at: P8.萨尔浒, label: '萨尔浒 · 杜松战死', align: 'middle', dy: 52, kind: 'cross', color: '#ff5a5a', from: k8.杜松},
    {at: P8.尚间崖, label: '北路溃败', kind: 'cross', color: '#ff5a5a', from: k8.北路 + 1.2},
    {at: P8.阿布达里冈, label: '刘綎战死', kind: 'cross', color: '#ff5a5a', from: k8.刘綎},
    {at: P8.鸦鹘关, label: '南路撤回', kind: 'none', color: C.muted, align: 'end', dx: -40, dy: 34, from: k8.南路 + 0.4, until: k8.拳头},
    {at: P8.辽阳, label: '辽阳', sub: '1621年攻下', align: 'end', color: C.jin, from: k8.沈阳辽阳},
  ],
  svgExtra: ({t, k}) => (
    <>
      <Card x={1330} y={300} w={520} lines={['1618年', '“七大恨”告天，对明宣战']} op={v(t, k.七大恨, k.兵力)} size={32} />
      <Card x={1330} y={300} w={520} lines={['明军约11万', '号称47万', '四路合围赫图阿拉']} op={v(t, k.兵力, k.一路去)} />
      <Card x={1330} y={300} w={520} lines={['“凭尔几路来，', '我只一路去”']} head={44} size={44} op={v(t, k.一路去, k.败三路)} color={C.text} />
      <Card x={1330} y={300} w={520} lines={['短短几天', '四路明军败了三路', '伤亡数万']} op={v(t, k.败三路, k.沈阳辽阳)} />
      <Card x={1330} y={540} w={520} lines={['平时分散', '战时攥成一个拳头']} op={v(t, k.拳头, k.沈阳辽阳)} />
      <Card x={1330} y={300} w={520} lines={['1621年 攻下沈阳、辽阳', '1625年 迁都沈阳']} size={32} head={34} op={v(t, k.沈阳辽阳)} />
    </>
  ),
};

// ───────── MG09 八股东与十王亭 ─────────
const MG09 = MG('八个旗主 · 十王亭', 'MG09', (t, k) => {
  const p1 = 1 - r(t, k.会议室, 0.8);
  const p2 = r(t, k.大政殿, 0.8);
  const owner = (id: BannerId) => (id === '正黄' || id === '镶黄' ? '努尔哈赤' : id === '正白' ? '皇太极' : '子侄');
  const ownAt = (id: BannerId) => (id === '正黄' || id === '镶黄' ? k.两黄归汗 : id === '正白' ? k.皇太极 : k.两黄归汗 + 1.5);
  const split = r(t, k.分八份 + 0.5, 1.2);
  const east = ['左翼王亭', '镶黄', '正白', '镶白', '正蓝'];
  const west = ['右翼王亭', '正黄', '正红', '镶红', '镶蓝'];
  const pav = (name: string, x: number, j: number, side: number) => {
    const isB = !name.includes('王亭');
    const b = isB ? banner(name as BannerId) : null;
    const y = 450 + j * 95;
    const a = r(t, k.十王亭 + j * 0.25 + (side > 0 ? 0 : 0.12), 0.5);
    const pulse = isB && t > k.各守一亭 ? 0.5 + 0.5 * Math.sin((t - k.各守一亭) * 4 - j) : 0;
    return (
      <g key={name} opacity={a}>
        <rect x={x - 32} y={y - 32} width={64} height={64} rx={6} fill={b ? b.field : '#6b7280'} stroke={b?.edge ?? '#2b2f36'} strokeWidth={b?.edge ? 8 : 3} />
        {pulse ? <rect x={x - 40} y={y - 40} width={80} height={80} rx={8} fill="none" stroke={C.gold} strokeWidth={3} opacity={pulse} /> : null}
        <Txt x={x + side * 50} y={y + 11} size={30} anchor={side > 0 ? 'start' : 'end'} color={b ? C.text : C.muted}>
          {isB ? name + '旗' : name}
        </Txt>
      </g>
    );
  };
  return (
    <>
      <g opacity={p1}>
        {EARLY.map((id, i) => (
          <g key={id}>
            <BF id={id} x={170 + i * 215} y={300} w={130} h={95} label={id + '旗'} wave={t + i} />
            <Txt x={235 + i * 215} y={505} size={30} anchor="middle" color={owner(id) === '子侄' ? C.muted : C.gold} op={r(t, ownAt(id))}>
              {owner(id)}
            </Txt>
          </g>
        ))}
        <g opacity={r(t, k.分八份, 0.5)}>
          {EARLY.map((id, i) => {
            const b = banner(id);
            const a0 = (i * 45 - 90) * (Math.PI / 180),
              a1 = ((i + 1) * 45 - 90) * (Math.PI / 180),
              am = (a0 + a1) / 2;
            const ox = 700 + Math.cos(am) * 34 * split,
              oy = 720 + Math.sin(am) * 34 * split,
              R = 120;
            return (
              <path
                key={id}
                d={`M ${ox} ${oy} L ${ox + R * Math.cos(a0)} ${oy + R * Math.sin(a0)} A ${R} ${R} 0 0 1 ${ox + R * Math.cos(a1)} ${oy + R * Math.sin(a1)} Z`}
                fill={b.field}
                stroke={b.edge ?? '#0b0e12'}
                strokeWidth={b.edge ? 6 : 2}
              />
            );
          })}
          <Txt x={540} y={730} size={30} anchor="end" color={C.muted}>
            缴获的东西
          </Txt>
        </g>
        <Txt x={960} y={660} size={40} op={r(t, k.分八份 + 0.5)}>
          缴获 → 分成8份，每个旗主一份
        </Txt>
        <Txt x={960} y={740} size={40} op={r(t, k.推举)}>
          大汗死了 → 8个旗主推举新汗
        </Txt>
        <Txt x={960} y={820} size={40} op={r(t, k.罢免)}>
          新汗不行 → 8个人商量换掉
        </Txt>
        <Dim op={v(t, k.合伙公司, k.会议室)} />
        <Card x={460} y={520} w={1000} lines={['一家8个股东的合伙公司', '董事长还可以被罢免']} head={52} size={38} op={v(t, k.合伙公司, k.会议室)} />
      </g>
      {p2 > 0 ? (
        <g opacity={p2}>
          <polygon
            points={Array.from({length: 8}, (_, i) => {
              const a = (i * 45 + 22.5) * (Math.PI / 180);
              return `${960 + 62 * Math.cos(a)},${330 + 62 * Math.sin(a)}`;
            }).join(' ')}
            fill="#7a2e2e"
            stroke={C.gold}
            strokeWidth={4}
          />
          <Txt x={960} y={342} size={28} anchor="middle" color={C.gold} op={r(t, k.各守一亭)}>
            大汗
          </Txt>
          <Txt x={1045} y={320} size={32}>
            大政殿
          </Txt>
          {east.map((n, j) => pav(n, 1180, j, 1))}
          {west.map((n, j) => pav(n, 740, j, -1))}
          <Txt x={1560} y={340} size={30} color={C.muted} anchor="middle">
            北 ↑
          </Txt>
          <Txt x={1560} y={850} size={24} color={C.muted} anchor="middle">
            沈阳故宫 · 示意（东在右）
          </Txt>
        </g>
      ) : null}
    </>
  );
});

// ───────── MG10 旗随人走 · 镶黄登顶 ─────────
const MG10 = MG('旗跟着人走', 'MG10', (t, k) => {
  const pA = 1 - r(t, k.怎么跑, 0.8);
  const pB = r(t, k.怎么跑 + 0.4, 0.8);
  const mv = r(t, k.两黄换手, 3);
  const dead = r(t, k['1626'], 0.8);
  const breakP = r(t, k.拆散, 1.2);
  const regroup = r(t, k.归子, 1.2);
  const box = (x: number, name: string, op = 1) => (
    <g opacity={op}>
      <rect x={x} y={330} width={500} height={420} rx={18} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
    </g>
  );
  const sw = r(t, k.左为尊 + 1, 2);
  return (
    <>
      <g opacity={pA}>
        <Txt x={960} y={292} size={38} anchor="middle" color={C.gold} op={v(t, 0, k['1626'] + 2)}>
          旗的地位，只看握在谁手里
        </Txt>
        {box(140, '努尔哈赤', 1 - dead * 0.6)}
        {box(710, '皇太极')}
        {box(1280, '')}
        <Txt x={390} y={390} size={40} anchor="middle" op={1 - dead * 0.6}>
          努尔哈赤
        </Txt>
        <Txt x={390} y={440} size={28} anchor="middle" color={C.muted} op={dead}>
          1626年去世
        </Txt>
        <Txt x={960} y={390} size={40} anchor="middle">
          皇太极
        </Txt>
        <Txt x={960} y={440} size={28} anchor="middle" color={C.gold} op={dead}>
          被推举为大汗
        </Txt>
        <Txt x={1530} y={390} size={36} anchor="middle" op={1 - r(t, k.归子, 0.6)}>
          皇太极的一个哥哥
        </Txt>
        <Txt x={1530} y={390} size={36} anchor="middle" color={C.gold} op={r(t, k.归子 + 0.3, 0.6)}>
          皇太极的儿子
        </Txt>
        <line x1={1380} y1={378} x2={1680} y2={378} stroke="#ff5a5a" strokeWidth={4} opacity={v(t, k.旗主死, k.归子)} />
        <BF id="正黄" x={lerp(200, 750, mv)} y={500} w={120} h={86} wave={t} glow={v(t, k.黄旗尊贵, k.人贵旗贵) > 0.5} />
        <BF id="镶黄" x={lerp(380, 910, mv)} y={500} w={120} h={86} wave={t + 1} glow={v(t, k.黄旗尊贵, k.人贵旗贵) > 0.5} />
        <BF id="正白" x={1070} y={500} w={120} h={86} op={1 - mv * 0.75} wave={t + 2} />
        <Txt x={1130} y={700} size={24} anchor="middle" color={C.muted} op={mv}>
          调换出去
        </Txt>
        <BF id="正蓝" x={1470} y={500} w={120} h={86} op={1 - breakP} glow={v(t, k.正蓝, k.旗主死) > 0.5} wave={t + 3} />
        {breakP > 0
          ? [0, 1, 2, 3].map((i) => {
              const ang = (i * 90 + 45) * (Math.PI / 180);
              const d = 120 * Math.sin(Math.PI * Math.min(1, breakP + regroup) * 0.5) * (1 - regroup);
              return <rect key={i} x={1470 + (i % 2) * 60 + Math.cos(ang) * d} y={500 + Math.floor(i / 2) * 43 + Math.sin(ang) * d} width={60} height={43} fill={C.blue} stroke="#0b0e12" strokeWidth={2} />;
            })
          : null}
        <Stamp x={1530} y={680} text="谋逆旧案" op={v(t, k.谋逆, k.归子 + 1)} />
        <Txt x={960} y={820} size={50} anchor="middle" color={C.gold} op={v(t, k.人贵旗贵, k.怎么跑)}>
          人贵旗贵 · 人倒旗倒
        </Txt>
      </g>
      {pB > 0 ? (
        <g opacity={pB}>
          <Txt x={960} y={300} size={40} anchor="middle" op={1 - r(t, k.左为尊, 0.6)}>
            以右为尊：右翼打头的是正黄旗
          </Txt>
          <Txt x={960} y={300} size={40} anchor="middle" color={C.gold} op={r(t, k.左为尊, 0.6)}>
            以左为尊：左翼打头的是镶黄旗
          </Txt>
          <Txt x={680} y={370} size={36} anchor="middle" color={C.gold}>
            第1
          </Txt>
          <Txt x={1240} y={370} size={36} anchor="middle" color={C.muted}>
            第2
          </Txt>
          <BF id="正黄" x={lerp(560, 1120, sw)} y={410} w={240} h={170} label="正黄旗" wave={t} />
          <BF id="镶黄" x={lerp(1120, 560, sw)} y={410} w={240} h={170} label="镶黄旗" wave={t + 1} glow={t > k.镶黄打头} />
          <Card x={560} y={690} w={800} lines={['1636年', '改国号大清，皇太极称帝']} op={v(t, k['1636'], k.左为尊)} />
          <Txt x={960} y={800} size={44} anchor="middle" op={v(t, k.定型)}>
            镶黄第一 · 正黄第二 · 一直用到清朝结束
          </Txt>
        </g>
      ) : null}
    </>
  );
});

// ───────── MG11 二十四旗矩阵 ─────────
const MG11 = MG('八旗其实是二十四旗', 'MG11', (t, k) => {
  const rows = [
    {name: '满洲', year: '1635年改称', at: k.满洲 + 1},
    {name: '蒙古', year: '1635年前后', at: k.蒙古 + 0.5},
    {name: '汉军', year: '1642年凑齐', at: k.汉军 + 0.5},
  ];
  const x0 = 380,
    cw = 180;
  return (
    <>
      <Txt x={900} y={340} size={64} anchor="middle" op={v(t, 0, k.满洲)}>
        旗人 ＝ 满族人？
      </Txt>
      <Cross x={1270} y={318} r={42} op={v(t, k.并不是, k.满洲)} />
      <Txt x={960} y={300} size={40} anchor="middle" color={C.gold} op={v(t, k.满洲 + 0.3, k.三支)}>
        1635年：女真改称“满洲”
      </Txt>
      <Txt x={960} y={350} size={30} anchor="middle" color={C.muted} op={v(t, k.满洲 + 0.6, k.三支)}>
        比改国号大清还早一年
      </Txt>
      {ORDER.map((id, i) => (
        <Txt key={id} x={x0 + i * cw + 80} y={392} size={28} anchor="middle" op={r(t, k.满洲 + 1)}>
          {id}
        </Txt>
      ))}
      {rows.map((row, j) => (
        <g key={row.name}>
          <Txt x={350} y={y11(j) + 52} size={40} anchor="end" op={r(t, row.at)}>
            {row.name}
          </Txt>
          <Txt x={350} y={y11(j) + 88} size={22} anchor="end" color={C.muted} op={r(t, row.at)}>
            {row.year}
          </Txt>
          {ORDER.map((id, i) => {
            const b = banner(id);
            return (
              <rect
                key={id}
                x={x0 + i * cw}
                y={y11(j)}
                width={160}
                height={100}
                rx={6}
                fill={b.field}
                stroke={b.edge ?? 'rgba(0,0,0,0.3)'}
                strokeWidth={b.edge ? 10 : 2}
                opacity={r(t, row.at + i * 0.1, 0.4)}
              />
            );
          })}
        </g>
      ))}
      <rect x={x0 + 2 * cw - 10} y={y11(0) - 10} width={180} height={380} rx={10} fill="none" stroke={C.gold} strokeWidth={5} opacity={v(t, k.三支, k.二十四 + 2)} />
      <Txt x={960} y={850} size={56} anchor="middle" color={C.gold} op={v(t, k.二十四, k.红衣大炮)}>
        3 × 8 ＝ 24
      </Txt>
      <Txt x={960} y={850} size={40} anchor="middle" op={v(t, k.红衣大炮, k.俄罗斯)}>
        汉军：清军早期的红衣大炮，大多由他们操作
      </Txt>
      <g opacity={v(t, k.俄罗斯, k.旗民)}>
        <rect x={x0 - 6} y={y11(0) - 6} width={172} height={112} rx={8} fill="none" stroke="#fff" strokeWidth={5} />
        <Card x={x0 + 200} y={222} w={640} lines={['镶黄旗满洲 · 俄罗斯佐领', '康熙年间编成']} size={28} head={32} op={1} />
      </g>
      <Dim op={v(t, k.旗民)} />
      <Card x={560} y={470} w={800} lines={['不分满汉', '但问旗民']} head={64} size={52} color={C.gold} op={v(t, k.旗民)} />
    </>
  );
});
function y11(j: number) {
  return 410 + j * 130;
}

// ───────── MG12 上三旗与下五旗 ─────────
const MG12 = MG('上三旗 · 下五旗', 'MG12', (t, k) => {
  const pA = 1 - r(t, k.上三下五, 0.8);
  const pB = r(t, k.上三下五 + 0.4, 0.8);
  const mv = r(t, k.收归 + 0.5, 2.2);
  const dead = r(t, k['1650'], 0.8);
  return (
    <>
      <g opacity={pA}>
        <Txt x={960} y={290} size={36} anchor="middle" op={v(t, k['1644'], k.收归)}>
          1644年 清军入关 · 摄政王多尔衮掌权
        </Txt>
        <Txt x={960} y={290} size={36} anchor="middle" color={C.gold} op={v(t, k.收归, k.上三下五)}>
          1651年 顺治亲政，把正白旗收归自己
        </Txt>
        <rect x={160} y={330} width={700} height={420} rx={18} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.18)" />
        <Txt x={510} y={390} size={42} anchor="middle">
          皇帝
        </Txt>
        <rect x={1060} y={330} width={700} height={420} rx={18} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.18)" opacity={r(t, k['1644']) * (1 - dead * 0.6)} />
        <Txt x={1410} y={390} size={40} anchor="middle" op={r(t, k['1644']) * (1 - dead * 0.6)}>
          多尔衮（摄政王）
        </Txt>
        <Txt x={1410} y={690} size={28} anchor="middle" color={C.muted} op={v(t, k.多尔衮, k['1650'])}>
          努尔哈赤第十四子 · 扶顺治上位
        </Txt>
        <Txt x={1410} y={690} size={30} anchor="middle" color={C.muted} op={r(t, k['1650'])}>
          1650年底 死于塞外
        </Txt>
        <BF id="镶黄" x={220} y={450} w={150} h={110} label="镶黄旗" wave={t} />
        <BF id="正黄" x={440} y={450} w={150} h={110} label="正黄旗" wave={t + 1} />
        <BF id="正白" x={lerp(1335, 660, mv)} y={450} w={150} h={110} label="正白旗" op={r(t, k['1644'])} wave={t + 2} glow={mv > 0.98} />
        <Txt x={960} y={830} size={40} anchor="middle" color={C.gold} op={v(t, k.不靠战功, k.上三下五)}>
          挤进前三，靠的不是战功，是原主人没了
        </Txt>
      </g>
      {pB > 0 ? (
        <g opacity={pB}>
          <Txt x={540} y={400} size={44} anchor="end" color={C.gold}>
            上三旗
          </Txt>
          <Txt x={540} y={450} size={28} anchor="end" color={C.muted}>
            皇帝亲自统领
          </Txt>
          {(['镶黄', '正黄', '正白'] as BannerId[]).map((id, i) => (
            <BF key={id} id={id} x={600 + i * 220} y={320} w={140} h={100} label={id + '旗'} wave={t + i} />
          ))}
          <Txt x={540} y={680} size={44} anchor="end">
            下五旗
          </Txt>
          <Txt x={540} y={730} size={28} anchor="end" color={C.muted}>
            分给各位王爷
          </Txt>
          {(['正红', '镶白', '镶红', '正蓝', '镶蓝'] as BannerId[]).map((id, i) => (
            <BF key={id} id={id} x={600 + i * 220} y={600} w={140} h={100} label={id + '旗'} op={r(t, k.上三下五 + 1 + i * 0.2, 0.5)} wave={t + i} />
          ))}
        </g>
      ) : null}
    </>
  );
});

// ───────── MG13 北京内城方位 ─────────
const MG13 = MG('八旗在北京内城怎么住', 'MG13', (t, k) => {
  // 内城 610..1310 × 290..770；外城 540..1380 × 770..880
  const Z: {id: BannerId; x: number; y: number; w: number; h: number; g: number}[] = [
    {id: '正黄', x: 610, y: 290, w: 350, h: 90, g: 0},
    {id: '镶黄', x: 960, y: 290, w: 350, h: 90, g: 0},
    {id: '正白', x: 1090, y: 380, w: 220, h: 130, g: 1},
    {id: '镶白', x: 1090, y: 510, w: 220, h: 130, g: 1},
    {id: '正红', x: 610, y: 380, w: 220, h: 130, g: 2},
    {id: '镶红', x: 610, y: 510, w: 220, h: 130, g: 2},
    {id: '镶蓝', x: 610, y: 640, w: 350, h: 130, g: 3},
    {id: '正蓝', x: 960, y: 640, w: 350, h: 130, g: 3},
  ];
  const city = r(t, k.内城, 1);
  const out = r(t, k.迁外城 + 1, 3);
  const side = (x: number) => x >= 960;
  const wingL = v(t, k.左翼东, k.五行);
  const wingR = v(t, k.右翼西, k.五行);
  return (
    <>
      <Card x={560} y={300} w={800} lines={['入关的八旗兵丁 17万多', '连家眷、奴仆 大约四五十万人']} op={v(t, 0, k.内城 + 0.5)} />
      <g opacity={city}>
        <rect x={540} y={770} width={840} height={110} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
        <Txt x={960} y={835} size={30} anchor="middle" color={C.muted}>
          外城
        </Txt>
        <rect x={610} y={290} width={700} height={480} fill="rgba(255,255,255,0.05)" stroke="#d9c7a0" strokeWidth={5} />
        {Z.map((z) => {
          const b = banner(z.id);
          const a = r(t, k.四色 + z.g * 0.6, 0.6);
          const dim = Math.max(
            side(z.x + z.w / 2) ? 0 : wingL * 0.55,
            side(z.x + z.w / 2) ? wingR * 0.55 : 0
          );
          return (
            <g key={z.id} opacity={a * (1 - dim)}>
              <rect x={z.x + 4} y={z.y + 4} width={z.w - 8} height={z.h - 8} fill={b.field} stroke={b.edge ?? 'none'} strokeWidth={b.edge ? 10 : 0} />
              <Txt x={z.x + z.w / 2} y={z.y + z.h / 2 + 12} size={30} anchor="middle" color={b.field === C.white ? '#1d1d1d' : C.text} halo={b.field === C.white ? C.white : '#0b0e12'}>
                {z.id + '旗'}
              </Txt>
            </g>
          );
        })}
        <rect x={830} y={380} width={260} height={260} fill="#4a4f57" stroke="#d9c7a0" strokeWidth={3} />
        <Txt x={960} y={520} size={34} anchor="middle" color={C.muted}>
          皇城
        </Txt>
        {Array.from({length: 14}, (_, i) => {
          const x0 = 660 + (i % 7) * 95,
            y0 = 330 + Math.floor(i / 7) * 330;
          const y = lerp(y0, 810 + (i % 2) * 30, out);
          const x = lerp(x0, 600 + i * 55, out);
          return <circle key={i} cx={x} cy={y} r={9} fill="#9fb3c8" opacity={r(t, k.内城 + 0.5) * (1 - r(t, k.四色, 0.5))} />;
        })}
        <Txt x={960} y={262} size={30} anchor="middle" op={v(t, k.迁外城, k.四色)}>
          1648年：内城汉人大多迁往外城
        </Txt>
      </g>
      <Txt x={1330} y={540} size={46} color={C.yellow} op={v(t, k.左右翼, k.五行)}>
        左翼 · 东城
      </Txt>
      <Txt x={590} y={540} size={46} anchor="end" color="#ff8a8a" op={v(t, k.左右翼, k.五行)}>
        右翼 · 西城
      </Txt>
      <path
        d="M 600 300 Q 420 560 700 860 M 1320 300 Q 1500 560 1220 860"
        fill="none"
        stroke={C.gold}
        strokeWidth={4}
        strokeDasharray="4 16"
        strokeLinecap="round"
        opacity={v(t, k.原封不动, k.五行) * 0.8}
      />
      <Card x={1390} y={290} w={480} lines={['五行说', '黄＝土 → 镇北', '白＝金 → 守东', '红＝火 → 在西', '蓝＝水 → 在南']} size={30} op={v(t, k.五行, k.两说 + 3)} />
      <Stamp x={1630} y={625} text="存疑" op={r(t, k.十王亭 + 1)} />
      <Card x={50} y={290} w={500} lines={['1625年 沈阳十王亭', '已经按左右翼摆']} size={30} op={v(t, k.十王亭)} />
      <Txt x={300} y={500} size={34} anchor="middle" color={C.gold} op={r(t, k.更站得住)}>
        打猎老习惯：更站得住
      </Txt>
      <Txt x={1630} y={700} size={30} anchor="middle" color={C.muted} op={r(t, k.更站得住 + 0.5)}>
        后人往上贴的解释
      </Txt>
      <Txt x={960} y={262} size={34} anchor="middle" op={r(t, k.两说)}>
        史料没说死，两种说法都有人支持
      </Txt>
    </>
  );
});

// ───────── MG14 全国满城（地图 + 成都满城示意）─────────
const k14 = D.MG14;
const CHN = {lon: 112.5, lat: 31.3, zoom: 6.3};
const CD = {lon: 104.07, lat: 30.67, zoom: 60};
const HZ = {lon: 120.16, lat: 30.27, zoom: 40};
const city = (at: [number, number], label: string, from: number, align: Marker['align'] = 'start', until?: number): Marker => ({at, label, from, align, until, color: C.jin});
const MG14: Spec = {
  title: '驻防各地的满城',
  cams: [
    {t: 0, cam: CHN},
    {t: k14.成都满城, cam: CHN},
    {t: k14.成都满城 + 1.6, cam: CD},
    {t: k14.旗下, cam: CD},
    {t: k14.旗下 + 1.2, cam: CHN},
    {t: k14.旗下 + 2.4, cam: HZ},
  ],
  knobs: k14,
  note: '示意图 · 位置为近似',
  markers: [
    {at: [116.4, 39.9], label: '北京', kind: 'star', color: C.gold, from: 0},
    city([108.94, 34.34], '西安', k14.西安, 'end'),
    city([120.16, 30.27], '杭州', k14.杭州, 'start', k14.旗下 + 1.2),
    city([112.24, 30.33], '荆州', k14.荆州, 'end'),
    city([118.8, 32.06], '南京', k14.南京, 'end'),
    city([113.26, 23.13], '广州', k14.广州),
    city([104.07, 30.67], '成都', k14.成都, 'end', k14.成都满城 + 1.4),
    {at: [120.16, 30.27], label: '杭州', sub: '湖滨一带，老杭州人叫“旗下”', color: C.jin, from: k14.旗下 + 2.2, pulse: true},
  ],
  svgExtra: ({t, k}) => {
    const o = v(t, k.成都满城 + 1.4, k.旗下, 0.7);
    const rename = r(t, k.宽窄 + 0.8, 0.8);
    return (
      <>
        <Card x={1380} y={300} w={480} lines={['满城', '城里再修一圈城墙', '旗人单独住']} op={v(t, k.满城, k.成都满城 + 1)} />
        {o > 0 ? (
          <g opacity={o}>
            <rect width={1920} height={1080} fill="url(#paper)" />
            <rect x={780} y={330} width={560} height={500} fill="rgba(255,255,255,0.04)" stroke="#d9c7a0" strokeWidth={4} />
            <Txt x={1060} y={600} size={38} anchor="middle" color={C.muted}>
              成都大城
            </Txt>
            <rect x={540} y={470} width={240} height={290} fill="rgba(224,165,38,0.22)" stroke={C.jin} strokeWidth={5} />
            <Txt x={660} y={450} size={30} anchor="middle" color={C.gold}>
              少城 · 满城（1718年）
            </Txt>
            {[520, 580, 640, 700].map((y, i) => (
              <line key={i} x1={555} y1={y} x2={765} y2={y} stroke="#d9c7a0" strokeWidth={i === 1 || i === 2 ? 4 : 2} opacity={0.7} />
            ))}
            <Txt x={660} y={572} size={24} anchor="middle" op={r(t, k.胡同) * (1 - rename)}>
              兴仁胡同
            </Txt>
            <Txt x={660} y={632} size={24} anchor="middle" op={r(t, k.胡同) * (1 - rename)}>
              太平胡同
            </Txt>
            <Txt x={660} y={572} size={26} anchor="middle" color={C.gold} op={rename}>
              宽巷子
            </Txt>
            <Txt x={660} y={632} size={26} anchor="middle" color={C.gold} op={rename}>
              窄巷子
            </Txt>
            <Txt x={1400} y={430} size={36} op={r(t, k.面积)}>
              不到1平方公里
            </Txt>
            <Txt x={1400} y={500} size={36} op={r(t, k.两万)}>
              鼎盛时两万多旗人
            </Txt>
            <Txt x={1400} y={570} size={36} op={r(t, k.落锁)}>
              城门按时落锁
            </Txt>
            <Txt x={1400} y={640} size={30} color={C.muted} op={r(t, k.落锁 + 1)}>
              外人不能随便进，旗人不能随便出
            </Txt>
            <Txt x={960} y={292} size={38} anchor="middle" color={C.gold} op={r(t, k.三大炮)}>
              三百年前是兵营，今天是宽窄巷子
            </Txt>
          </g>
        ) : null}
      </>
    );
  },
};

// ───────── MG15 钱粮与绿营 ─────────
const MG15 = MG('铁杆庄稼 · 八旗和绿营', 'MG15', (t, k) => {
  const pA = 1 - r(t, k.不唯一, 0.8);
  const pB = r(t, k.不唯一 + 0.4, 0.8);
  const bar = r(t, k.人数, 1.5);
  const chain = ['生在旗册上', '长大挑上兵', '钱粮按月到手'];
  return (
    <>
      <g opacity={pA}>
        <Card
          x={140}
          y={300}
          w={860}
          align="start"
          size={34}
          head={36}
          lines={['八旗兵的饷（北京）', '前锋、护军：每月4两银子', '马甲（骑兵）：每月3两 + 每年48斛米', '步兵：每月1两5钱，米减半']}
          op={1}
        />
        <rect x={1180} y={380} width={180} height={220} rx={40} fill="#c9b48a" stroke="#8a7550" strokeWidth={5} opacity={r(t, k.米)} />
        <Txt x={1270} y={505} size={44} anchor="middle" color="#5b4a2b" halo="#c9b48a" op={r(t, k.米)}>
          米
        </Txt>
        {Array.from({length: 8}, (_, i) => (
          <Person key={i} x={1450 + (i % 4) * 90} y={440 + Math.floor(i / 4) * 140} s={1.1} op={r(t, k.七八口 + i * 0.12, 0.4)} />
        ))}
        <Txt x={1580} y={650} size={30} anchor="middle" op={r(t, k.七八口 + 1)}>
          够七八口人吃一年
        </Txt>
        <Txt x={1580} y={700} size={28} anchor="middle" color={C.muted} op={r(t, k.赏银)}>
          逢年过节另有赏银
        </Txt>
        {chain.map((c, i) => (
          <g key={c} opacity={r(t, k.铁杆 + 1 + i * 0.6, 0.5)}>
            <rect x={240 + i * 500} y={740} width={420} height={90} rx={14} fill={C.panel} stroke={C.gold} strokeWidth={2} />
            <Txt x={450 + i * 500} y={798} size={36} anchor="middle">
              {c}
            </Txt>
            {i < 2 ? (
              <Txt x={700 + i * 500} y={800} size={40} anchor="middle" color={C.gold}>
                →
              </Txt>
            ) : null}
          </g>
        ))}
      </g>
      {pB > 0 ? (
        <g opacity={pB}>
          <Flag x={300} y={320} w={150} h={100} field={C.green} op={r(t, k.绿营)} wave={t} />
          <Txt x={500} y={370} size={36} op={r(t, k.绿营)}>
            绿营：投降的明军改编，打绿旗
          </Txt>
          <Txt x={300} y={555} size={40} anchor="end">
            八旗
          </Txt>
          <rect x={330} y={515} width={370 * bar} height={56} rx={6} fill={C.yellow} />
          <Txt x={340 + 370 * bar} y={556} size={34} op={bar}>
            约20万
          </Txt>
          <Txt x={300} y={655} size={40} anchor="end">
            绿营
          </Txt>
          <rect x={330} y={615} width={1110 * bar} height={56} rx={6} fill={C.green} />
          <Txt x={340 + 1110 * bar} y={656} size={34} op={bar}>
            约60万
          </Txt>
          <Txt x={330} y={480} size={24} color={C.muted} op={bar}>
            常见说法，约数
          </Txt>
          <Txt x={330} y={760} size={32} op={r(t, k.分工)}>
            八旗：守北京、守要地，皇帝的嫡系
          </Txt>
          <Txt x={330} y={815} size={32} op={r(t, k.分工 + 1.5)}>
            绿营：管地方治安、打仗冲在前，饷银低一截
          </Txt>
        </g>
      ) : null}
    </>
  );
});

// ───────── MG16 人口与兵额 ─────────
const MG16 = MG('人越来越多，兵额不变', 'MG16', (t, k) => {
  const x0 = 220,
    x1 = 1180,
    yb = 820,
    yq = 640;
  const p = r(t, k.毛病, Math.max(1, k.康熙 - k.毛病));
  const N = 60;
  const pop = (u: number) => yb - 70 - 420 * Math.pow(u, 1.8);
  const quota = (u: number) => (u > 0.62 ? yq - 28 : yq); // 雍正设养育兵，名额略增
  const xs = Array.from({length: N + 1}, (_, i) => i / N).filter((u) => u <= p);
  const popPath = xs.map((u, i) => `${i ? 'L' : 'M'} ${x0 + (x1 - x0) * u} ${pop(u)}`).join(' ');
  const qPath = xs.map((u, i) => `${i ? 'L' : 'M'} ${x0 + (x1 - x0) * u} ${quota(u)}`).join(' ');
  const gap = xs.filter((u) => pop(u) < quota(u));
  const gapPath = gap.length
    ? gap.map((u, i) => `${i ? 'L' : 'M'} ${x0 + (x1 - x0) * u} ${pop(u)}`).join(' ') +
      ' ' +
      [...gap].reverse().map((u) => `L ${x0 + (x1 - x0) * u} ${quota(u)}`).join(' ') +
      ' Z'
    : '';
  return (
    <>
      <line x1={x0} y1={yb} x2={x1 + 20} y2={yb} stroke={C.muted} strokeWidth={3} />
      <line x1={x0} y1={yb} x2={x0} y2={300} stroke={C.muted} strokeWidth={3} />
      {['入关', '康熙', '雍正', '乾隆'].map((s, i) => (
        <Txt key={s} x={x0 + 60 + i * 290} y={yb + 44} size={28} anchor="middle" color={C.muted}>
          {s}
        </Txt>
      ))}
      <path d={gapPath} fill="#ff7b7b" opacity={0.3 * r(t, k.闲散)} />
      <path d={popPath} fill="none" stroke={C.yellow} strokeWidth={7} strokeLinecap="round" />
      <path d={qPath} fill="none" stroke="#7fc8ff" strokeWidth={7} strokeLinecap="round" />
      <Txt x={x1 - 10} y={pop(Math.min(p, 1)) - 18} size={32} anchor="end" color={C.yellow} op={r(t, k.毛病 + 2)}>
        旗人人口
      </Txt>
      <Txt x={x1 - 10} y={yq + 50} size={32} anchor="end" color="#7fc8ff" op={r(t, k.闲散)}>
        兵的名额（定死）
      </Txt>
      <Txt x={x0 + (x1 - x0) * 0.82} y={yq - 90} size={34} anchor="middle" color="#ff9b9b" op={r(t, k.闲散 + 2)}>
        闲散旗人
      </Txt>
      <Txt x={x0 + 10} y={290} size={22} color={C.muted}>
        示意，不按真实比例
      </Txt>
      <Card x={1250} y={300} w={620} lines={['康熙中后期', '拿国库银子替旗兵还债']} size={32} op={r(t, k.康熙)} />
      <Card x={1250} y={470} w={620} lines={['雍正', '设“养育兵”，半大孩子也领钱粮']} size={30} op={r(t, k.雍正)} />
      <Card x={1250} y={640} w={620} lines={['户部存银四千多万两', '大意：全赏给兵丁也乐意']} size={30} head={34} op={r(t, k.国库)} />
      <Dim op={v(t, k.停不下)} />
      <Txt x={960} y={560} size={68} anchor="middle" color={C.gold} op={v(t, k.停不下)}>
        钱能发，人口停不下来
      </Txt>
    </>
  );
});

export const ALL_SPECS: Record<string, Spec> = {MG01, MG02, MG03, MG04, MG05, MG06, MG07, MG08, MG09, MG10, MG11, MG12, MG13, MG14, MG15, MG16};
