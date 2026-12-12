import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoGraticule10, geoPath} from 'd3-geo';
import {findFeature, makeProj, partialRoute, useGeo, worldLand, LonLat} from './geo';
import {camAt, CamKey, ramp, vis} from './anim';
import {C, FONT, W, H, CORNER, SUB} from './theme';

// 给一组省、市、县上色。ids 写名字（河北、汉中市、三河市），国外写 w:编号
export type FillLayer = {
  ids: string[];
  color: string;
  from?: number; // 第几秒开始上色
  fade?: number;
  until?: number; // 第几秒开始褪色
  opacity?: number;
  stroke?: string; // 描边颜色（不写就不描边）
  strokeWidth?: number;
  dash?: boolean;
  blink?: boolean; // 一闪一闪，提醒观众看这里
};

export type Marker = {
  at: LonLat;
  label: string;
  sub?: string; // 第二行小字，比如年份
  from?: number;
  until?: number;
  color?: string;
  dx?: number;
  dy?: number;
  align?: 'start' | 'middle' | 'end';
  size?: number;
  pulse?: boolean;
  fontSize?: number;
  kind?: 'dot' | 'cross' | 'star' | 'gate' | 'plane' | 'none';
};

// 线：河流、山脉、行军路线、省界示意。from→to 是画线的过程，to 很小就等于直接出现
export type Route = {
  pts: LonLat[];
  from: number;
  to: number;
  color?: string;
  width?: number;
  dashed?: boolean;
  arrow?: boolean;
  until?: number;
  glow?: boolean;
  opacity?: number;
};

export type Caption = {text: string; from: number; to?: number};

export type Spec = {
  title: string;
  subtitle?: string;
  cams: CamKey[];
  fills?: FillLayer[];
  markers?: Marker[];
  routes?: Route[];
  captions?: Caption[];
  legend?: {color: string; label: string}[];
  note?: string;
  // 显示某几个省内部的市界、县界（写省名）
  subBorders?: string[];
  svgExtra?: (o: {t: number; proj: any; path: any; k: Record<string, number>}) => React.ReactNode;
  htmlExtra?: (t: number, k: Record<string, number>) => React.ReactNode;
  knobs?: Record<string, number>;
  captionTop?: boolean;
  opening?: string[]; // 开场大标题（念标题时显示在正中），knobs.标题消失 控制消失时间
};

const STILL_T = 9999; // 静态图：所有动画都处于完成状态

