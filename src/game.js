// Vòng lặp chính: nối luật trận đấu, hình, tiếng, nút bấm và giao diện.
import { MOD, MOVES, RULES, SLOTS, WEAPONS, moveKind } from './moves.js';
import { World, equip, makeFighter } from './sim.js';
import { AI } from './ai.js';
import { Actor, Raster, drawActor, portrait } from './rig.js';
import { DOLL_LOOK, NPC, buildLook } from './look.js';
import { ELEMENTS, RACES, atRealm, defaultChar, fighterDef, pathOf, randomChar, randomLook } from './chars.js';
import { BRANCH, REALMS, TIERS, XP_MAX, baseOf, canBreak, gainTv, study, tierOf } from './cultivate.js';
import { Stage, MAPS } from './stage.js';
import { bayer, canvas } from './px.js';
import { Fx, PAL, color, palette } from './fx.js';
import { Input } from './input.js';
import { at, fit, view } from './view.js';
import { MAX_CHARS, roster, store } from './store.js';
import { face, openCreator, rosterBody } from './create.js';
import { birthView, describe, fateView, h, lifeView, menhCard, meter, realmName, realmView, skillView, tamView, weaponView } from './sheet.js';
import { drawIcon, skillColor } from './icons.js';
import * as audio from './audio.js';
import { CHAPTERS, duel, roam, train } from './story.js';
import { kiep } from './kiep.js';
import { PLACES, REGIONS, WORLD, drawWorld, regionOf, roadsOf } from './world.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], B = document.body.classList;
const cv = $('#cv'), ctx = cv.getContext('2d', { alpha: false });
const opt = { sound: store.get('sound', true), low: store.get('low', false), calm: store.get('calm', matchMedia('(prefers-reduced-motion: reduce)').matches), level: store.get('level', 'normal'), land: store.get('land', true) }; view.land = opt.land;
if (matchMedia('(pointer: coarse)').matches) B.add('touch');

const stage = new Stage(), fx = new Fx();
const VIEW = { top: { K: .62, Z: Math.sqrt(1 - .62 ** 2) }, low: { K: .38, Z: Math.sqrt(1 - .38 ** 2) } };
const input = new Input($('#stage'), $('#stickbase'), $('#knob'), $$('#pad button'), () => { if (!B.contains('touch')) { B.add('touch'); resize(); } });
const G = { w: null, actors: [], extras: [], ai: null, ai0: null, dir: null, mode: 'menu', fx, input, slowmo: 1, focus: null, shake: 0, skip: false, mood: 'day', rage: false, spots: [], mob: [], stage, roster, opt, view: opt.low ? VIEW.low : VIEW.top, paused: false, sfx: (n, a) => G.mode !== 'menu' && audio.play(n, a), setMood: audio.setMood };
// Đổi map: dựng cảnh, màu vết chém, thời tiết và cỡ sân
G.load = id => { stage.load(id); fx.clear(); fx.setMap(stage.map); ghosts.length = 0; motes = AMB[stage.map.amb]?.(stage.map); if (G.w) G.w.arena = stage.R; };
const AMB = { ember: () => ['ember', 'boss', 20], petal: () => ['petal', palette('#ffffff #ffe0ea #ff9ab8 #c85a80'), 5], leaf: m => ['leaf', palette(m.id === 'coc' ? '#ffffff #f0e0a0 #c8a050 #80603c' : '#fff0c0 #ffc060 #e0702c #90302c'), 7], fly: () => ['fly', palette('#ffffff #f0ffa0 #b0e850 #508830'), 12], wisp: m => ['wisp', palette(`#ffffff ${m.wisp || '#ffffff'} ${m.wisp || '#ffffff'} #6080a0`), 14], snow: () => ['snow', palette('#ffffff #ffffff #e0eef8 #a0b8d8'), 2] };
let motes = null;
window.__G = G;   // để kiểm thử tự động

// ---------- Khung hình ----------
let W = 480, H = 270, port = false; const cam = { x: 0, y: 0, z: 1, punch: 0 };
function resize() {
  if (document.activeElement?.tagName === 'INPUT' && B.contains('touch')) return;   // bàn phím ảo hiện lên thì giữ nguyên khung
  fit(); const dpr = devicePixelRatio || 1, { w, h } = view; port = view.port;
  let s = port ? w * dpr / 290 : h * dpr / 270; if (s > 2.5) s = Math.round(s);   // màn hình nét thì phóng theo số nguyên cho điểm ảnh vuông đều
  W = Math.ceil(w * dpr / s); H = Math.ceil(h * dpr / s);
  cv.width = W; cv.height = H; cv.style.width = W * s / dpr + 'px'; cv.style.height = H * s / dpr + 'px'; cv.style.transformOrigin = `50% ${port ? 42 : 50}%`; fx.size(W, H); ctx.imageSmoothingEnabled = false;
}
addEventListener('resize', resize); resize();
G.cut = () => { const t = camTarget(); cam.x = t.x; cam.y = t.y; cam.z = t.z; };
function camTarget() {
  let x, y, z = 1; const f = G.w.f, off = port ? H * .08 / G.view.K : 0;
  if (G.focus) ({ x, y, z = 1 } = G.focus);
  else if (G.w.peace) { x = f[0].x; y = f[0].y - 12; }
  else {
    const [a, b] = f, mx = W / 2 - 46, my = (H * (port ? .27 : .5) - 46) / G.view.K; x = (a.x + b.x) / 2; y = (a.y + b.y) / 2;
    x = Math.max(a.x - mx, Math.min(a.x + mx, x)); y = Math.max(a.y - my, Math.min(a.y + my, y)); y -= 12;
    if (G.w.cine) z = 1.45;
    if (G.mode === 'menu') { x -= port ? 0 : W * .17; y += port ? H * .12 : 0; z = 1; }
  }
  // Tạo nhân vật: chừa chỗ cho bảng chọn ở nửa phải, hoặc nửa dưới khi cầm dọc
  if (G.mode === 'create') { x += port ? 0 : W * .24 / z; y += port ? H * .2 / z / G.view.K : 0; return { x, y, z }; }
  return { x, y: y + off, z };
}

// ---------- Ánh sáng ----------
const glowCache = {};
function glow(col) { return glowCache[col] ??= (() => { const n = 96, c = canvas(n, n), g = c.getContext('2d'), v = parseInt(col.slice(1), 16), im = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - 47.5, y - 47.5) / 48, k = Math.max(0, 1 - d), q = Math.floor(k * k * 7 + bayer(x, y)) / 7, i = (y * n + x) * 4; im.data[i] = (v >> 16) * q; im.data[i + 1] = (v >> 8 & 255) * q; im.data[i + 2] = (v & 255) * q; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return c; })(); }
const ghosts = [];
// Màu nhân thêm lên màu ban ngày của map
const MOOD = { day: [255, 255, 255], boss: [190, 152, 188], rage: [208, 122, 138], ult: [74, 62, 112] }, tint = [255, 240, 236];

function ghost(ac, col) { if (!ac.ra || ghosts.length > 9) return; const c = canvas(ac.ra.w, ac.ra.h), g = c.getContext('2d'); g.drawImage(ac.ra.cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); ghosts.push({ c, x: ac.f.x, y: ac.f.y, ox: ac.ra.ox, oy: ac.ra.oy, t: 0 }); }

