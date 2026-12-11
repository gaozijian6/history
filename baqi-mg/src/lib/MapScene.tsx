import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoGraticule10, geoPath, geoCircle} from 'd3-geo';
import {countries, makeProj, partialRoute, LonLat} from './geo';
import {camAt, CamKey, ramp, vis} from './anim';
import {C, FONT, W, H, CORNER, SUB} from './theme';

export type FillLayer = {
  ids: string[];
  color: string;
  from?: number; // 第几秒开始上色
  fade?: number;
  until?: number; // 第几秒开始褪色
  opacity?: number;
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
  kind?: 'dot' | 'storm' | 'cross' | 'star' | 'none';
};

export type Route = {
  pts: LonLat[];
  from: number;
  to: number;
  color?: string;
  width?: number;
  dashed?: boolean;
  ship?: boolean;
  until?: number;
  glow?: boolean;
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
  // 自定义画在地图 SVG 里的东西（能拿到投影）
  svgExtra?: (o: {t: number; proj: any; path: any; k: Record<string, number>}) => React.ReactNode;
  // 自定义画在地图上层的 HTML（计数器、信息卡等）
  htmlExtra?: (t: number, k: Record<string, number>) => React.ReactNode;
  // 其他可以调时间的节点（秒，按设计时长写），对时编辑器里能逐个调
  knobs?: Record<string, number>;
  night?: (t: number, k: Record<string, number>) => LonLat | null; // 太阳直射点，用来画昼夜
  captionTop?: boolean; // 字幕放到标题下方，避免挡住地图下部的标注
  opening?: string[]; // 开场大标题（念标题时显示在正中），knobs.标题消失 控制消失时间，knobs.标题再现 控制第二次出现
  noMap?: boolean; // MG 动画：不画地图，只画 svgExtra / htmlExtra 里的图形
};

const STILL_T = 9999; // 静态图：所有动画都处于完成状态

