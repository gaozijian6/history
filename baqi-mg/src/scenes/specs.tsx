// 《“正黄旗”“镶白旗”到底是什么意思？八旗是怎么来的？》8 段 MG 动画（只做复杂概念和对比图）
// 每段的 knobs 是这段里各个动作开始的时间（秒），已按配音对好，见 design.json；
// 想微调就在对时编辑器里调，调过的时间存进 src/timings.json。
import React from 'react';
import type {Spec} from '../lib/MapScene';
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

// ───────── MG01 围猎阵型（面朝南：左翼在东、右翼在西）─────────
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
const MG01 = MG('围猎：左翼和右翼', 'MG01', (t, k) => {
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

// ───────── MG02 牛录·甲喇·固山 + 佐领·参领·都统 ─────────
const MG02 = MG('牛录 · 甲喇 · 固山', 'MG02', (t, k) => {
  const g = 1 - r(t, k.招牌, 0.8);
  const p2 = r(t, k.官名, 0.8);
  const n = t < k.甲喇 ? 300 : t < k.七千五 ? 1500 : Math.round(1500 + 6000 * r(t, k.七千五, 1.5));
  const cell = 64,
    gap = 14,
    x0 = 720,
    y0 = 300;
  const rows = [
    {mz: '固山额真', hz: '都统', at: k.都统, n: '一整面旗，七千多人连家眷', nAt: k.管多少 + 1.5},
    {mz: '甲喇额真', hz: '参领', at: k.参领, n: '5个牛录', nAt: k.管多少 + 0.8},
    {mz: '牛录额真', hz: '佐领', at: k.佐领, n: '三百来号人', nAt: k.管多少},
  ];
  const addr = ['某某旗', '满洲', '第几参领', '第几佐领', '找到这个人'];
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
      <BF id="正黄" x={720} y={340} w={320} h={220} op={v(t, k.招牌 + 0.4, k.官名)} wave={t} />
      <Card x={1150} y={380} w={560} lines={['一个旗', '约7500人的编制', '那块黄布只是招牌']} op={v(t, k.招牌 + 0.6, k.官名)} />
      {p2 > 0 ? (
        <g opacity={p2}>
          <Txt x={480} y={310} size={30} anchor="middle" color={C.muted}>
            满语叫法
          </Txt>
          <Txt x={960} y={310} size={30} anchor="middle" color={C.muted}>
            汉文官名
          </Txt>
          <Txt x={1420} y={310} size={30} anchor="middle" color={C.muted}>
            管多少人
          </Txt>
          {rows.map((row, j) => {
            const y = 340 + j * 100;
            return (
              <g key={row.hz}>
                <rect x={260} y={y} width={1400} height={80} rx={12} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)" />
                <Txt x={480} y={y + 52} size={38} anchor="middle">
                  {row.mz}
                </Txt>
                <Txt x={720} y={y + 52} size={38} anchor="middle" color={C.gold} op={r(t, row.at, 0.4)}>
                  →
                </Txt>
                <Txt x={960} y={y + 54} size={44} anchor="middle" color={C.gold} op={r(t, row.at, 0.5)}>
                  {row.hz}
                </Txt>
                <Txt x={1420} y={y + 50} size={32} anchor="middle" op={r(t, row.nAt, 0.5)}>
                  {row.n}
                </Txt>
              </g>
            );
          })}
          <Txt x={960} y={710} size={32} anchor="middle" color={C.muted} op={r(t, k.住址)}>
            清朝档案里的写法，就是一个旗人的完整住址
          </Txt>
          {addr.map((a, i) => {
            const x = 275 + i * 280;
            const on = r(t, k.一层层 + i * 0.55, 0.4);
            return (
              <g key={a} opacity={r(t, k.住址 + 0.4 + i * 0.15, 0.4)}>
                <rect x={x} y={735} width={250} height={70} rx={10} fill={i === 4 ? C.panel : 'rgba(224,165,38,' + (0.12 + 0.5 * on) + ')'} stroke={C.gold} strokeWidth={on > 0.5 ? 4 : 1.5} />
                <Txt x={x + 125} y={782} size={32} anchor="middle" color={i === 4 ? C.gold : C.text} op={i === 4 ? on : 1}>
                  {a}
                </Txt>
                {i < 4 ? (
                  <Txt x={x + 265} y={782} size={30} anchor="middle" color={C.gold}>
                    ›
                  </Txt>
                ) : null}
              </g>
            );
          })}
          <Txt x={960} y={870} size={28} anchor="middle" color={C.muted} op={r(t, k.用到灭亡)}>
            都统这个官名，一直用到清朝灭亡以后
          </Txt>
        </g>
      ) : null}
    </>
  );
});