let frame = 0;
function render() {
  const { K } = G.view, sh = opt.calm ? G.shake * .25 : G.shake, sx = Math.round((Math.random() - .5) * sh), sy = Math.round((Math.random() - .5) * sh), c = { x: cam.x + sx, y: cam.y + sy / K };
  const ox = Math.round(W / 2 - c.x), oy = Math.round(H / 2 - c.y * K), v = { ox, oy, ...G.view };
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  stage.back(ctx, c, W, H, frame, G.view);
  fx.drawGround(v, G.w, 0, palOf); fx.g.flush(ctx);
  const all = [...G.actors, ...G.extras, ...G.mob, ...dolls.values()].filter(a => !a.f.gone && Math.abs(a.f.x - c.x) < W / 2 + 60 && Math.abs(a.f.y - c.y) * K < H / 2 + 110);
  // Người đứng yên trong truyện chỉ vẽ lại vài khung một lần cho nhẹ máy
  for (const ac of all) { const n = ac.look.armor ? 270 : 150; ac.ra ??= new Raster(n); ac.sh ??= new Raster(n); if (ac.o && ac.still && frame % 5) continue; ac.o = drawActor(ac.ra, ac.sh, ac, G.view); }
  ctx.globalAlpha = .38; for (const ac of all) ctx.drawImage(ac.sh.cv, ox + ac.o.X - ac.sh.ox, oy + ac.o.Y - ac.sh.oy);
  for (const g of ghosts) { ctx.globalAlpha = .45 * (1 - g.t / 14); ctx.drawImage(g.c, ox + Math.round(g.x) - g.ox, oy + Math.round(g.y * K) - g.oy); } ctx.globalAlpha = 1;
  const items = [...stage.props, ...all.map(ac => ({ ac, y: ac.f.y }))].sort((a, b) => a.y - b.y);
  for (const p of items) if (p.ac) ctx.drawImage(p.ac.ra.cv, ox + p.ac.o.X - p.ac.ra.ox, oy + p.ac.o.Y - p.ac.ra.oy); else stage.prop(ctx, p, ox + Math.round(p.x), oy + Math.round(p.y * K), frame, G.view, W, H);
  // Phủ màu theo không khí, rồi cộng ánh sáng
  const m = MOOD[G.w.cine ? 'ult' : G.mood]; for (let i = 0; i < 3; i++) tint[i] += (m[i] * stage.map.tint[i] / 255 - tint[i]) * .08;
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${tint.map(Math.round)})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  const lamp = (x, y, r, col, a) => { ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.drawImage(glow(col), Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2)); };
  const night = 1 - tint[1] / 255;
  for (const l of stage.lights(G.view)) lamp(ox + l.x, oy + l.y, l.r + Math.sin(frame * .21 + l.x) * 2, l.col, .35 + night * .8);
  for (const q of G.w.shots) lamp(ox + q.x, oy + q.y * K - 17 * v.Z, q.h.r * 2.4 + 8, hot(q.f), .55);
  for (const l of fx.lights) lamp(ox + l.x, oy + l.y * K - l.z * v.Z, l.r, l.col, .9 * (1 - l.t / l.life));
  if (G.rage) lamp(ox + G.w.f[1].x, oy + G.w.f[1].y * K - 34, 70, '#ff3020', .5 + Math.sin(frame * .15) * .12);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  fx.drawAir(v); fx.shots(v, G.w, 0, palOf);
  for (const f of G.w.f) if (!f.gone && (f.buff.shield > 0 || f.buff.armorT > 0)) fx.bubble(v, f.x, f.y, f.buff.armorT > 0 ? PAL.gold : palOf(f), Math.min(1, f.buff.shield / 130 || .6));
  if (G.w.peace && G.w.live) for (const q of G.spots) fx.mark(v, q.x, q.y, q.h || 50, q.done, q.go);
  if (G.mode !== 'menu') tells(v); fx.a.flush(ctx);
  const z = Math.max(1, cam.z + cam.punch); cv.style.transform = z > 1.004 ? `scale(${z.toFixed(4)})` : '';
}
function tells(v) {
  const f = G.w.f[1], top = f.def.heavy ? 98 : 54;
  if (f.st !== 'attack' || G.w.cine || G.w.peace) return; const m = MOVES[f.move]; if (moveKind(m) === 'normal') return;
  const H0 = m.zones ? [{ t: m.zones[0].t + m.zones[0].delay, kind: m.zones[0].kind }] : m.hits.length ? m.hits : (m.shots || m.waves || []).slice(0, 1).map(q => ({ t: q.t, kind: q.kind }));
  let from = 0; for (const h of H0) { if (f.t < h.t) { if (h.kind !== 'normal') fx.tell(v, f.x, f.y, top, h.kind, Math.max(0, (f.t - from) / (h.t - from))); return; } from = h.t; }
}