// spec 里的所有时间都已经换算成实际秒数（见 resolve.ts）；k 是换算后的 knobs；audio 是对时用的配音
export const MapScene: React.FC<{spec: Spec; still?: boolean; k?: Record<string, number>; audio?: {src: string; offset: number} | null}> = ({
  spec,
  still,
  k = {},
  audio,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = still ? STILL_T : frame / fps;
  // 开场大标题：念标题时显示，念完淡出；如果设了"标题再现"，念到那句时再出来一次
  const openA =
    spec.opening && !still ? Math.max(vis(t, -1, k['标题消失'] ?? 3, 0.6), k['标题再现'] !== undefined ? vis(t, k['标题再现'], Infinity, 0.8) : 0) : 0;
  const cam = camAt(spec.cams, still ? spec.cams[spec.cams.length - 1].t : t);
  const proj = makeProj(cam);
  const path = geoPath(proj);

  // 每个国家的最终颜色：后面的图层盖住前面的
  const fillOf = new Map<string, {color: string; a: number}[]>();
  (spec.fills ?? []).forEach((f) => {
    const a =
      (f.opacity ?? 1) *
      Math.min(ramp(t, f.from ?? 0, (f.from ?? 0) + (f.fade ?? 1)), f.until === undefined ? 1 : 1 - ramp(t, f.until, f.until + (f.fade ?? 1)));
    if (a <= 0) return;
    f.ids.forEach((id) => {
      if (!fillOf.has(id)) fillOf.set(id, []);
      fillOf.get(id)!.push({color: f.color, a});
    });
  });

  const sun = spec.night ? spec.night(t, k) : null;
  const nightPath = sun ? path(geoCircle().center([sun[0] + 180, -sun[1]]).radius(90)()) : null;

  return (
    <AbsoluteFill style={{background: C.ocean, fontFamily: FONT}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="vignette" cx="50%" cy="50%" r="75%">
            <stop offset="60%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.55)" />
          </radialGradient>
          <radialGradient id="paper" cx="50%" cy="45%" r="80%">
            <stop offset="0%" stopColor={C.paper1} />
            <stop offset="100%" stopColor={C.paper2} />
          </radialGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {spec.noMap ? <rect width={W} height={H} fill="url(#paper)" /> : null}
        {spec.noMap ? null : (
          <>
        <path d={path({type: 'Sphere'} as any) ?? ''} fill={C.ocean} stroke={C.oceanEdge} strokeWidth={2} />
        <path d={path(geoGraticule10()) ?? ''} fill="none" stroke={C.graticule} strokeWidth={1} />
        {countries.map((f, i) => {
          const d = path(f);
          if (!d) return null;
          const layers = fillOf.get(String(f.id)) ?? [];
          return (
            <g key={i}>
              <path d={d} fill={C.land} stroke={C.border} strokeWidth={0.8} />
              {layers.map((l, j) => (
                <path key={j} d={d} fill={l.color} fillOpacity={l.a} stroke="none" />
              ))}
            </g>
          );
        })}
          </>
        )}
        {nightPath ? <path d={nightPath} fill={C.night} /> : null}
        {spec.svgExtra ? spec.svgExtra({t, proj, path, k}) : null}
        {(spec.routes ?? []).map((r, i) => {
          const p = still ? 1 : ramp(t, r.from, r.to);
          const op = r.until === undefined ? 1 : 1 - ramp(t, r.until, r.until + 0.8);
          if (p <= 0 || op <= 0) return null;
          const {line, head} = partialRoute(r.pts, p);
          const d = path({type: 'LineString', coordinates: line} as any) ?? '';
          const xy = head ? proj(head) : null;
          return (
            <g key={i} opacity={op}>
              {r.glow !== false ? (
                <path d={d} fill="none" stroke={r.color ?? C.route} strokeOpacity={0.25} strokeWidth={(r.width ?? 4) * 3} strokeLinecap="round" />
              ) : null}
              <path
                d={d}
                fill="none"
                stroke={r.color ?? C.route}
                strokeWidth={r.width ?? 4}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={r.dashed ? '10 10' : undefined}
              />
              {r.ship && xy && p < 1 ? <circle cx={xy[0]} cy={xy[1]} r={9} fill={r.color ?? C.route} stroke="#000" strokeWidth={2} /> : null}
            </g>
          );
        })}
        {(spec.markers ?? []).map((m, i) => {
          const a = still ? 1 : vis(t, m.from ?? 0, m.until ?? Infinity, 0.5);
          if (a <= 0) return null;
          const xy = proj(m.at);
          if (!xy || xy[0] < -200 || xy[0] > W + 200 || xy[1] < -200 || xy[1] > H + 200) return null;
          const color = m.color ?? C.route;
          const s = m.size ?? 9;
          const pop = still ? 1 : 0.6 + 0.4 * ramp(t, m.from ?? 0, (m.from ?? 0) + 0.35);
          const pulseR = m.pulse && !still ? s + 26 * ((t * 0.8) % 1) : 0;
          const align = m.align ?? 'start';
          const dx = m.dx ?? (align === 'end' ? -16 : align === 'middle' ? 0 : 16);
          const dy = m.dy ?? (align === 'middle' ? -22 : 8);
          return (
            <g key={i} opacity={a} transform={`translate(${xy[0]},${xy[1]}) scale(${pop})`}>
              {pulseR ? <circle r={pulseR} fill="none" stroke={color} strokeOpacity={1 - ((t * 0.8) % 1)} strokeWidth={2} /> : null}
              {m.kind === 'none' ? null : m.kind === 'storm' ? (
                <g fill="none" stroke="#8fd3ff" strokeWidth={4} strokeLinecap="round">
                  <path d="M -16 2 A 16 16 0 1 1 2 18" />
                  <path d="M -8 1 A 8 8 0 1 1 1 9" />
                </g>
              ) : m.kind === 'cross' ? (
                <text fontSize={26} fill={color} textAnchor="middle" dy={9} fontWeight={900}>
                  ✕
                </text>
              ) : m.kind === 'star' ? (
                <text fontSize={30} fill={color} textAnchor="middle" dy={10}>
                  ★
                </text>
              ) : (
                <circle r={s} fill={color} stroke="#0b141c" strokeWidth={3} filter="url(#glow)" />
              )}
              <text
                x={dx}
                y={dy}
                textAnchor={align}
                fill={C.text}
                fontSize={30}
                fontWeight={700}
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
                  y={dy + 32}
                  textAnchor={align}
                  fill={color}
                  fontSize={23}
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

      {/* 标题放在顶部正中，左上角、右上角留给水印；有开场大标题时，先显示大标题 */}
      <div style={{position: 'absolute', left: CORNER.w, right: CORNER.w, top: 36, color: C.text, textAlign: 'center', opacity: 1 - openA}}>
        <div style={{fontSize: 48, fontWeight: 800, letterSpacing: 2, textShadow: '0 3px 12px #000', lineHeight: 1.2}}>{spec.title}</div>
        {spec.subtitle ? <div style={{fontSize: 26, color: C.muted, marginTop: 8, textShadow: '0 2px 8px #000', lineHeight: 1.35}}>{spec.subtitle}</div> : null}
      </div>

      {/* 图例 */}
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

      {/* 底部字幕式说明 */}
      {(spec.captions ?? []).map((c, i) => {
        const a = still ? (i === (spec.captions ?? []).length - 1 ? 1 : 0) : vis(t, c.from, c.to ?? Infinity, 0.5);
        if (a <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              ...(spec.captionTop ? {top: 200} : {bottom: SUB.h + 40}),
              textAlign: 'center',
              opacity: a,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                background: C.panel,
                color: C.text,
                fontSize: 40,
                fontWeight: 700,
                padding: '14px 34px',
                borderRadius: 14,
                letterSpacing: 1,
              }}
            >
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
              <div key={i} style={{fontSize: i === 0 ? 92 : 120, fontWeight: 900, letterSpacing: 6, lineHeight: 1.3, textShadow: '0 6px 24px #000', color: i === 0 ? C.text : '#f2c14e'}}>
                {line}
              </div>
            ))}
          </div>
        </AbsoluteFill>
      ) : null}
      {audio ? <Audio src={audio.src} startFrom={Math.max(0, Math.round(audio.offset * fps))} /> : null}

      {spec.note === '' ? null : (
        <div style={{position: 'absolute', right: 40, bottom: SUB.h + 8, color: 'rgba(255,255,255,0.45)', fontSize: 20}}>
          {spec.note ?? '示意图 · 位置为近似'}
        </div>
      )}
    </AbsoluteFill>
  );
};
