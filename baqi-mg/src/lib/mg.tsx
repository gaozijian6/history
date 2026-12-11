// MG 动画用的小零件：旗子、文字、信息卡、小人、箭头。全部画在 1920×1080 的 SVG 里。
import React from 'react';
import {ramp, vis} from './anim';
import {C, FONT} from './theme';

export {ramp, vis};

export type BannerId = '镶黄' | '正黄' | '正白' | '正红' | '镶白' | '镶红' | '正蓝' | '镶蓝';
export type Banner = {id: BannerId; field: string; edge: string | null};

const F: Record<string, string> = {黄: C.yellow, 白: C.white, 红: C.red, 蓝: C.blue};
export const banner = (id: BannerId): Banner => ({
  id,
  field: F[id[1]],
  edge: id[0] === '正' ? null : id[1] === '红' ? C.white : C.red,
});

// 清朝官方座次
export const ORDER: BannerId[] = ['镶黄', '正黄', '正白', '正红', '镶白', '镶红', '正蓝', '镶蓝'];
// 入关前的顺序（四正四镶）
export const EARLY: BannerId[] = ['正黄', '镶黄', '正白', '镶白', '正红', '镶红', '正蓝', '镶蓝'];

// 一面旗：x,y 是旗杆顶端；w,h 是旗面大小
// edge 是镶边颜色，sew 是镶边缝到了几成（0~1），只缝旗杆以外的三条边
export const Flag: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  field: string;
  edge?: string | null;
  sew?: number;
  op?: number;
  scale?: number;
  dragon?: boolean;
  label?: string;
  labelColor?: string;
  glow?: boolean;
  wave?: number; // 时间，给一点飘动
}> = ({x, y, w = 150, h = 110, field, edge, sew = 1, op = 1, scale = 1, dragon, label, labelColor, glow, wave = 0}) => {
  if (op <= 0) return null;
  const b = Math.max(8, w * 0.09);
  const sway = Math.sin(wave * 2.2) * 3;
  const per = w + h + w;
  const pole = h + 50;
  return (
    <g opacity={op} transform={`translate(${x},${y}) scale(${scale})`}>
      <line x1={0} y1={-12} x2={0} y2={pole} stroke="#8a6a3c" strokeWidth={7} strokeLinecap="round" />
      <circle cx={0} cy={-16} r={8} fill={C.gold} />
      <g transform={`skewY(${sway * 0.4})`}>
        {glow ? <rect x={-6} y={-6} width={w + 12} height={h + 12} rx={6} fill="none" stroke={C.gold} strokeWidth={5} filter="url(#glow)" /> : null}
        <rect x={0} y={0} width={w} height={h} fill={field} stroke="rgba(0,0,0,0.35)" strokeWidth={1.5} />
        {edge && sew > 0 ? (
          <path
            d={`M 0 ${b / 2} H ${w - b / 2} V ${h - b / 2} H 0`}
            fill="none"
            stroke={edge}
            strokeWidth={b}
            strokeDasharray={`${per} ${per}`}
            strokeDashoffset={per * (1 - Math.min(1, sew))}
          />
        ) : null}
        {dragon ? (
          <text x={w / 2} y={h / 2 + 22} textAnchor="middle" fontSize={h * 0.55} fontWeight={900} fill="rgba(0,0,0,0.55)" style={{fontFamily: FONT}}>
            龙
          </text>
        ) : null}
      </g>
      {label ? (
        <Txt x={w / 2} y={h + 60} size={34} anchor="middle" color={labelColor ?? C.text}>
          {label}
        </Txt>
      ) : null}
    </g>
  );
};

// 带描边的文字
export const Txt: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
  op?: number;
  halo?: string;
  children: React.ReactNode;
}> = ({x, y, size = 36, color = C.text, anchor = 'start', weight = 800, op = 1, halo = '#0b0e12', children}) =>
  op <= 0 ? null : (
    <text
      x={x}
      y={y}
      fontSize={size}
      fill={color}
      textAnchor={anchor}
      fontWeight={weight}
      stroke={halo}
      strokeWidth={size / 5}
      paintOrder="stroke"
      opacity={op}
      style={{fontFamily: FONT}}
    >
      {children}
    </text>
  );