// ---------- Sự kiện trận đấu ra hình và tiếng ----------
const act = f => G.actors[f.side], dolls = new Map();
const palOf = f => PAL[f.el] || PAL[f.def.pal] || (f.side ? PAL.rival : PAL.hero);
const hot = f => act(f)?.look.glowHex || '#ffb060';
// Vệt chém theo từng loại đòn. R là tầm của đòn, s là cỡ người.
const SWING = {
  arcL: (f, a, R, P) => fx.arc(f.x, f.y, 15, a, 1.35, R + 2, 13, -1, P, 10),
  arcR: (f, a, R, P) => fx.arc(f.x, f.y, 17, a, 1.35, R + 2, 13, 1, P, 10),
  thrust: (f, a, R, P) => fx.streak(f.x, f.y, 17, a, R + 14, 5, P, 10),
  smash(f, a, R, P, K) { fx.arc(f.x, f.y, 10, a, 1.1, R + 4, 19, -1, P, 13); fx.scarLine(f.x + Math.cos(a) * 40, f.y + Math.sin(a) * 40, a, 52, 2.4, K); fx.dust(f.x + Math.cos(a) * 34, f.y + Math.sin(a) * 34, 8, 1.4, a); shake(3); },
  moon(f, a, R, P, K) { fx.arc(f.x, f.y, 8, a, 1.5, R + 6, 26, -1, P, 17); fx.scarArc(f.x, f.y, a, 1.35, R - 2, 7, K); fx.dust(f.x + Math.cos(a) * 60, f.y + Math.sin(a) * 60, 14, 1.8, a); fx.light(f.x + Math.cos(a) * 40, f.y + Math.sin(a) * 40, 10, 90, hot(f), 14); shake(5); },
  whirl(f, a, R, P, K, e, last) { fx.arc(f.x, f.y, 14, a + e.n * 2, 3.14, R + 2 + e.n * 2, 15 + e.n * 3, -1, P, 15); if (last) { fx.scarArc(f.x, f.y, a, 3.1, R - 4, 4.5, K); fx.dust(f.x, f.y, 18, 2.6); shake(4); } fx.light(f.x, f.y, 14, 80, hot(f), 10); },
  pierce(f, a, R, P, K) { fx.streak(f.x, f.y, 17, a, 150, 8, P, 16); fx.arc(f.x + Math.cos(a) * 30, f.y + Math.sin(a) * 30, 17, a, .8, 30, 10, 1, P, 12); fx.scarLine(f.x + Math.cos(a) * 50, f.y + Math.sin(a) * 50, a, 90, 2, K); fx.dust(f.x, f.y, 14, 2, a + Math.PI); fx.light(f.x, f.y, 16, 90, hot(f), 14); shake(5); },
  cross(f, a, R, P) { fx.arc(f.x, f.y, 14, a - .3, 1.2, R + 4, 11, -1, P, 11); fx.arc(f.x, f.y, 20, a + .3, 1.2, R + 4, 11, 1, P, 11); },
  punch(f, a, R, P, K, e) { const d = R * .7, big = e.h.dmg > 40; fx.star(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 19, big ? 26 : 13, P, 8); fx.streak(f.x, f.y, 19, a, R, big ? 7 : 4, P, 7); if (big) { fx.ring(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 16, 6, 40, 5, P, 13); fx.dust(f.x, f.y, 10, 2, a + Math.PI); shake(4); } },
  claw(f, a, R, P) { for (const o of [-.35, 0, .35]) fx.streak(f.x - Math.sin(a) * o * 26, f.y + Math.cos(a) * o * 26, 16 + o * 10, a + o * .6, R + 8, 4, P, 13); fx.light(f.x, f.y, 14, 70, hot(f), 12); shake(3); },
  quake(f, a, R, P, K) { fx.ring(f.x, f.y, 3, 10, R + 6, 9, P, 18); fx.scarCrater(f.x, f.y, R * .8, K); fx.dust(f.x, f.y, 22, 2.8); fx.light(f.x, f.y, 8, R * 1.5, hot(f), 14); shake(8); G.sfx('slam'); },
  blood(f, a, R, P, K) { fx.arc(f.x, f.y, 10, a, 1.6, R + 8, 32, -1, PAL.blood, 20); fx.sparks(f.x + Math.cos(a) * 40, f.y + Math.sin(a) * 40, 16, a, 22, PAL.blood, 4, 1); fx.scarArc(f.x, f.y, a, 1.4, R - 4, 8, K); shake(6); },
  dashcut(f, a, R, P) { fx.streak(f.x, f.y, 16, a, 150, 8, PAL.gold, 14); fx.dust(f.x, f.y, 14, 2, a + Math.PI); shake(6); },
  bossArc(f, a, R, P, K, e) { fx.arc(f.x, f.y, 24, a, 1.6, R + 10, 30, e.n ? 1 : -1, P, 15); fx.scarArc(f.x, f.y, a, 1.3, R, 5, K); fx.dust(f.x + Math.cos(a) * 60, f.y + Math.sin(a) * 60, 10, 2, a); shake(6); },
  bossRush(f, a, R, P) { fx.streak(f.x, f.y, 26, a, 120, 9, P, 18); fx.dust(f.x, f.y, 14, 2.4, a + Math.PI); shake(5); },
};
// Bốn nhịp của thần thông, mỗi kiểu tu một cảnh
const CUT = {
  cut(f, g, n, P, K) { const a = f.a + [0, .9, -.8, 2.2][n], L = 130; fx.streak(g.x - Math.cos(a) * L / 2, g.y - Math.sin(a) * L / 2, 20, a, L, 6, PAL.gold, 24); fx.scarLine(g.x, g.y, a, 120, 2.4, K); },
  rain(f, g, n, P, K) { for (let i = 0; i < 3; i++) { const q = n * 1.3 + i * 2.1, r = 12 + i * 16, x = g.x + Math.cos(q) * r, y = g.y + Math.sin(q) * r; if (i === n % 3) { fx.bolt(x, y, P); G.sfx('bolt'); } else fx.column(x, y, P, 18, 8); fx.ring(x, y, 2, 4, 26, 5, P, 14); fx.scarCrater(x, y, 20, K); } },
  beat(f, g, n, P, K) { const q = f.a + Math.PI + (n % 2 ? .6 : -.6); fx.star(g.x + Math.cos(q) * 8, g.y + Math.sin(q) * 8, 14 + n * 6, 30, PAL.gold, 12); fx.ring(g.x, g.y, 16, 6, 60, 7, P, 14); fx.dust(g.x, g.y, 12, 2.6); if (n === 3) fx.scarCrater(g.x, g.y, 70, K); G.sfx('punch'); },
  star(f, g, n, P, K) { const p = i => [g.x + Math.cos(i * 1.2566 - 1.571) * 64, g.y + Math.sin(i * 1.2566 - 1.571) * 64]; for (const i of n < 3 ? [n * 2, n * 2 + 1] : [0, 1, 2, 3, 4]) { const [x, y] = p(i), [u, v] = p(i + 2), a = Math.atan2(v - y, u - x); fx.streak(x, y, 5, a, Math.hypot(u - x, v - y), 5, P, 40 - n * 8); fx.star(x, y, 6, 16, PAL.gold, 20); } if (n === 3) { fx.column(g.x, g.y, PAL.gold, 30, 22); fx.scarCrater(g.x, g.y, 60, K); } },
  wave(f, g, n, P) { fx.ring(f.x, f.y, 14, 10, 150 + n * 20, 10, P, 26); fx.ring(g.x, g.y, 20, 50, 8, 5, PAL.white, 14); fx.sparks(g.x, g.y, 20, 0, 12, P, 4, 3.2); G.sfx('flute'); },
  dolls(f, g, n, P) { for (const m of G.mob) if (m.n % 2 === n % 2) { Object.assign(m.f, { st: 'attack', move: 'quyen4', t: 8 }); fx.star(g.x + (Math.random() - .5) * 24, g.y + (Math.random() - .5) * 12, 12 + Math.random() * 18, 18, PAL.gold, 9); } G.sfx('punch'); },
  blood(f, g, n, P, K) { const a = f.a + n * 1.7; fx.arc(g.x, g.y, 18, a, 2, 58 + n * 8, 24, n % 2 ? 1 : -1, PAL.blood, 24); fx.streak(g.x - Math.cos(a) * 60, g.y - Math.sin(a) * 60, 20, a, 120, 7, PAL.blood, 20); fx.scarArc(g.x, g.y, a, 2, 56, 5, K); },
};
function onEvent(e) {
  const f = e.f, K = G.view.K, s = f?.def.heavy ? 1.8 : 1, p = f && palOf(f), me = f?.side === 0;
  const sfx = G.sfx;
  switch (e.type) {
    case 'start': {
      const m = MOVES[e.id], k = moveKind(m); if (!me && G.w.peace) break; if (me && G.w.live) practise(e.id, f);
      if (k === 'buff') { fx.ring(f.x, f.y, 14, 30, 8, 3, p, 14); sfx('cast'); }
      else if (k !== 'normal') { fx.star(f.x, f.y, 26 * s, 16 * s, k === 'red' ? PAL.red : PAL.blue, 10); if (!me) sfx(k === 'red' ? 'tellRed' : 'tellBlue'); else if (!m.hits.length) sfx(m.anim === 'flute' ? 'flute' : 'cast'); }
      if (m.type === 'ult') { sfx('ult'); fx.light(f.x, f.y, 20, 80, '#ffd080', 30); }
      break;
    }
    case 'swing': {
      const m = MOVES[e.id], R = e.h.shape.arc || e.h.shape.circle, first = e.n === 0 || m.vfx !== 'dashcut' && m.vfx !== 'pierce';
      if (first) SWING[m.vfx]?.(f, f.a, R, p, K, e, e.n === m.hits.length - 1);
      sfx(m.vfx === 'punch' ? 'punch' : 'swing', m.type !== 'light' || !m.next); break;
    }
    case 'swap': fx.ring(f.x, f.y, 16, 26, 6, 3, p, 10); sfx('swap'); if (me) ui.toast(WEAPONS[f.weapon].name, '#f3cfa8'); break;
    case 'self': { const q = e.s; if (q.heal || q.regen) { sfx('heal'); fx.ring(f.x, f.y, 4, 6, 34, 4, PAL.heal, 18); for (let i = 0; i < 10; i++) fx.ember(f.x + (Math.random() - .5) * 24, f.y + (Math.random() - .5) * 14, 4, PAL.heal, .9); } else if (q.shield) { sfx('shield'); fx.ring(f.x, f.y, 16, 50, 18, 4, p, 14); } else if (q.power || q.armorT) { sfx('buff'); fx.column(f.x, f.y, q.drain ? PAL.blood : p, 18, 10); fx.ring(f.x, f.y, 4, 8, 44, 5, q.drain ? PAL.blood : p, 16); shake(3); } else if (q.cost) fx.sparks(f.x, f.y, 18, 0, 10, PAL.blood, 2.4, 3.2); break; }
    case 'blink': fx.dust(e.x0, e.y0, 10, 1.4); fx.ring(e.x0, e.y0, 14, 30, 4, 4, p, 12); fx.ring(f.x, f.y, 14, 4, 28, 4, p, 12); sfx('blink'); break;
    case 'shot': { const x = f.x + Math.cos(f.a) * 20, y = f.y + Math.sin(f.a) * 20; fx.star(x, y, 18, 13, p, 7); fx.light(x, y, 18, 44, hot(f), 9); sfx('shot'); break; }
    case 'shothit': fx.star(e.x, e.y, 17, 15, p, 7); fx.sparks(e.x, e.y, 17, 0, 8, p, 2.6, 3.2); break;
    case 'wave': fx.light(f.x, f.y, 16, 100, hot(f), 20); sfx(f.def.heavy ? 'ring' : 'flute'); break;
    case 'zone': if (e.fx === 'seal' || e.fx === 'bagua') fx.light(e.x, e.y, 4, e.r * 1.8, hot(f), 24); break;
    case 'tick': fx.num(f.x, f.y, f.def.heavy ? 84 : 46, e.dmg, color(me ? '#ff9a80' : '#ffd8a0'), false); if (e.k === 'burn' || e.k === 'bleed') for (let i = 0; i < 4; i++) fx.ember(f.x + (Math.random() - .5) * 16, f.y, 8 + Math.random() * 20, e.k === 'bleed' ? PAL.blood : PAL.hoa, .8); else fx.sparks(f.x, f.y, 16, 0, 5, PAL.white, 2, 3.2); break;
    case 'element': { const g = e.e; for (let i = 0; i < 8; i++) fx.ember(g.x + (Math.random() - .5) * 20, g.y + (Math.random() - .5) * 10, 6 + Math.random() * 26, PAL[e.el], .7); break; }
    case 'shieldbreak': fx.ring(f.x, f.y, 18, 20, 46, 5, PAL.white, 14); fx.sparks(f.x, f.y, 20, 0, 18, PAL.white, 3.4, 3.2); sfx('crack'); break;
    case 'undying': fx.column(f.x, f.y, PAL.thuy, 30, 14); fx.ring(f.x, f.y, 10, 6, 70, 7, PAL.thuy, 24); sfx('gong'); flash(.4); ui.toast(me ? 'Quỷ thân chưa tan!' : 'Đối thủ chưa chịu tan', '#9ae0ff'); break;
    case 'doll': case 'dollend': fx.dust(e.x, e.y, 14, 1.8); fx.sparks(e.x, e.y, 14, 0, 8, PAL.tho, 2.6, 3.2); sfx('doll'); break;
    case 'hit': {
      const g = e.e, z = g.def.heavy ? 34 : 18, x = g.x - Math.cos(e.a) * g.def.r * .6, y = g.y - Math.sin(e.a) * g.def.r * .6;
      act(g).flash = 3; fx.star(x, y, z, e.big ? 30 : 20, e.kind === 'normal' ? PAL.gold : p, e.big ? 9 : 6); fx.sparks(x, y, z, e.a, e.big ? 20 : 10, p, e.big ? 4.4 : 3, .8); fx.light(x, y, z, e.big ? 70 : 44, hot(f), 9);
      fx.num(g.x, g.y, g.def.heavy ? 84 : 46, e.dmg, me ? color(e.big ? '#ffc650' : '#fff1d6') : color('#ff7a6a'), e.big);
      sfx(e.big ? 'heavy' : 'hit'); shake(e.big ? 7 : 2.5); if (e.big) cam.punch = .06; if (me && e.n > 1) ui.combo(e.n); if (e.armored && !g.def.heavy) fx.ring(g.x, g.y, 18, 10, 30, 3, PAL.gold, 10); break;
    }
    case 'parry': { const x = (f.x + e.e.x) / 2, y = (f.y + e.e.y) / 2; fx.star(x, y, 20, 46, PAL.gold, 13); fx.ring(x, y, 18, 6, 62, 6, PAL.gold, 18); fx.sparks(x, y, 20, f.a, 30, PAL.gold, 5, 1.6); fx.light(x, y, 20, 120, '#ffd070', 18); sfx('parry'); shake(6); cam.punch = .12; flash(.35); ui.toast(me ? 'Parry!' : 'Bị parry', me ? '#ffc65c' : '#ff9ab0'); if (me) navigator.vibrate?.(30); break; }
    case 'block': { const x = (e.e.x * 2 + f.x) / 3, y = (e.e.y * 2 + f.y) / 3; fx.sparks(x, y, 20, e.a + 3.1, 12, PAL.gold, 3, 1); fx.star(x, y, 20, 18, PAL.blue, 7); sfx('block'); shake(3); break; }
    case 'guardbreak': fx.ring(e.e.x, e.e.y, 18, 6, 40, 5, PAL.red, 14); sfx('crack'); ui.toast(me ? 'Phá thế đỡ!' : 'Bị phá thế đỡ', me ? '#ffc65c' : '#ff9ab0'); shake(5); break;
    case 'throw': fx.dust(e.e.x, e.e.y, 12, 2); break;
    case 'dash': fx.dust(f.x, f.y, 6, 1.2, Math.atan2(-f.dy, -f.dx)); sfx('dash'); break;
    case 'perfect': fx.ring(f.x, f.y, 16, 8, 50, 3, PAL.hero, 18); sfx('perfect'); if (me) ui.toast('Né chuẩn!', '#8ff5e4'); break;
    case 'break': fx.ring(f.x, f.y, 14, 6, 56, 7, PAL.hero, 16); fx.sparks(f.x, f.y, 16, 0, 18, PAL.hero, 4, 3.2); sfx('break'); ui.toast(me ? 'Thoát thân!' : 'Đối thủ thoát thân', '#b8f7ff'); break;
    case 'guard': if (me) sfx('guard'); break;
    case 'nosta': if (me) { sfx('no'); ui.toast('Hết thể lực', '#ffb0a0'); } break;
    case 'notready': if (me) { sfx('no'); ui.toast(MOVES[e.id].type === 'ult' ? 'Chưa đủ kiếm ý' : 'Chiêu đang hồi', '#ffb0a0'); } break;
    case 'broken': fx.ring(f.x, f.y, 30, 10, 110, 10, PAL.gold, 24); fx.sparks(f.x, f.y, 40, 0, 40, PAL.gold, 5, 3.2); sfx('crack'); sfx('ring'); shake(12); ui.toast('Boss vỡ thế, đánh đi!', '#ffc65c'); break;
    case 'burst': {
      const { x, y, r } = e, P = p;
      if (e.fx === 'sword') { fx.column(x, y, me ? PAL.gold : p, 20, r > 34 ? 9 : 7); fx.scarCrater(x, y, r, K); sfx('sword'); }
      else if (e.fx === 'bolt') { fx.bolt(x, y, PAL.red); fx.scarCrater(x, y, r * .8, K); sfx('bolt'); }
      else if (e.fx === 'slam' || e.fx === 'spike') { fx.scarCrater(x, y, r * 1.1, K); if (e.fx === 'spike') fx.column(x, y, p, 14, 12); sfx('slam'); }
      else if (e.fx === 'doll') { fx.star(x, y, 14, 18, PAL.gold, 8); fx.dust(x, y, 6, 1.4); sfx('punch'); shake(2); break; }
      else if (['cyclone', 'seal', 'bagua', 'lava'].includes(e.fx)) { fx.ring(x, y, 3, r * .4, r * 1.05, 6, P, 16); sfx(e.fx === 'lava' ? 'bolt' : 'cast'); break; }
      else { sfx('ring'); fx.scarArc(x, y, 0, 3.14, r * .94, 6, K); }
      fx.ring(x, y, 3, r * .3, r * 1.1, 9, P, 18); fx.dust(x, y, 16, r / 26); fx.light(x, y, 10, r * 2, hot(f), 16); shake(e.fx === 'bolt' ? 5 : 9); break;
    }
    case 'ultbegin': {
      const c = G.w.cine, g = e.e; flash(.7); ui.toast(MOVES[c?.id || 'doanVan'].name, '#ffc65c'); ui.cineBars(true); sfx('gong');
      if (c?.style === 'dolls') for (let i = 0; i < 7; i++) { const q = i * .9 + .4, r = 40 + g.def.r * .5, d = { x: g.x + Math.cos(q) * r, y: g.y + Math.sin(q) * r, z: 0, a: q + Math.PI, st: 'puppet', anim: 'idle', t: 0, buff: {}, def: g.def, moving: 0 }; const m = new Actor(d, DOLL_LOOK); m.n = i; G.mob.push(m); fx.dust(d.x, d.y, 8, 1.4); }
      break;
    }
    case 'ultcut': { const g = e.e; (CUT[e.style] || CUT.cut)(f, g, e.n, p, K); fx.sparks(g.x, g.y, 20, f.a + e.n, 16, e.style === 'blood' ? PAL.blood : PAL.gold, 4.5, .6); fx.light(g.x, g.y, 20, 90, '#ffd080', 12); act(g).flash = 4; sfx('cut'); shake(7); break; }
    case 'ultend': flash(.8); fx.ring(e.e.x, e.e.y, 14, 10, 140, 12, PAL.gold, 26); for (const m of G.mob) fx.dust(m.f.x, m.f.y, 6, 1.4); G.mob = []; if (G.w.live) ui.cineBars(false); break;
    case 'ko': sfx('ko'); shake(14); flash(.5); cam.punch = .2; break;
  }
}
const shake = n => { G.shake = Math.max(G.shake, n); }, flash = a => { if (!opt.calm) flashA = Math.max(flashA, a); }; let flashA = 0;