export const MapScene: React.FC<{spec: Spec; still?: boolean; k?: Record<string, number>; audio?: {src: string; offset: number} | null}> = ({
  spec,
  still,
  k = {},
  audio,
}) => {
  const geo = useGeo();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!geo) return <AbsoluteFill style={{background: C.ocean}} />;
  if (geo.error) {
    return (
      <AbsoluteFill style={{background: C.ocean, color: C.text, fontFamily: FONT, alignItems: 'center', justifyContent: 'center', fontSize: 40, textAlign: 'center', lineHeight: 1.6}}>
        <div>
          {geo.error}
          <br />
          请先在 shengjie-maps 文件夹里运行：npm run geo
        </div>
      </AbsoluteFill>
    );
  }
  const t = still ? STILL_T : frame / fps;
  const openA = spec.opening && !still ? vis(t, -1, k['标题消失'] ?? 3, 0.6) : 0;
  const cam = camAt(spec.cams, still ? spec.cams[spec.cams.length - 1].t : t);
  const proj = makeProj(cam);
  const path = geoPath(proj);

  // 上色：后面的图层盖住前面的
  const layers = (spec.fills ?? [])
    .map((f) => {
      let a =
        (f.opacity ?? 1) *
        (still
          ? f.until === undefined
            ? 1
            : 0
          : Math.min(ramp(t, f.from ?? 0, (f.from ?? 0) + (f.fade ?? 1)), f.until === undefined ? 1 : 1 - ramp(t, f.until, f.until + (f.fade ?? 1))));
      if (f.blink && !still && a > 0) a *= 0.65 + 0.35 * Math.cos(t * 5);
      return {f, a};
    })
    .filter((l) => l.a > 0);

  const subFeatures = (spec.subBorders ?? []).flatMap((n) => {
    const p = findFeature(geo, n);
    if (!p) return [];
    const code = p.properties.adcode;
    return [...geo.byName.values()].filter((f) => f.properties?.parent?.adcode === code);
  });

  return (
    <AbsoluteFill style={{background: C.ocean, fontFamily: FONT}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="vignette" cx="50%" cy="50%" r="75%">
            <stop offset="60%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.5)" />
          </radialGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d={path(geoGraticule10()) ?? ''} fill="none" stroke={C.graticule} strokeWidth={1} />
        {worldLand.map((f, i) => {
          const d = path(f);
          return d ? <path key={i} d={d} fill={C.world} stroke={C.worldBorder} strokeWidth={0.8} /> : null;
        })}
        {geo.provinces.map((f, i) => {
          const d = path(f);
          return d ? <path key={i} d={d} fill={C.land} stroke="none" /> : null;
        })}
        {layers.map(({f, a}, i) =>
          f.ids.map((id, j) => {
            const feat = findFeature(geo, id);
            const d = feat ? path(feat) : null;
            if (!d) return null;
            return (
              <path
                key={`${i}-${j}`}
                d={d}
                fill={f.color}
                fillOpacity={a}
                stroke={f.stroke ?? f.color}
                strokeOpacity={f.stroke ? Math.min(1, a * 1.4) : a}
                strokeWidth={f.stroke ? f.strokeWidth ?? 3 : 0.6}
                strokeDasharray={f.dash ? '10 8' : undefined}
                strokeLinejoin="round"
              />
            );
          })
        )}
        {subFeatures.map((f, i) => {
          const d = path(f);
          return d ? <path key={i} d={d} fill="none" stroke={C.cityBorder} strokeWidth={1} /> : null;
        })}
        {geo.provinces.map((f, i) => {
          const d = path(f);
          return d ? <path key={i} d={d} fill="none" stroke={C.border} strokeWidth={1.2} strokeLinejoin="round" /> : null;
        })}
        {spec.svgExtra ? spec.svgExtra({t, proj, path, k}) : null}
        {(spec.routes ?? []).map((r, i) => {
          const p = still ? 1 : ramp(t, r.from, Math.max(r.to, r.from + 0.05));
          const op = (r.opacity ?? 1) * (r.until === undefined ? 1 : still ? 0 : 1 - ramp(t, r.until, r.until + 0.8));
          if (p <= 0 || op <= 0) return null;
          const {line, head} = partialRoute(r.pts, p);
          const d = path({type: 'LineString', coordinates: line} as any) ?? '';
          let arrow: React.ReactNode = null;
          if (r.arrow && head && line.length >= 2) {
            const a = proj(line[Math.max(0, line.length - 2)]);
            const b = proj(head);
            if (a && b) {
              const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
              const s = (r.width ?? 5) * 3.2;
              arrow = <path d={`M ${s} 0 L ${-s} ${s * 0.75} L ${-s * 0.55} 0 L ${-s} ${-s * 0.75} Z`} fill={r.color ?? C.route} transform={`translate(${b[0]},${b[1]}) rotate(${ang})`} />;
            }
          }
          return (
            <g key={i} opacity={op}>
              {r.glow ? <path d={d} fill="none" stroke={r.color ?? C.route} strokeOpacity={0.25} strokeWidth={(r.width ?? 5) * 3} strokeLinecap="round" /> : null}
              <path
                d={d}
                fill="none"
                stroke={r.color ?? C.route}
                strokeWidth={r.width ?? 5}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={r.dashed ? '14 12' : undefined}
              />
              {arrow}
            </g>
          );
        })}
        {(spec.markers ?? []).map((m, i) => {
          const a = still ? (m.until === undefined ? 1 : 0) : vis(t, m.from ?? 0, m.until ?? Infinity, 0.5);
          if (a <= 0) return null;
          const xy = proj(m.at);
          if (!xy || xy[0] < -300 || xy[0] > W + 300 || xy[1] < -300 || xy[1] > H + 300) return null;
          const color = m.color ?? C.route;
          const s = m.size ?? 9;
          const pop = still ? 1 : 0.6 + 0.4 * ramp(t, m.from ?? 0, (m.from ?? 0) + 0.35);
          const pulseR = m.pulse && !still ? s + 26 * ((t * 0.8) % 1) : 0;
          const align = m.align ?? (m.kind === 'none' ? 'middle' : 'start');
          const fs = m.fontSize ?? 30;
          const dx = m.dx ?? (align === 'end' ? -16 : align === 'middle' ? 0 : 16);
          const dy = m.dy ?? (m.kind === 'none' ? fs * 0.35 : align === 'middle' ? -22 : 8);
          return (
            <g key={i} opacity={a} transform={`translate(${xy[0]},${xy[1]}) scale(${pop})`}>
              {pulseR ? <circle r={pulseR} fill="none" stroke={color} strokeOpacity={1 - ((t * 0.8) % 1)} strokeWidth={2} /> : null}
              {m.kind === 'none' ? null : m.kind === 'cross' ? (
                <text fontSize={30} fill={color} textAnchor="middle" dy={10} fontWeight={900}>
                  ✕
                </text>
              ) : m.kind === 'star' ? (
                <text fontSize={32} fill={color} textAnchor="middle" dy={11}>
                  ★
                </text>
              ) : m.kind === 'plane' ? (
                <text fontSize={40} fill={color} textAnchor="middle" dy={14}>
                  ✈
                </text>
              ) : m.kind === 'gate' ? (
                <g fill={color} stroke="#0b141c" strokeWidth={2}>
                  <rect x={-16} y={-14} width={10} height={24} />
                  <rect x={6} y={-14} width={10} height={24} />
                  <rect x={-20} y={-20} width={40} height={8} />
                </g>
              ) : (
                <circle r={s} fill={color} stroke="#0b141c" strokeWidth={3} filter="url(#glow)" />
              )}
              <text
                x={dx}
                y={dy}
                textAnchor={align}
                fill={m.kind === 'none' ? color : C.text}
                fontSize={fs}
                fontWeight={m.kind === 'none' ? 800 : 700}
                stroke="#0b141c"
                strokeWidth={7}
                paintOrder="stroke"
                style={{fontFamily: FONT}}
              >
                {m.label}
              </text>
              {m.sub ? (
                <text
                  x={dx}
                  y={dy + fs * 1.05}
                  textAnchor={align}
                  fill={m.kind === 'none' ? C.text : color}
                  fontSize={Math.round(fs * 0.76)}
                  fontWeight={600}
                  stroke="#0b141c"
                  strokeWidth={6}
                  paintOrder="stroke"
                  style={{fontFamily: FONT}}
                >
                  {m.sub}
                </text>
              ) : null}
            </g>
          );
        })}
        <rect width={W} height={H} fill="url(#vignette)" pointerEvents="none" />
      </svg>

      {/* 标题放在顶部正中，左上角、右上角留给水印 */}
      <div style={{position: 'absolute', left: CORNER.w, right: CORNER.w, top: 36, color: C.text, textAlign: 'center', opacity: 1 - openA}}>
        <div style={{fontSize: 48, fontWeight: 800, letterSpacing: 2, textShadow: '0 3px 12px #000', lineHeight: 1.2}}>{spec.title}</div>
        {spec.subtitle ? <div style={{fontSize: 26, color: C.muted, marginTop: 8, textShadow: '0 2px 8px #000', lineHeight: 1.35}}>{spec.subtitle}</div> : null}
      </div>

      {spec.legend ? (
        <div
          style={{
            position: 'absolute',
            left: 64,
            bottom: SUB.h + 20,
            background: C.panel,
            padding: '16px 22px',
            borderRadius: 12,
            color: C.text,
            fontSize: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {spec.legend.map((l) => (
            <div key={l.label} style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <span style={{width: 26, height: 18, background: l.color, borderRadius: 3, display: 'inline-block'}} />
              {l.label}
            </div>
          ))}
        </div>
      ) : null}

      {(spec.captions ?? []).map((c, i) => {
        const a = still ? (i === (spec.captions ?? []).length - 1 ? 1 : 0) : vis(t, c.from, c.to ?? Infinity, 0.5);
        if (a <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, ...(spec.captionTop ? {top: 200} : {bottom: SUB.h + 40}), textAlign: 'center', opacity: a}}>
            <span style={{display: 'inline-block', background: C.panel, color: C.text, fontSize: 40, fontWeight: 700, padding: '14px 34px', borderRadius: 14, letterSpacing: 1}}>
              {c.text}
            </span>
          </div>
        );
      })}

      {spec.htmlExtra ? spec.htmlExtra(t, k) : null}

      {openA > 0 ? (
        <AbsoluteFill style={{background: `rgba(6,12,24,${0.82 * openA})`, alignItems: 'center', justifyContent: 'center', opacity: openA}}>
          <div style={{textAlign: 'center', color: C.text, fontFamily: FONT, transform: `scale(${0.96 + 0.04 * openA})`}}>
            {spec.opening!.map((line, i) => (
              <div key={i} style={{fontSize: i === 0 ? 92 : 120, fontWeight: 900, letterSpacing: 6, lineHeight: 1.3, textShadow: '0 6px 24px #000', color: i === 0 ? C.text : C.gold}}>
                {line}
              </div>
            ))}
          </div>
        </AbsoluteFill>
      ) : null}
      {audio ? <Audio src={audio.src} startFrom={Math.max(0, Math.round(audio.offset * fps))} /> : null}

      {spec.note === '' ? null : (
        <div style={{position: 'absolute', right: 40, bottom: SUB.h + 8, color: 'rgba(255,255,255,0.45)', fontSize: 20}}>{spec.note ?? '示意图 · 历史边界为近似'}</div>
      )}
    </AbsoluteFill>
  );
};
