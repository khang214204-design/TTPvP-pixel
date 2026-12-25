// Biểu tượng 12×12 của nút chiêu, vẽ bằng nét, cung và chấm. Chữ cuối: 1 là màu chính, 0 là trắng.
import { MOVES, WEAPONS } from './moves.js';
const line = (x0, y0, x1, y1, c, w = 1) => ['L', x0, y0, x1, y1, c, w], ring = (x, y, r, c, a0 = 0, a1 = 6.3) => ['A', x, y, r, c, a0, a1], disc = (x, y, r, c) => ['D', x, y, r, c];
const I = {
  atk: [line(10.5, 1, 4, 7.5, 1, 2), line(10, 1.5, 5, 6.5, 0), line(2, 6, 6, 10, 1, 1.4), line(3.4, 8.6, 1, 11, 1, 1.4)],
  guard: [line(3, 3.6, 9, 3.6, 1, 5), ['T', .8, 5, 11.2, 5, 6, 12, 1], line(6, 2.4, 6, 9, 0, 1.4), line(3.4, 4.6, 8.6, 4.6, 0, 1)],
  dash: [line(0, 6, 10, 6, 0, 1.4), line(7, 2.5, 10.5, 6, 1, 1.6), line(7, 9.5, 10.5, 6, 1, 1.6), line(1, 3, 4, 3, 0), line(1, 9, 4, 9, 0)],
  swap: [ring(6, 6, 4.4, 1, .4, 2.6), ring(6, 6, 4.4, 0, 3.5, 5.7), ['T', 0, 5.6, 4, 5.6, 1.6, 9, 1], ['T', 8, 6.2, 12, 6.2, 10.4, 2.8, 0]],
  arc: [ring(3, 6, 6.4, 1, -1.2, 1.2), ring(2.4, 6, 6.2, 0, -.9, .9), ring(3.8, 6, 6.4, 1, -.9, .9)],
  spin: [ring(6, 6, 5, 1, .3, 5.4), ring(6, 6, 2.6, 0, 3, 8)],
  smash: [line(6, 0, 6, 6, 0, 2), ['T', 2.6, 5, 9.4, 5, 6, 9, 1], line(0, 10.6, 11.6, 10.6, 1, 1.6), line(1, 8, 2, 9, 0), line(11, 8, 10, 9, 0)],
  thrust: [line(1, 11, 9, 3, 1, 1.6), ['T', 6.4, 1.6, 11.6, .4, 10.4, 5.6, 0]], hook: [line(2, 11, 8, 2, 1, 1.6), ring(5, 4, 4, 0, -2.8, .2), ['T', 0, 3, 3.4, 3, 1.4, 6.6, 0]],
  blink: [disc(3.4, 6, 2.4, 1), line(3, 2, 9, 2, 1), line(3, 10, 9, 10, 1), ring(8.4, 6, 2.6, 0)], cross: [line(1, 1, 11, 11, 1, 2), line(11, 1, 1, 11, 0, 1.6)],
  fist: [disc(7, 6, 3.8, 1), line(0, 3, 3, 3, 0), line(0, 6, 2, 6, 0), line(0, 9, 3, 9, 0), line(6, 4, 9.6, 4, 0), line(6, 6.4, 10, 6.4, 0)], multi: [disc(3, 3, 2, 1), disc(8.6, 5, 2.2, 0), disc(4, 9, 2.4, 1)],
  gust: [ring(8, 3, 2, 0, -3, 1.6), line(1, 5, 8, 5, 0), line(0, 7.4, 9, 7.4, 1, 1.4), ring(8, 9, 1.8, 1, -1.6, 2.4)], cyclone: [line(1, 1.4, 11, 1.4, 1, 1.6), line(2.4, 4, 9.6, 4, 0, 1.4), line(3.6, 6.6, 9, 6.6, 1, 1.4), line(5, 9, 8, 9, 0), line(6, 11, 6.6, 11, 1)],
  sword: [line(6, 0, 6, 8, 0, 1.8), line(3, 7, 9, 7, 1, 1.4), line(1.4, 11, 10.6, 11, 1), line(6, 8, 6, 9.6, 1, 1.4)], shots: [line(1, 4, 7, 1, 1, 1.3), line(3, 8, 10, 4.6, 0, 1.3), line(4, 11.4, 11, 8, 1, 1.3)],
  buff: [['T', 1.6, 6, 10.4, 6, 6, .6, 1], line(6, 5, 6, 11, 1, 3), line(6, 3, 6, 9, 0)], orb: [disc(6, 6, 5, 1), disc(4.8, 4.8, 2.2, 0)], bolt: [line(8, 0, 3.6, 6, 1, 1.8), line(3.6, 6, 8, 6, 0, 1.6), line(8, 6, 3.6, 11.6, 1, 1.8)],
  shield: [ring(6, 6, 5, 1), ring(6, 6, 3.6, 0, 3.4, 4.8)], body: [disc(6, 2.6, 2.2, 0), line(2, 6.6, 10, 6.6, 1, 2.6), line(6, 6, 6, 11, 1, 3.4)], stomp: [line(5, 0, 5, 6, 0, 2.6), line(5, 6.6, 8.4, 6.6, 0, 1.8), ring(6, 8, 5, 1, .2, 2.9), line(0, 11, 11.6, 11, 1)],
  claw: [line(2, 1, 4, 11, 1, 1.4), line(5.6, 0, 7, 11, 0, 1.4), line(9, 1, 10, 10, 1, 1.4)], trap: [ring(6, 6, 5, 1), line(1.6, 3.6, 10.4, 3.6, 0), line(1.6, 8.4, 10.4, 8.4, 0), line(6, 1, 6, 11, 1)], bagua: [ring(6, 6, 5, 1), disc(6, 3.8, 2.2, 0), disc(6, 8.2, 2.2, 1), disc(6, 3.8, .6, 1)],
  star: [0, 1, 2, 3, 4].map(i => line(6 + Math.cos(i * 1.2566 - 1.571) * 5.6, 6 + Math.sin(i * 1.2566 - 1.571) * 5.6, 6 + Math.cos((i + 2) * 1.2566 - 1.571) * 5.6, 6 + Math.sin((i + 2) * 1.2566 - 1.571) * 5.6, i & 1)),
  wave: [disc(1.4, 6, 1.6, 0), ring(1, 6, 4.4, 1, -1, 1), ring(1, 6, 7, 0, -.9, .9), ring(1, 6, 9.6, 1, -.8, .8)], notes: [disc(3, 9, 1.9, 1), line(4.4, 9, 4.4, 2, 0), line(4.4, 2, 10, 1, 0, 1.4), line(10, 1, 10, 8, 0), disc(8.6, 8, 1.9, 1)],
  heal: [line(6, 1.6, 6, 10.4, 1, 3.4), line(1.6, 6, 10.4, 6, 1, 3.4), line(6, 3, 6, 9, 0), line(3, 6, 9, 6, 0)], rage: [disc(6, 7.4, 4, 1), ['T', 2.4, 6, 7, 6, 3.6, 0, 1], ['T', 5.6, 6, 9.8, 6, 9, 1.6, 1], disc(6, 8.6, 2, 0)],
  dot: [disc(7.6, 5, 3.4, 1), disc(7, 4.4, 1.5, 0), line(0, 9, 4, 7, 1), line(1, 6, 3, 5, 0)], step: [disc(3, 10, 1.4, 1), disc(6, 7, 1.7, 1), disc(9.4, 3, 2.2, 0)], burst: [disc(6, 6, 2, 0), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => line(6 + Math.cos(i * .785) * 3.4, 6 + Math.sin(i * .785) * 3.4, 6 + Math.cos(i * .785) * 5.8, 6 + Math.sin(i * .785) * 5.8, 1, 1.2))],
  doll: [disc(6, 3, 2.6, 1), line(6, 5, 6, 8, 1, 3.4), line(2, 6, 10, 6, 1), line(4.6, 8, 4, 11.4, 1, 1.4), line(7.4, 8, 8, 11.4, 1, 1.4), disc(5, 2.8, .5, 0), disc(7.2, 2.8, .5, 0), line(6, 0, 6, .4, 0)],
  ult: [...[0, 1, 2, 3].map(i => line(6 - Math.cos(i * .785 + .4) * 5.8, 6 - Math.sin(i * .785 + .4) * 5.8, 6 + Math.cos(i * .785 + .4) * 5.8, 6 + Math.sin(i * .785 + .4) * 5.8, 1)), disc(6, 6, 2.6, 0)],
  kiem: [line(10.6, 1, 4, 7.6, 0, 1.6), line(2, 6, 6, 10, 1, 1.4), line(3.4, 8.6, 1, 11, 1, 1.4)], dao: [line(9.6, 1.6, 4, 7.6, 0, 3), line(2, 6.4, 5.6, 10, 1, 1.4), line(3.4, 8.6, 1, 11, 1, 1.4)], thuong: [line(0, 11.6, 8, 3.6, 1, 1.2), ['T', 6, 1.6, 11.8, 0, 10.2, 5.8, 0], disc(7.4, 4.6, 1, 1)],
  song: [line(10.6, 1, 2, 10, 0, 1.4), line(1.4, 1, 10, 10, 0, 1.4), line(1, 8, 3.6, 10.8, 1, 1.4), line(11, 8, 8.4, 10.8, 1, 1.4)], quyen: [line(2, 2.6, 2, 6, 0, 1.8), line(4.7, 1.8, 4.7, 6, 1, 1.8), line(7.4, 1.8, 7.4, 6, 0, 1.8), line(10, 2.6, 10, 6, 1, 1.8), line(2.6, 7.6, 9.4, 7.6, 0, 2.6), line(3.4, 10.8, 8.6, 10.8, 1, 1.8)], quat: [...[-1, -.5, 0, .5, 1].map(a => line(6, 10.6, 6 + Math.sin(a) * 9.4, 10.6 - Math.cos(a) * 9.4, a === -.5 || a === .5 ? 0 : 1, 1.8)), disc(6, 10.6, 1.2, 0)],
};
export function drawIcon(cv, name, col) {
  const c = cv.getContext('2d'), im = c.createImageData(12, 12), n = parseInt(col.slice(1), 16), put = (x, y, k) => { const i = (y * 12 + x) * 4; im.data[i] = k ? n >> 16 : 255; im.data[i + 1] = k ? n >> 8 & 255 : 255; im.data[i + 2] = k ? n & 255 : 255; im.data[i + 3] = 255; };
  for (const o of I[name] || I.dot) for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
    const px = x + .5, py = y + .5; let on = false, k = o.at(-1);
    if (o[0] === 'L') { const [, x0, y0, x1, y1, kk, w] = o, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / l)); on = Math.hypot(px - x0 - dx * t, py - y0 - dy * t) <= Math.max(.62, w / 2 + .12); k = kk; }
    else if (o[0] === 'D') on = Math.hypot(px - o[1], py - o[2]) <= o[3];
    else if (o[0] === 'A') { const [, cx, cy, r, kk, a0, a1] = o; let a = Math.atan2(py - cy, px - cx); while (a < a0) a += Math.PI * 2; on = a <= a1 && Math.abs(Math.hypot(px - cx, py - cy) - r) < .72; k = kk; }
    else { const [, ax, ay, bx, by, qx, qy, kk] = o, s = (a, b, c, d) => (px - a) * (d - b) - (py - b) * (c - a), p = s(ax, ay, bx, by), q = s(bx, by, qx, qy), r = s(qx, qy, ax, ay); on = p >= 0 && q >= 0 && r >= 0 || p <= 0 && q <= 0 && r <= 0; k = kk; }
    if (on) put(x, y, k);
  }
  c.putImageData(im, 0, 0);
}
const WS = new Set(Object.values(WEAPONS).flatMap(w => w.skills));
export const skillColor = v => { const id = MOVES[v].base || v; return MOVES[id].type === 'ult' ? '#ffc65c' : WS.has(id) ? '#7cc8ff' : ['linhDan', 'dapVan', 'hoiXuan', 'chanKhi'].includes(id) ? '#9be88a' : '#ff9a7a'; };
export function icon(name, col, cls = '') { const cv = document.createElement('canvas'); cv.width = cv.height = 12; cv.className = 'pi ' + cls; drawIcon(cv, name, col); return cv; }