// ---------- Giao diện ----------
const hud = { face: $$('.side .face'), rl: $$('.side .rl'), hp: $$('.side .hp .now'), lag: $$('.side .hp .lag'), sh: $$('.side .hp .sh'), nm: $$('.side .nm'), sta: $$('.side .sta'), brk: $$('.side .brk'), fxs: $$('.side .fxs'), pos: $('.pos i') };
hud.sta.forEach(s => s.innerHTML = '<u></u>'.repeat(RULES.staMax)); const pips = hud.sta.map(s => [...s.children]), last = {};
const css = (el, k, v, id) => { if (last[id] !== v) { last[id] = v; el.style.setProperty(k, v); } };
const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
let talkText = '', talkN = 0, comboT = 0; const talkP = $('#talk p');
const ui = G.ui = {
  cineBars(on) { B.toggle('cine', on); },
  cine(on, canSkip) { B.toggle('cine', on); B.toggle('canskip', on && !!canSkip); },
  boss(on) { B.toggle('boss', on); }, peace(on) { B.toggle('peace', on); },
  toast(t, col = '#fff1d6') { if (G.mode === 'menu' || G.mode === 'create') return; const el = $('#toast'); el.textContent = t; el.style.color = col; restart(el, 'on'); },
  big(t) { const el = $('#big'); el.textContent = t; restart(el, 'on'); },
  hint(html, key) { $$('#pad .hot').forEach(b => b.classList.remove('hot')); const el = $('#hint'); el.classList.toggle('on', !!html); if (html) { el.innerHTML = html; padB[key]?.classList.add('hot'); } },
  goal(t) { const el = $('#goal'); el.textContent = t || ''; el.classList.toggle('on', !!t); },
  veil(t, sub = '') { const el = $('#veil'); el.classList.toggle('on', t !== null); if (t) { el.children[0].textContent = t; el.children[1].textContent = sub; } },
  combo(n) { const el = $('#combo'); el.firstElementChild.textContent = n; el.classList.add('on'); restart(el, 'pop'); comboT = 70; },
  pips(w, n) { $('#pips').innerHTML = w ? [0, 1].map(s => Array.from({ length: n }, (_, i) => `<i class="${(s ? i < w[1] : i >= n - w[0]) ? 'ab'[s] : ''}"></i>`).join('')).join('<s></s>') : ''; },
  // who: null để tắt, hoặc { name, look, side }. look có thì hiện chân dung.
  talk(who, text) {
    const el = $('#talk'); el.className = who ? 'on ' + (who.side || '') : ''; $('#choices').replaceChildren(); if (!who) return;
    const cv = $('#talk canvas'); cv.hidden = !who.look; if (who.look && last.face !== who.look) { last.face = who.look; portrait(who.look, cv); }
    $('#talk b').textContent = who.name || ''; talkP.textContent = ''; talkText = text; talkN = 0;
  },
  talkStep() { if (talkN < talkText.length) { talkN += .8; talkP.textContent = talkText.slice(0, Math.ceil(talkN)); if (Math.ceil(talkN) % 3 === 0) G.sfx('talk'); } return talkN >= talkText.length; },
  talkFull() { talkN = talkText.length; talkP.textContent = talkText; },
  choices(list) { this.chosen = null; $('#talk').classList.add('ask'); $('#choices').replaceChildren(...list.map((t, i) => h('button', { onclick: () => { G.sfx('ui'); ui.chosen = i; } }, h('kbd', {}, i + 1), t))); },
};
const padB = Object.fromEntries($$('#pad button').map(b => [b.dataset.k, b]));
G.label = (k, after = '', before = 'Bấm') => `${before} <em>${padB[k].querySelector('span').textContent}${B.contains('touch') ? '' : ` (${padB[k].querySelector('kbd').textContent})`}</em> ${after}`;
const STATUS = [['armorT', 'Kim thân', 1], ['power', 'Cường lực', 1], ['regen', 'Hồi phục', 1], ['slow', 'Chậm'], ['root', 'Giữ chân'], ['burn', 'Cháy'], ['bleed', 'Chảy máu']];
function drawHud() {
  G.w.f.forEach((f, s) => {
    const k = 'scaleX(' + Math.max(0, f.hp / f.hpMax).toFixed(3) + ')'; css(hud.hp[s], 'transform', k, 'h' + s); css(hud.lag[s], 'transform', k, 'l' + s); css(hud.sh[s], 'transform', `scaleX(${Math.min(1, f.buff.shield / f.hpMax).toFixed(3)})`, 'v' + s);
    if (last['n' + s] !== f.name) hud.nm[s].textContent = last['n' + s] = f.name;
    const rl = f.def.char ? realmName(f.def.char) : f.def.heavy ? 'Boss' : '', lk = G.actors[s].look; if (last['r' + s] !== rl) hud.rl[s].textContent = last['r' + s] = rl; if (last['f' + s] !== lk) { last['f' + s] = lk; const ok = !!lk.face; hud.face[s].style.visibility = ok ? '' : 'hidden'; if (ok) portrait(lk, hud.face[s]); }
    pips[s].forEach((u, i) => css(u, '--v', Math.max(0, Math.min(1, f.sta - i)).toFixed(2), 's' + s + i));
    const ok = f.breakCd <= 0; if (last['b' + s] !== ok) { last['b' + s] = ok; hud.brk[s].classList.toggle('ok', ok); }
    const on = STATUS.filter(([b]) => f.buff[b] > 0), key = on.map(q => q[1]).join(); if (last['x' + s] !== key) { last['x' + s] = key; hud.fxs[s].replaceChildren(...on.map(q => h('i', { className: q[2] ? 'up' : 'dn' }, q[1]))); }
  });
  const a = G.w.f[0]; css(hud.pos, 'transform', `scaleX(${(G.w.f[1].posture / 100).toFixed(2)})`, 'pos'); drawPad(a);
  for (const s of SLOTS) { const id = a.slots[s]; css(padB[s], '--c', ((a.cd[id] || 0) / MOVES[id].cd).toFixed(2), 'c' + s); }
  css(padB.swap, '--c', (a.swapCd / RULES.swapCd).toFixed(2), 'cw');
  css(padB.ult, '--q', (a.qi / 100).toFixed(2), 'q'); const r = a.qi >= 100; if (last.r !== r) { last.r = r; padB.ult.classList.toggle('ready', r); }
  if (last.fl !== flashA) $('#flash').style.opacity = last.fl = flashA;
}
// Nút chiêu đổi hình và tên theo vũ khí đang cầm
function drawPad(a) {
  const key = a.weapon + Object.values(a.slots).join(); if (last.pad === key) return; last.pad = key;
  const put = (k, ic, col, t) => { drawIcon(padB[k].querySelector('canvas'), ic, col); if (t) { padB[k].querySelector('span').textContent = t; padB[k].setAttribute('aria-label', t); } };
  put('atk', a.weapon, '#f3cfa8'); put('swap', a.def.kit.weapons[1 - a.wi], '#f3cfa8', 'Đổi ' + WEAPONS[a.def.kit.weapons[1 - a.wi]].short);
  for (const s of [...SLOTS, 'ult']) put(s, MOVES[a.slots[s]].icon, skillColor(a.slots[s]), s === 'ult' ? 'Thần thông' : MOVES[a.slots[s]].short);
}
drawIcon(padB.guard.querySelector('canvas'), 'guard', '#f3cfa8'); drawIcon(padB.dash.querySelector('canvas'), 'dash', '#f3cfa8');

