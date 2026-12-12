// 统一的配色和字体。改颜色只改这里。
export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const C = {
  // 地图底色
  ocean: '#14202b',
  oceanEdge: '#22323f',
  graticule: 'rgba(255,255,255,0.035)',
  world: '#262d33', // 国外的陆地
  worldBorder: '#1b2126',
  land: '#3d464d', // 中国各省底色
  border: '#5b666e', // 省界
  cityBorder: 'rgba(255,255,255,0.18)', // 市界、县界
  route: '#ffd166',
  red: '#e0573f',
  gold: '#f2c14e',
  text: '#f5f1e8',
  muted: '#a9b4bd',
  panel: 'rgba(10,14,20,0.82)',
  // 山和河
  ridge: '#c9a46a', // 山脉
  river: '#5fb4e8', // 河流
  oldRiver: '#e8964a', // 古河道
  canal: '#7fe0d0',
  // 分区用的一组颜色（省、行省、道）
  P: ['#c0533f', '#d08a3a', '#c9b03c', '#7aa63f', '#3f9a7a', '#3f86a8', '#5b6fc0', '#8e5bb8', '#b8548f', '#9a7a52', '#6d8f8f', '#a8a04a', '#4f7fd0', '#cf6b6b', '#5aa86a'],
};

export const FONT =
  '"Noto Sans SC","Source Han Sans SC","PingFang SC","Microsoft YaHei","Heiti SC",sans-serif';

// 左上角、右上角留给水印：这两个角里不放任何文字
export const CORNER = {w: 560, h: 240};

// 最下方一行留给字幕：这条高度里不放任何文字、图例和信息卡
export const SUB = {h: 170};