// ───────── MG03 镶黄登顶：以右为尊改成以左为尊 ─────────
const LEFT_WING: BannerId[] = ['镶黄', '正白', '镶白', '正蓝'];
const RIGHT_WING: BannerId[] = ['正黄', '正红', '镶红', '镶蓝'];
const MG03 = MG('镶黄旗怎么排到了第一', 'MG03', (t, k) => {
  const sw = r(t, k.左为尊 + 0.6, 1.6); // 0：右翼在上（打头），1：左翼在上
  const yTop = 390,
    yBot = 620;
  const row = (ids: BannerId[], y: number, label: string, color: string, lead: boolean) => (
    <g>
      <Txt x={540} y={y + 62} size={40} anchor="end" color={color}>
        {label}
      </Txt>
      {ids.map((id, i) => (
        <BF key={id} id={id} x={600 + i * 230} y={y} w={140} h={100} label={id + '旗'} wave={t + i} glow={lead && i === 0} />
      ))}
    </g>
  );
  return (
    <>
      <Txt x={960} y={300} size={40} anchor="middle" op={v(t, 0, k.右为尊)}>
        1636年 · 皇太极改国号大清，正式称帝
      </Txt>
      <Txt x={960} y={300} size={40} anchor="middle" op={v(t, k.右为尊, k.左为尊)}>
        老习惯：以右为尊，右翼打头
      </Txt>
      <Txt x={960} y={300} size={40} anchor="middle" color={C.gold} op={r(t, k.左为尊, 0.6)}>
        改成：以左为尊，左翼打头
      </Txt>
      <g opacity={r(t, 0, 0.8)}>
        {row(RIGHT_WING, lerp(yTop, yBot, sw), '右翼', '#ff8a8a', sw < 0.5)}
        {row(LEFT_WING, lerp(yBot, yTop, sw), '左翼', C.yellow, sw >= 0.5 && t > k.镶黄打头)}
        <Txt x={670} y={yTop - 34} size={34} anchor="middle" color={C.gold}>
          第1
        </Txt>
      </g>
      <Txt x={960} y={850} size={40} anchor="middle" op={r(t, k.定型)}>
        镶黄第一 · 正黄第二 · 一直用到清朝结束
      </Txt>
    </>
  );
});