// ---------- Tu hành: luyện chiêu và tu vi ----------
// Mỗi lần tung chiêu là một lần luyện. Lên bậc thì báo, bậc cao thì chiêu có thêm hào quang.
function practise(id, f) {
  const c = G.me, b = baseOf(id); if (!BRANCH[b] || G.mode === 'create' || G.mode === 'menu') return; const was = tierOf(c.xp[b] || 0);
  if (was >= 3) { ghost(act(f), hot(f)); fx.ring(f.x, f.y, 4, 6, 30 + was * 5, 3, PAL.gold, 14); }
  if (!roster.has(c)) return;
  // Thuần thục gấp rưỡi thì lượt cộng 1, lượt cộng 2, để số luôn nguyên
  const n = c.xp[b] || 0; c.xp[b] = Math.min(XP_MAX, n + (study(c) > 1 && n % 3 === 1 ? 2 : 1)); const t = tierOf(c.xp[b]);
  if (t > was) { roster.save(c); ui.toast(`${MOVES[b].name}: ${TIERS[t][0]}`, '#ffc65c'); if (t < 3) setTimeout(() => ui.toast('Mở nhánh mới, xem trong Tu hành', '#9be88a'), 1100); }
}
G.earn = n => { const c = G.me; G.gain = 0; if (!roster.has(c)) return; G.gain = gainTv(c, n); roster.save(c); if (G.gain && G.mode === 'roam') ui.toast(canBreak(c) ? 'Tu vi đã đầy, có thể độ kiếp' : `+${G.gain} tu vi`, '#9be88a'); $('#daob').classList.toggle('ready', canBreak(c)); };
const breakUp = () => start('kiep', {});
const gainBox = () => { const c = G.me, n = G.gain; G.gain = 0; if (!roster.has(c) || !n && !canBreak(c)) return null; const R = REALMS[c.realm]; return h('div', { className: 'gain' }, h('span', {}, h('b', {}, n ? `+${n} tu vi` : 'Tu vi đã đầy'), h('small', {}, `${R.name} ${c.tv}/${R.need}`), meter(c.tv, R.need, 'jade')), canBreak(c) && h('button', { className: 'go ready', onclick: () => { G.sfx('ui'); breakUp(); } }, 'Độ kiếp')); };
G.choose = function* (ids, clean, next) {
  let got = null; panel('Nghịch thiên cải mệnh', [h('p', {}, `${clean ? 'Không trúng tia sét nào, trời cho xem thêm một lối. ' : ''}Bước vào ${next.name}, chọn một lối đi. Đã chọn thì không đổi được.`), h('div', { className: 'cards' }, ids.map(id => menhCard(id, () => { G.sfx('perfect'); got = id; closePanel(); })))], [], null, 'wide');
  while (!got) yield; return got;
};
G.broke = (ok, name) => { const R = REALMS[G.me.realm]; ok ? panel('Bước vào ' + R.name, [h('p', {}, `Cải mệnh: ${name}.`), h('p', {}, `Vừa mở: ${R.opens}`)], [['Xem Tu hành', () => { menu(); dao(closePanel, G.me.realm > 1 ? 'tam' : 'sk'); }], ['Về màn hình chính', menu]]) : panel('Độ kiếp chưa thành', 'Sét đánh trúng quá nhiều. Tu vi vẫn còn nguyên, nghỉ một hơi rồi thử lại.', [['Thử lại', again], ['Về màn hình chính', menu]]); };
// Bảng Tu hành. Giữa trận thì chỉ cho đổi vũ khí, công pháp và tâm pháp.
const DAO = [['realm', 'Cảnh giới'], ['wp', 'Vũ khí'], ['sk', 'Công pháp'], ['tam', 'Tâm pháp'], ['life', 'Khí vận']];
function dao(back, tab = 'realm', { title = 'Tu hành', only = null, ok } = {}) {
  const c = G.me === quick && roster.cur || G.me, ed = {}, free = G.mode === 'train', tabs = DAO.filter(t => !only || only.includes(t[0])), box = h('div', { className: 'cbody flat' }), rail = h('div', { className: 'rail' }); if (!tabs.some(t => t[0] === tab)) tab = tabs[0][0];
  const change = real => { if (real) { const f = G.w.f[0], d = fighterDef(c, { free }); if (f.def.char === c) { f.def.kit = d.kit; f.mod = { ...MOD, ...d.mod }; equip(f, f.wi); } roster.save(c); } draw(); }, ctx = { free, change };
  const view = { wp: () => weaponView(c, ed, ctx), sk: () => [free && h('p', { className: 'note' }, 'Đang ở Tập chiêu: nhánh nào cũng thử được. Ra ngoài thì nhánh chưa mở sẽ về bản gốc.'), skillView(c, ed, ctx)], tam: () => tamView(c, ed, ctx), realm: () => realmView(c, face(buildLook(c)), { breakUp, fight: () => { if (G.mode !== 'menu') menu(); duelSetup(); } }),
    life: () => c.birth && c.fate.length && !ed.roll ? lifeView(c) : [h('p', { className: 'note' }, 'Nhân vật này tạo từ trước khi có khí vận, nên giờ được chọn bù một lần.'), !c.birth || ed.b ? (ed.b = true, birthView(c, ctx)) : null, fateView(c, ed, ctx)] };
  const draw = () => { rail.replaceChildren(...tabs.map(([k, t]) => h('button', { className: k === tab ? 'sel' : '', 'aria-pressed': k === tab, onclick: () => { G.sfx('ui'); tab = k; draw(); $('#panel .scr').scrollTop = 0; } }, t, k === 'realm' && canBreak(c) && h('i', { className: 'dot' })))); box.replaceChildren(...[view[tab]()].flat(9).filter(Boolean)); };
  draw(); panel(title, h('div', { className: 'dao' }, rail, box), ok ? [[ok, back]] : [], back, 'wide tuhanh'); $('#panel h2').append(h('small', {}, `${c.name} · ${describe(c)}`));
}
$('#daob').onclick = () => { if (G.mode === 'roam' && !panelEl.classList.contains('on') && !B.contains('cine')) dao(closePanel); };

