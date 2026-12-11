import {Easing, interpolate} from 'remotion';
import type {Cam} from './geo';

// t 在 [a, b] 之间从 0 平滑走到 1
export const ramp = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

// 先淡入、后淡出
export const vis = (t: number, from: number, to = Infinity, fade = 0.6) =>
  Math.min(ramp(t, from, from + fade), to === Infinity ? 1 : 1 - ramp(t, to - fade, to));

export type CamKey = {t: number; cam: Cam};

export const camAt = (keys: CamKey[], t: number): Cam => {
  if (t <= keys[0].t) return keys[0].cam;
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i].t) {
      const a = keys[i - 1];
      const b = keys[i];
      const p = ramp(t, a.t, b.t);
      // 缩放按对数插值，推拉镜头更自然
      const z = Math.exp(Math.log(a.cam.zoom) + (Math.log(b.cam.zoom) - Math.log(a.cam.zoom)) * p);
      return {lon: a.cam.lon + (b.cam.lon - a.cam.lon) * p, lat: a.cam.lat + (b.cam.lat - a.cam.lat) * p, zoom: z};
    }
  }
  return keys[keys.length - 1].cam;
};

export const count = (t: number, from: number, to: number, end: number) => end * ramp(t, from, to);
