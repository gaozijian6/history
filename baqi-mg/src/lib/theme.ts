// 统一的配色和字体。改颜色只改这里。
export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const C = {
  // 地图
  ocean: '#14202b',
  oceanEdge: '#22323f',
  graticule: 'rgba(255,255,255,0.04)',
  land: '#3a4248',
  border: '#242b30',
  ming: '#c0392b', // 明军
  jin: '#e0a526', // 后金、八旗
  route: '#ffd166',
  routeEnemy: '#e0573f',
  // MG 背景
  paper1: '#22272e',
  paper2: '#121519',
  // 八旗四色
  yellow: '#e6b422',
  white: '#ece6d8',
  red: '#c3272b',
  blue: '#2a5caa',
  green: '#3f8f4f', // 绿营
  gold: '#f2c14e',
  text: '#f5f1e8',
  muted: '#a9b4bd',
  panel: 'rgba(10,14,20,0.82)',
  night: 'rgba(0,0,0,0.55)',
  sun: '#ffd54a',
};

export const FONT =
  '"Noto Sans SC","Source Han Sans SC","PingFang SC","Microsoft YaHei","Heiti SC",sans-serif';

// 左上角、右上角留给水印：这两个角里不放任何文字
export const CORNER = {w: 560, h: 240};

// 最下方一行留给字幕：这条高度里不放任何文字、图例和信息卡
export const SUB = {h: 170};