// ---------- Màn hình và chế độ ----------
const quick = randomChar(); quick.name = 'Khách qua đường';
// Đối thủ được nâng lên cùng cảnh giới với người chơi cho ngang sức
const level = c => (c.realm || 0) < G.me.realm || !c.menh ? { ...atRealm(c, G.me.realm), id: c.id } : c;
G.match = key => level(NPC[key]);
const mine = () => roster.cur || quick;
G.speaker = (c, side) => ({ name: c.name, look: buildLook(c), side });
// Thêm một người trong truyện vào map. Đứng yên cho tới khi kịch bản bảo làm gì.
G.addNpc = (key, x, y, a = Math.PI / 2, anim = 'calm') => { const c = NPC[key] || key, f = makeFighter(fighterDef(c), x, y, a); f.st = 'puppet'; f.anim = anim; f.side = 1; const ac = new Actor(f, buildLook(c)); ac.still = true; ac.update(); f.ac = ac; f.who = { name: c.name, look: ac.look, side: 'r' }; G.extras.push(ac); return f; };
G.setFoe = (f, look) => { f.side = 1; G.w.f[1] = f; const ac = f.ac && !look ? f.ac : new Actor(f, look); ac.still = false; G.actors[1] = ac; G.extras = G.extras.filter(q => q !== ac); return f; };
function setup(mode, { me = mine(), foe = NPC.tichNhan, map = null } = {}) {
  G.me = me; const a = makeFighter(fighterDef(me, { free: mode === 'train' }), -70, 20, 0), b = makeFighter(fighterDef(foe), 70, -10, Math.PI);
  G.w = new World(a, b, Math.random() * 1e9 | 0); if (map) G.load(map); G.w.arena = stage.R;
  G.actors = [new Actor(a, buildLook(me)), new Actor(b, buildLook(foe))]; G.w.live = mode === 'menu'; G.extras = []; G.mob = []; G.spots = []; dolls.clear(); G.ai = G.ai0 = null; G.focus = null; G.slowmo = 1; G.skip = false; G.mood = 'day'; G.rage = false; G.mode = mode; G.shake = 0; G.dir = G.next = null; G.auto = null; G.glow = []; G.here = null;
  fx.clear(); ghosts.length = 0; ui.hint(null); ui.goal(null); ui.talk(null); ui.boss(false); ui.peace(false); ui.cine(false); ui.pips(null); ui.veil(null); $('#big').classList.remove('on'); $('#toast').classList.remove('on'); $('#combo').classList.remove('on'); comboT = 0;
  B.toggle('menu', mode === 'menu'); B.toggle('train', mode === 'train'); B.toggle('roam', mode === 'roam'); B.toggle('create', mode === 'create'); $('#daob').classList.toggle('ready', roster.has(me) && canBreak(me)); input.reset(); input.enabled = mode !== 'menu' && mode !== 'create'; closePanel(); acc = 0;
}
function menu() {
  setup('menu', { foe: randomChar(), map: RACES[mine().race].map }); audio.setMood(0); G.dir = (function* () { while (true) { G.ai0 = new AI(G.w, 0, 'hard'); G.ai = new AI(G.w, 1, 'hard'); while (!G.w.f.some(f => f.st === 'ko')) yield; for (let i = 0; i < 160; i++) yield; for (const f of G.w.f) { f.hp = f.hpMax; f.qi = 0; G.w.set(f, 'idle'); } } })(); titleCard(); G.cut();
}
let again = menu;
function start(mode, arg = {}) {
  audio.unlock(); setup(mode, arg); again = () => start(mode, arg); G.cp = arg.from || 0; G.chapter = arg.chapter;
  if (mode === 'kiep') { ui.veil(' '); G.dir = kiep(G); } else if (mode === 'story') { ui.veil(' '); G.dir = CHAPTERS[arg.chapter].run(G, G.cp); } else if (mode === 'roam') { ui.veil(' '); G.dir = roam(G, arg); } else { G.dir = mode === 'duel' ? duel(G, arg) : train(G); G.cut(); }
}
G.drill = m => { $$('#drill button').forEach(b => b.classList.toggle('sel', b.dataset.m === m)); G.ai = new AI(G.w, 1, opt.level, m); G.ai.wait = 40; };

const panelEl = $('#panel'); let panelBack = null;
function panel(title, body, acts, back = null, cls = '') { panelBack = back; acts = acts.filter(Boolean); panelEl.className = 'sheet on ' + cls; const bk = $('#panel .back'); bk.hidden = !back; $('#panel h2').textContent = title; const b = $('#panel .body'); b.replaceChildren(...(typeof body === 'string' ? [h('p', {}, body)] : [body].flat(9).filter(Boolean))); $('#panel .acts').replaceChildren(...acts.map(([t, fn], i) => h('button', { className: i ? '' : 'main', onclick: () => { G.sfx('ui'); fn(); } }, t))); $('#panel .scr').scrollTop = 0; input.enabled = false; input.reset(); ($('#panel .acts').firstChild || bk).focus({ preventScroll: true }); opts(); }
$('#panel .back').onclick = () => { G.sfx('ui'); panelBack?.(); };
function closePanel() { panelEl.classList.remove('on'); panelBack = null; G.paused = false; input.enabled = G.mode !== 'menu' && G.mode !== 'create'; }
const statList = a => h('dl', { className: 'stats' }, [['Parry', a.stats.parry], ['Né chuẩn', a.stats.dodge], ['Combo dài nhất', a.stats.maxCombo], ['Sát thương', Math.round(a.stats.dmg)]].map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));
G.result = (t, sub, a, acts) => panel(t, [h('p', {}, sub), gainBox(), statList(a)], [...(acts || [['Đấu lại', again], ['Vũ khí, công pháp', () => loadout(() => G.result(t, sub, a, acts))]]), ['Về màn hình chính', menu]]);
G.lost = cp => panel('Bạn gục ngã', 'Chơi lại từ đoạn vừa rồi, đổi vũ khí hay chiêu khác cho hợp, hoặc vào Tập chiêu để quen nhịp parry.', [['Thử lại đoạn này', () => play(G.chapter, cp)], ['Vũ khí, công pháp', () => loadout(() => G.lost(cp))], ['Tập chiêu', () => start('train')], ['Về màn hình chính', menu]]);
const play = G.play = (chapter, from = 0) => start('story', { chapter, from, map: null });
function help(back) { panel('Cách chơi', [...$('#helpT').content.cloneNode(true).childNodes], [], back); }
function pauseGame() {
  if (G.mode === 'menu' || G.mode === 'create' || panelEl.classList.contains('on')) return; G.paused = true; const back = () => { closePanel(); pauseGame(); };
  panel('Tạm dừng', null, [['Tiếp tục', closePanel], G.mode === 'roam' && ['Tu hành', () => dao(back)], G.mode === 'roam' && ['Bản đồ thế giới', () => atlas(closePanel)], G.mode !== 'roam' && ['Vũ khí, công pháp', () => loadout(back)], !['story', 'kiep'].includes(G.mode) && [G.me.path ? 'Đổi kiểu tu, linh căn' : 'Chọn kiểu tu, linh căn', () => cultivate(G.mode === 'roam' ? (at => () => start('roam', { map: at }))(G.here || 'ngaBay') : again)], G.mode !== 'roam' && ['Chơi lại từ đầu', () => G.mode === 'story' ? play(G.chapter) : again()], ['Cách chơi', () => help(back)], ['Về màn hình chính', menu]], closePanel);
}
// Đổi vũ khí và công pháp bất cứ lúc nào, kể cả giữa trận. Hồi chiêu tính theo từng chiêu nên đổi qua lại không làm mới được.
G.arm = title => loadout(closePanel, title, 'Xong');
function loadout(back, title = 'Vũ khí và công pháp', ok) { dao(back, 'wp', { title, only: ['wp', 'sk', 'tam'], ok }); }
function opts() { const o = k => $(`.opts [data-o=${k}]`); o('sound').textContent = 'Âm thanh: ' + (opt.sound ? 'bật' : 'tắt'); o('view').textContent = 'Góc nhìn: ' + (opt.low ? 'thấp' : 'từ trên'); o('calm').textContent = 'Rung, chớp: ' + (opt.calm ? 'ít' : 'đủ'); o('full').textContent = document.fullscreenElement ? 'Thu nhỏ' : 'Toàn màn hình'; o('full').hidden = !document.fullscreenEnabled; o('land').hidden = !B.contains('touch'); o('land').textContent = 'Màn hình: ' + (opt.land ? 'luôn ngang' : 'theo máy'); }
$('.opts').onclick = async e => {
  const k = e.target.dataset.o; if (!k) return; audio.unlock();
  if (k === 'sound') { opt.sound = !opt.sound; audio.setSound(opt.sound); store.set('sound', opt.sound); }
  if (k === 'view') { opt.low = !opt.low; G.view = opt.low ? VIEW.low : VIEW.top; store.set('low', opt.low); fx.scars = []; for (const ac of G.extras) ac.o = null; }
  if (k === 'calm') { opt.calm = !opt.calm; store.set('calm', opt.calm); }
  if (k === 'land') { view.land = opt.land = !opt.land; store.set('land', opt.land); resize(); }
  if (k === 'full') try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen(); await screen.orientation?.lock?.('landscape'); } } catch {}
  opts();
};