// ───────── MG04 二十四旗矩阵 ─────────
const MG04 = MG('八旗其实是二十四旗', 'MG04', (t, k) => {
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

// ───────── MG05 上三旗与下五旗 ─────────
const UP3: BannerId[] = ['镶黄', '正黄', '正白'];
const DOWN5: BannerId[] = ['正红', '镶白', '镶红', '正蓝', '镶蓝'];
const MG05 = MG('上三旗 · 下五旗', 'MG05', (t, k) => {
  const kid = r(t, k.皇子 + 0.8, 2);
  const lift = r(t, k.抬旗 + 0.6, 2);
  const weak = r(t, k.收权, 1) * 0.55;
  const note = (x: number, y: number, s: string, at: number, end = Infinity, color = C.text, size = 32) => (
    <Txt x={x} y={y} size={size} color={color} op={v(t, at, end)}>
      {s}
    </Txt>
  );
  return (
    <>
      <rect x={180} y={280} width={920} height={190} rx={16} fill="rgba(242,193,78,0.08)" stroke={C.gold} strokeWidth={2} />
      <Txt x={210} y={322} size={34} color={C.gold}>
        上三旗 · 皇帝亲领
      </Txt>
      {UP3.map((id, i) => (
        <BF key={id} id={id} x={240 + i * 170} y={350} w={100} h={70} wave={t + i} glow={id === '镶黄' && v(t, k.慈禧 + 1, k.门牌) > 0.5} />
      ))}
      <rect x={180} y={560} width={920} height={190} rx={16} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
      <Txt x={210} y={602} size={34}>
        下五旗 · 分给王爷
      </Txt>
      {DOWN5.map((id, i) => (
        <BF key={id} id={id} x={240 + i * 170} y={630} w={100} h={70} op={1 - weak} wave={t + i} glow={id === '镶蓝' && v(t, k.慈禧, k.慈禧 + 1.2) > 0.5} />
      ))}
      {note(1140, 330, '侍卫：只从上三旗里挑', k.侍卫)}
      {note(1140, 385, '包衣：专门伺候皇帝一家', k.包衣)}
      {note(1140, 440, '→ 组成内务府', k.内务府, Infinity, C.gold)}
      {note(1140, 640, '家奴：只伺候自家王爷', k.王爷家奴, k.抬旗)}
      {note(1140, 700, '皇子封王 → 搬去下五旗', k.皇子, k.抬旗)}
      {note(1140, 750, '起跑线比好多侍卫还靠后', k.起跑线, k.抬旗, C.muted, 28)}
      <Person x={1040} y={lerp(455, 735, kid)} s={1.1} color={C.gold} op={v(t, k.皇子, k.抬旗)} />
      <g opacity={v(t, k.抬旗, k.收权)}>
        <path d={`M 1040 690 L 1040 ${lerp(690, 430, lift)}`} stroke={C.gold} strokeWidth={6} strokeDasharray="10 8" />
        <path d={`M 1024 ${lerp(690, 430, lift) + 18} L 1040 ${lerp(690, 430, lift)} L 1056 ${lerp(690, 430, lift) + 18}`} fill="none" stroke={C.gold} strokeWidth={6} />
        <rect x={1020} y={lerp(690, 430, lift) - 2} width={40} height={30} fill={C.gold} />
        <path d={`M 1014 ${lerp(690, 430, lift)} L 1040 ${lerp(690, 430, lift) - 22} L 1066 ${lerp(690, 430, lift)} Z`} fill={C.gold} />
      </g>
      {note(1140, 640, '抬旗：下五旗 → 上三旗', k.抬旗 + 0.3, k.收权, C.gold)}
      {note(1140, 700, '包衣 → 正身旗', k.包衣进正身, k.收权)}
      {note(1140, 750, '皇后、太后的娘家常被抬一抬', k.娘家, k.收权, C.muted, 28)}
      <Txt x={640} y={526} size={28} anchor="middle" color={C.gold} op={v(t, k.慈禧, k.收权)}>
        叶赫那拉氏：镶蓝旗 → 镶黄旗（据说）
      </Txt>
      <Txt x={640} y={526} size={30} anchor="middle" color={C.gold} op={v(t, k.都统, k.一人公司)}>
        各旗大事 → 皇帝任命的都统来管
      </Txt>
      {note(1140, 660, '王爷：名义上还是旗主，实际挂个名', k.收权 + 0.5, k.一人公司, C.muted, 28)}
      <Dim op={v(t, k.一人公司)} />
      <Card x={460} y={420} w={1000} lines={['八个股东的合伙公司', '→ 皇帝的一人公司']} head={52} size={44} op={v(t, k.一人公司)} />
    </>
  );
});

// ───────── MG06 北京内城方位 ─────────
const MG06 = MG('八旗在北京内城怎么住', 'MG06', (t, k) => {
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
  const wingL = v(t, k.左翼东, k.右翼西);
  const wingR = v(t, k.右翼西, k.原封不动);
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

// ───────── MG07 八旗和绿营 ─────────
const MG07 = MG('八旗和绿营', 'MG07', (t, k) => {
  const bar = r(t, k.人数, 1.5);
  return (
    <>
      <Flag x={300} y={320} w={150} h={100} field={C.green} op={r(t, k.绿营)} wave={t} />
      <Txt x={500} y={370} size={36} op={r(t, k.绿营)}>
        绿营：投降的明军改编，打绿旗
      </Txt>
      <Txt x={300} y={555} size={40} anchor="end" op={r(t, k.人数 - 0.5)}>
        八旗
      </Txt>
      <rect x={330} y={515} width={370 * bar} height={56} rx={6} fill={C.yellow} />
      <Txt x={340 + 370 * bar} y={556} size={34} op={bar}>
        约20万
      </Txt>
      <Txt x={300} y={655} size={40} anchor="end" op={r(t, k.人数 - 0.5)}>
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
    </>
  );
});

// ───────── MG08 人口与兵额 ─────────
const MG08 = MG('人越来越多，兵额不变', 'MG08', (t, k) => {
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

export const ALL_SPECS: Record<string, Spec> = {MG01, MG02, MG03, MG04, MG05, MG06, MG07, MG08};