// 信息卡：几行字，第一行可以加大
export const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  lines: string[];
  op: number;
  size?: number;
  head?: number;
  color?: string;
  align?: 'start' | 'middle';
}> = ({x, y, w, lines, op, size = 34, head, color = C.gold, align = 'middle'}) => {
  if (op <= 0) return null;
  const lh = size * 1.5;
  const hs = head ?? size;
  const h = 44 + hs * 1.4 + (lines.length - 1) * lh;
  const tx = align === 'middle' ? x + w / 2 : x + 36;
  return (
    <g opacity={op} transform={`translate(0,${(1 - op) * 16})`}>
      <rect x={x} y={y} width={w} height={h} rx={18} fill={C.panel} stroke="rgba(255,255,255,0.12)" />
      {lines.map((l, i) => (
        <text
          key={i}
          x={tx}
          y={y + 22 + hs + (i === 0 ? 0 : hs * 0.4 + i * lh - lh * 0.15)}
          fontSize={i === 0 ? hs : size}
          fontWeight={i === 0 ? 900 : 600}
          fill={i === 0 ? color : C.text}
          textAnchor={align}
          style={{fontFamily: FONT}}
        >
          {l}
        </text>
      ))}
    </g>
  );
};

// 小人：一个圆头加身子
export const Person: React.FC<{x: number; y: number; s?: number; color?: string; op?: number}> = ({x, y, s = 1, color = C.text, op = 1}) =>
  op <= 0 ? null : (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={op} fill={color}>
      <circle cx={0} cy={-34} r={13} />
      <path d="M -20 0 Q -20 -20 0 -20 Q 20 -20 20 0 Z" />
    </g>
  );

// 一支箭（朝上）
export const Arrow: React.FC<{x: number; y: number; len?: number; rot?: number; color?: string; op?: number}> = ({
  x,
  y,
  len = 110,
  rot = 0,
  color = C.gold,
  op = 1,
}) =>
  op <= 0 ? null : (
    <g transform={`translate(${x},${y}) rotate(${rot})`} opacity={op}>
      <line x1={0} y1={len / 2} x2={0} y2={-len / 2 + 14} stroke="#d9c7a0" strokeWidth={5} />
      <path d={`M 0 ${-len / 2} l -10 18 h 20 z`} fill={color} />
      <path d={`M 0 ${len / 2 - 2} l -9 14 M 0 ${len / 2 - 2} l 9 14`} stroke={C.red} strokeWidth={4} />
    </g>
  );

// 大红叉
export const Cross: React.FC<{x: number; y: number; r?: number; op: number}> = ({x, y, r = 60, op}) =>
  op <= 0 ? null : (
    <g opacity={op} stroke="#ff3b3b" strokeWidth={r / 4} strokeLinecap="round" transform={`translate(${x},${y}) scale(${0.6 + 0.4 * op})`}>
      <line x1={-r} y1={-r} x2={r} y2={r} />
      <line x1={r} y1={-r} x2={-r} y2={r} />
    </g>
  );

// 盖章：一个斜着的方框字
export const Stamp: React.FC<{x: number; y: number; text: string; op: number; color?: string; size?: number}> = ({x, y, text, op, color = '#ff4d4d', size = 44}) =>
  op <= 0 ? null : (
    <g opacity={op} transform={`translate(${x},${y}) rotate(-10) scale(${1.4 - 0.4 * op})`}>
      <rect x={-text.length * size * 0.55 - 18} y={-size * 0.95} width={text.length * size * 1.1 + 36} height={size * 1.4} rx={8} fill="none" stroke={color} strokeWidth={5} />
      <text textAnchor="middle" fontSize={size} fontWeight={900} fill={color} style={{fontFamily: FONT}}>
        {text}
      </text>
    </g>
  );

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