// ---------- Màn hình chính ----------
const LEVEL = [['easy', 'Dễ'], ['normal', 'Vừa'], ['hard', 'Khó']];
function titleCard() {
  const c = roster.cur, box = $('#card'); box.hidden = !c; if (c) box.replaceChildren(face(buildLook(c)), h('span', {}, h('b', {}, c.name), h('small', {}, describe(c)), h('small', {}, c.weapons.map(w => WEAPONS[w].name).join(' và '))));
  $('#title [data-go=story]').textContent = c ? c.stage > 2 ? 'Cốt truyện' : c.stage ? 'Tiếp tục cốt truyện' : 'Bắt đầu cốt truyện' : 'Tạo nhân vật'; $('#title .menu [data-go=chars]').hidden = !c;
}
// Màn hình chọn đường tu trong game: xem diễn thử chiêu rồi mới quyết. Xong thì chạy after.
function cultivate(after) { const c = G.me; if (roster.has(c)) creator(c, after, true); else { menu(); creator(null); } }
G.cultivate = after => { G.next = () => cultivate(after); };
function creator(c, back, tu = false) {
  const old = c, home = tu ? 'ngaBay' : RACES[c?.race || 'nhan'].map; setup('create', { me: c || { ...defaultChar(), look: { ...randomLook('nhan'), acc: 0 } }, map: home }); const w = G.w, a = () => w.f[0], b = w.f[1]; let turn = Math.PI / 2 - .35, zoom = 1.9, demoT = 0, wait = 0; w.peace = true; w.live = true; G.actors[1] = new Actor(b, DOLL_LOOK); b.def.kit = null; b.slots = {}; b.weapon = null; b.immortal = true;
  const rest = () => { demoT = 0; w.clearAir(); w.cine = null; w.slow = 0; b.gone = true; w.set(b, 'puppet'); b.x = b.y = 900; w.peace = true; const f = a(); Object.assign(f, { x: 0, y: 0, z: 0, vx: 0, vy: 0, a: turn, inv: 0, cd: {}, qi: 0, hp: f.hpMax }); f.buff = { ...f.buff, shield: 0, power: 0, haste: 0, armorT: 0, regen: 0, drain: 0 }; w.set(f, 'idle'); G.auto = null; G.mob = []; ui.cine(false); }; rest();
  const show = (q, kind, t) => {
    if (kind === 'tab') { zoom = { mau: 2.4, mat: 3.1, toc: 2.7, race: 1.9, yphuc: 2.1, dang: 2.1 }[t] || 1.9; if (demoT) rest(); if (['mau', 'mat', 'toc', 'dang', 'yphuc', 'race'].includes(t)) turn = Math.PI / 2 - .35; a().a = turn; return; }
    const want = tu ? home : RACES[q.race].map; if (kind === 'race' && stage.id !== want) { clearTimeout(wait); wait = setTimeout(() => { if (G.w === w) G.load(want); }, 40); }
    G.me = q; if (demoT && kind !== 'kit') rest(); const f = makeFighter(fighterDef(q), a().x, a().y, a().a), ac = G.actors[0]; f.wi = 0; w.f[0] = f; ac.f = f; ac.look = buildLook(q); if (demoT) rest();
  };
  // Diễn thử: hiện một bù nhìn gỗ rồi ra chiêu thật lên nó
  const demo = (id, wp) => {
    rest(); if (id === 'dash') { const f = a(); f.x = -70; f.a = 0; w.dash(f, { mx: 1, my: 0 }); demoT = 60; return; }
    const f = a(), m = MOVES[id], i = Math.max(0, f.def.kit.weapons.indexOf(wp ?? f.weapon)); equip(f, i); const far = !m.hits.length ? 105 : m.lunge?.[2] > 5 ? 95 : 52;
    w.peace = false; b.gone = false; Object.assign(b, { x: far / 2, y: 0, a: Math.PI, vx: 0, vy: 0, hp: b.hpMax, inv: 0, taken: 0 }); w.set(b, 'idle'); Object.assign(f, { x: -far / 2, y: 0, a: 0, sta: 5, qi: 100 }); f.hp = m.use === 'heal' ? f.hpMax * .5 : f.hpMax; demoT = m.type === 'ult' ? 260 : m.type === 'light' ? 150 : 190; w.start(f, id); f.qi = 0; let n = 0; G.auto = () => ({ mx: 0, my: 0, atk: m.type === 'light' && ++n % 5 === 0 && n < 95 });
  };
  G.dir = (function* () { while (true) { const f = a(); if (demoT > 0 && --demoT === 0) rest(); G.focus = demoT ? { x: 0, y: -8, z: port ? 1.1 : 1.35, k: .16 } : { x: 0, y: -4 - (zoom > 2.4 ? 26 / G.view.K * G.view.Z * .55 : 14), z: zoom, k: .16 }; if (!demoT && spin) f.a = turn; yield; } })();
  let spin = null; const el = $('#stage'); el.onpointerdown = e => { if (G.mode === 'create' && !demoT) spin = { x: at(e).x, a: turn }; }; onpointermove = e => { if (spin) turn = spin.a - (at(e).x - spin.x) * .012; }; onpointerup = onpointercancel = () => { spin = null; };
  openCreator($('#create'), { char: c, editing: !!c, tu, show, demo, sfx: n => audio.play(n),
    cancel: () => back && !tu ? back() : tu && c.path ? back() : menu(),
    done(q) { if (old) { Object.assign(old, q); roster.save(old); return back ? back() : menu(); } if (!roster.add(q)) { menu(); return panel('Đầy chỗ', `Chỉ lưu được ${MAX_CHARS} nhân vật, hãy xoá bớt rồi tạo lại.`, [['Xem nhân vật', chars]], closePanel); } play('origin'); } });
  G.cut(); cam.z = zoom;
}
function chars() { if (G.mode !== 'menu') menu(); panel('Nhân vật', rosterBody(roster, { max: MAX_CHARS, pick(c) { roster.pick(c); menu(); }, edit(c) { creator(c, () => { menu(); chars(); }); }, redraw() { menu(); chars(); } }), [['Tạo nhân vật mới', () => creator(null)]], closePanel, 'wide'); }
function chapters() {
  const c = roster.cur; if (!c) return creator(null);
  const list = Object.entries(CHAPTERS), at = Math.min(c.stage, list.length - 1);
  panel('Cốt truyện', h('div', { className: 'rows' }, list.map(([id, q], i) => h('button', { className: 'row' + (i === at ? ' sel' : ''), disabled: i > c.stage, onclick: () => play(id) }, h('span', {}, h('b', {}, q.title(c)), h('span', { className: 'd' }, i > c.stage ? 'Xong phần trước mới mở.' : q.about(c))), i < c.stage && h('em', {}, 'Đã xong')))), [[c.stage > at ? 'Chơi lại' : 'Tiếp tục', () => play(list[at][0])]], closePanel);
}
// Bản đồ thế giới: chọn một nơi để tới dạo, đấu, hoặc làm tiếp cốt truyện
const nextPlace = c => [RACES[c.race].map, pathOf(c).map, 'vanKiem'][Math.min(2, c.stage)];
function atlas(back) {
  const c = roster.cur, quest = c && nextPlace(c); let at = G.here || c?.at || quest || 'vanKiem'; if (!PLACES[at]) at = 'vanKiem';
  const info = h('div', { className: 'info' }), pins = h('div', { className: 'pins' }), cv = drawWorld(); cv.className = 'land';
  const draw = () => {
    pins.replaceChildren(...Object.values(REGIONS).map(r => h('span', { style: `left:${r.at[0] / 3.2}%;top:${r.at[1] / 1.8}%` }, r.name)), ...Object.entries(PLACES).map(([id, [, x, y]]) => h('button', { className: (id === at ? 'sel ' : '') + (id === quest ? 'quest ' : '') + (id === G.here ? 'here' : ''), style: `left:${x / 3.2}%;top:${y / 1.8}%`, 'aria-label': MAPS[id].name, 'aria-pressed': id === at, onclick: () => { G.sfx('ui'); at = id; draw(); } }, h('i'))));
    const r = regionOf(at), ch = Object.entries(CHAPTERS)[Math.min(2, c?.stage || 0)];
    info.replaceChildren(...[h('small', {}, r.name), h('b', {}, MAPS[at].name), h('p', {}, PLACES[at][3]), h('p', { className: 'note' }, r.desc), h('p', { className: 'note' }, 'Đường nối: ' + roadsOf(at).map(q => MAPS[q].name).join(', ') + '.'),
      at === quest && h('button', { className: 'main', onclick: () => play(ch[0]) }, 'Cốt truyện: ' + ch[1].title(c).split(': ')[1]), at !== G.here && h('button', { onclick: () => start('roam', { map: at }) }, 'Tới đây dạo'), h('button', { onclick: () => { pickDuel.map = at; duelSetup(); } }, 'Đấu ở đây')].filter(Boolean));
  };
  draw(); panel(WORLD, h('div', { className: 'atlas' }, h('div', { className: 'landbox' }, cv, pins), info), [], back, 'wide map');
}
$('#mapb').onclick = () => { if (G.mode === 'roam' && !panelEl.classList.contains('on') && !B.contains('cine')) atlas(closePanel); };
const pickDuel = { foe: 'rand', map: 'rand' };
function duelSetup() {
  const row = (t, list, get, set) => { const box = h('div', { className: 'chips' }), draw = () => box.replaceChildren(...list.map(([k, n]) => h('button', { className: get() === k ? 'sel' : '', 'aria-pressed': get() === k, onclick: () => { set(k); draw(); } }, n))); draw(); return [h('h3', {}, t), box]; };
  const others = roster.list.filter(c => c !== roster.cur);
  panel('Đấu 1v1 với máy', [row('Độ khó', LEVEL, () => opt.level, k => { opt.level = k; store.set('level', k); }), row('Đối thủ', [['rand', 'Ngẫu nhiên'], ['tichNhan', 'Tịch Nhan'], ...others.map(c => [c.id, c.name])], () => pickDuel.foe, k => { pickDuel.foe = k; }), row('Map', [['rand', 'Ngẫu nhiên'], ...Object.entries(MAPS).map(([k, m]) => [k, m.name])], () => pickDuel.map, k => { pickDuel.map = k; })],
    [['Vào trận', () => { const ids = Object.keys(MAPS); start('duel', { level: opt.level, foe: pickDuel.foe === 'rand' ? randomChar(Math.random, mine().realm) : level(NPC[pickDuel.foe] || others.find(c => c.id === pickDuel.foe) || randomChar()), map: pickDuel.map === 'rand' ? ids[Math.random() * ids.length | 0] : pickDuel.map }); }]], closePanel, 'wide');
}
$('#title').onclick = e => { const g = e.target.closest('button')?.dataset.go; if (!g) return; audio.unlock(); ({ duel: duelSetup, story: () => roster.cur ? chapters() : creator(null), train: () => start('train', { map: pathOf(mine()).map }), map: () => atlas(closePanel), dao: () => roster.cur ? dao(closePanel) : creator(null), chars, help: () => help(closePanel) })[g](); };
$('#drill').onclick = e => { if (e.target.dataset.m) { G.drill(e.target.dataset.m); e.target.blur(); } };
$('#pause').onclick = pauseGame; $('#skip').onclick = () => { G.skip = true; };
$('#talk').addEventListener('pointerdown', e => { if (!e.target.closest('#choices')) input.any = true; });
addEventListener('keydown', e => {
  if (/^Digit[12]$/.test(e.code) && $('#talk').classList.contains('ask') && !panelBack) $('#choices').children[+e.code[5] - 1]?.click();
  if (e.code !== 'Escape') return; if (panelBack) panelBack(); else if (B.contains('canskip') && B.contains('cine')) G.skip = true; else pauseGame();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseGame(); audio.pause(true); } else audio.pause(false); });
