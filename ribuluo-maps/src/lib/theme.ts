// 统一的配色和字体。改颜色只改这里。
export const W = 1920;
export const H = 1080;
export const FPS = 30;

export const C = {
  ocean: '#0d1b2a',
  oceanEdge: '#1b2d40',
  graticule: 'rgba(255,255,255,0.05)',
  land: '#33414d',
  border: '#1f2a33',
  britain: '#d7263d', // 英国本土、殖民地
  britainSoft: '#f08a8f', // 自治领
  mandate: '#ff9f6b', // 委任统治地
  india: '#b5172c', // 英属印度
  spain: '#e8b02a',
  portugal: '#3fae6b',
  dutch: '#f2801f',
  france: '#4a7fd8',
  route: '#ffd166',
  routeEnemy: '#e8b02a',
  text: '#f5f1e8',
  muted: '#a9b4bd',
  panel: 'rgba(8,16,24,0.78)',
  night: 'rgba(0,0,0,0.55)',
  sun: '#ffd54a',
};

export const FONT =
  '"Noto Sans SC","Source Han Sans SC","PingFang SC","Microsoft YaHei","Heiti SC",sans-serif';

// 左上角、右上角留给水印：这两个角里不放任何文字
export const CORNER = {w: 560, h: 240};

// 最下方一行留给字幕：这条高度里不放任何文字、图例和信息卡
export const SUB = {h: 170};