document.addEventListener('fullscreenchange', opts);
audio.setSound(opt.sound);

// ---------- Vòng lặp ----------
let acc = 0, prev = 0, clock = 0;
function syncDolls() {
  const w = G.w; for (const q of w.dolls) {
    let ac = dolls.get(q); if (!ac) dolls.set(q, ac = new Actor({ x: q.x, y: q.y, z: 0, a: q.a, t: 0, buff: {}, def: q.f.def, moving: 0 }, DOLL_LOOK));
    const n = 44 - q.act; Object.assign(ac.f, { x: q.x, y: q.y, a: q.a, st: q.act > 0 ? 'attack' : 'puppet', anim: 'idle', move: 'quyen4', t: q.act > 0 ? n * 12 / 28 : 0 }); ac.update();
  }
  for (const q of dolls.keys()) if (!w.dolls.includes(q)) dolls.delete(q);
}
function tick() {
  frame++; const w = G.w;
  if (G.next) { const go = G.next; G.next = null; go(); return; }   // kịch bản nhờ đổi màn hình, làm ở đầu khung sau
  if (G.dir && G.dir.next().done) G.dir = null;
  if (G.w !== w) return;
  acc += G.slowmo * (w.slow > 0 && !w.cine ? .42 : 1);
  if (acc >= 1) {
    acc--; const none = {}, me = G.auto ? G.auto() : G.ai0 ? G.ai0.input() : w.live && !G.focus?.lock ? input.poll() : none, foe = G.ai && w.live ? G.ai.input() : none, stopped = w.stop > 0;
    if (w.peace && w.f[1].gone && w.live) { w.f[1].x = w.f[0].x + Math.cos(w.f[0].a) * 150; w.f[1].y = w.f[0].y + Math.sin(w.f[0].a) * 150; }
    w.step([me, foe]); for (const e of w.events.splice(0)) onEvent(e);
    if (!stopped) {
      for (const ac of G.actors) { const f = ac.f, m = f.st === 'attack' && MOVES[f.move]; ac.update(); if (f.gone) continue; if (f.st === 'dash' && f.t % 4 === 1 || m && m.rush && f.t % 3 === 1 && f.t >= m.lunge[0] - 1 && f.t < m.lunge[1] + 3) ghost(ac, hot(f)); if (f.moving > .7 && frame % 14 === 0) fx.dust(f.x, f.y, 1, .4); if (w.peace && f.moving > .5 && frame % 20 === 0) G.sfx('step'); }
      syncDolls();
    } else for (const ac of G.actors) if (ac.flash > 0) ac.flash -= .5;
  }
  for (const ac of G.extras) ac.update(); for (const ac of G.mob) { if (ac.f.st === 'attack') ac.f.t++; ac.update(); }
  if (frame % 6 === 0 && w.peace) for (const q of G.glow) fx.ember(q.x + (Math.random() - .5) * 34, q.y + (Math.random() - .5) * 16, 0, PAL.gold, .6);
  if (G.mood !== 'day' && frame % 5 === 0) fx.ember(cam.x + (Math.random() - .5) * W, cam.y + (Math.random() - .3) * H, 0, PAL.boss, .7);
  else if (motes && frame % (motes[2] * (opt.calm ? 3 : 1)) === 0) { const [k, p] = motes, x = cam.x + (Math.random() - .6) * W, y = cam.y + (Math.random() - .5) * H / G.view.K; if (k === 'ember') fx.ember(x, y, 10, PAL[p], .3); else fx.mote(k, x, y, k === 'fly' || k === 'wisp' ? 6 + Math.random() * 40 : 30 + Math.random() * 90, p); }
  fx.update(); for (const g of ghosts) g.t++; while (ghosts[0]?.t >= 14) ghosts.shift();
  G.shake = G.shake < .4 ? 0 : G.shake * .86; cam.punch *= .86; flashA = Math.max(0, flashA - .06);
  if (comboT > 0 && --comboT === 0) $('#combo').classList.remove('on');
  const t = camTarget(), k = G.focus?.k ?? .09; cam.x += (t.x - cam.x) * k; cam.y += (t.y - cam.y) * k; cam.z += (t.z - cam.z) * k;
}
function loop(t) {
  requestAnimationFrame(loop); if (G.manual) return; clock += Math.min(100, t - prev); prev = t;
  if (G.paused || panelEl.classList.contains('on') && G.mode !== 'menu') { clock = 0; return; }
  let n = 0; while (clock >= 16.4 && n++ < 4) { clock -= 16.667; tick(); } if (n > 3) clock = 0; if (n) { render(); drawHud(); }
}
G.tick = tick; G.render = () => { render(); drawHud(); }; G.start = start; G.menu = menu; G.dao = dao; G.creator = creator;
menu(); requestAnimationFrame(loop);
