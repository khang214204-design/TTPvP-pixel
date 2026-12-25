// Vòng lặp chính: nối luật trận đấu, hình, tiếng, nút bấm và giao diện.
import { FIGHTERS, MOVES, RULES } from './moves.js';
import { World, makeFighter } from './sim.js';
import { AI } from './ai.js';
import { Actor, Raster, drawActor, LOOKS } from './rig.js';
import { Stage, canvas, bayer } from './stage.js';
import { Fx, PAL, color } from './fx.js';
import { Input } from './input.js';
import * as audio from './audio.js';
import { duel, train, story } from './story.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], B = document.body.classList;
const cv = $('#cv'), ctx = cv.getContext('2d', { alpha: false });
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('ttpvp.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('ttpvp.' + k, JSON.stringify(v)); } catch {} } };
const opt = { sound: store.get('sound', true), low: store.get('low', false), calm: store.get('calm', matchMedia('(prefers-reduced-motion: reduce)').matches), level: store.get('level', 'normal') };
if (matchMedia('(pointer: coarse)').matches) B.add('touch');

const stage = new Stage(), fx = new Fx();
const VIEW = { top: { K: .62, Z: Math.sqrt(1 - .62 ** 2) }, low: { K: .38, Z: Math.sqrt(1 - .38 ** 2) } };
const input = new Input($('#stage'), $('#stickbase'), $('#knob'), $$('#pad button'), () => B.add('touch'));
const G = { w: null, actors: [], extras: [], ai: null, ai0: null, dir: null, mode: 'menu', fx, input, slowmo: 1, focus: null, shake: 0, skip: false, mood: 'dusk', rage: false, view: opt.low ? VIEW.low : VIEW.top, paused: false, sfx: (n, a) => G.mode !== 'menu' && audio.play(n, a), setMood: audio.setMood };
window.__G = G;   // để kiểm thử tự động

// ---------- Khung hình ----------
let W = 480, H = 270, port = false; const cam = { x: 0, y: 0, z: 1, punch: 0 };
function resize() {
  const dpr = devicePixelRatio || 1, w = innerWidth, h = innerHeight; port = h > w;
  let s = port ? w * dpr / 290 : h * dpr / 270; if (s > 2.5) s = Math.round(s);   // màn hình nét thì phóng theo số nguyên cho điểm ảnh vuông đều
  W = Math.ceil(w * dpr / s); H = Math.ceil(h * dpr / s);
  cv.width = W; cv.height = H; cv.style.width = W * s / dpr + 'px'; cv.style.height = H * s / dpr + 'px'; cv.style.transformOrigin = `50% ${port ? 42 : 50}%`; fx.size(W, H); ctx.imageSmoothingEnabled = false;
}
addEventListener('resize', resize); resize();
G.cut = () => { const t = camTarget(); cam.x = t.x; cam.y = t.y; cam.z = t.z; };
function camTarget() {
  let x, y, z = 1; const f = G.w.f, off = port ? H * .08 / G.view.K : 0;
  if (G.focus) ({ x, y, z = 1 } = G.focus);
  else {
    const [a, b] = f, mx = W / 2 - 46, my = (H * (port ? .27 : .5) - 46) / G.view.K; x = (a.x + b.x) / 2; y = (a.y + b.y) / 2;
    x = Math.max(a.x - mx, Math.min(a.x + mx, x)); y = Math.max(a.y - my, Math.min(a.y + my, y)); y -= 12;
    if (G.w.cine) z = 1.45;
    if (G.mode === 'menu') { x -= port ? 0 : W * .17; y += port ? H * .12 : 0; z = 1; }
  }
  return { x, y: y + off, z };
}

// ---------- Ánh sáng ----------
const glowCache = {};
function glow(col) { return glowCache[col] ??= (() => { const n = 96, c = canvas(n, n), g = c.getContext('2d'), v = parseInt(col.slice(1), 16), im = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - 47.5, y - 47.5) / 48, k = Math.max(0, 1 - d), q = Math.floor(k * k * 7 + bayer(x, y)) / 7, i = (y * n + x) * 4; im.data[i] = (v >> 16) * q; im.data[i + 1] = (v >> 8 & 255) * q; im.data[i + 2] = (v & 255) * q; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return c; })(); }
const MOOD = { dusk: [255, 240, 236], boss: [186, 140, 176], rage: [206, 112, 128], ult: [70, 56, 110] }, tint = [255, 240, 236];
const ghosts = [];
function ghost(ac, col) { if (!ac.ra || ghosts.length > 9) return; const c = canvas(ac.ra.w, ac.ra.h), g = c.getContext('2d'); g.drawImage(ac.ra.cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); ghosts.push({ c, x: ac.f.x, y: ac.f.y, ox: ac.ra.ox, oy: ac.ra.oy, t: 0 }); }

let frame = 0;
function render() {
  const { K } = G.view, sh = opt.calm ? G.shake * .25 : G.shake, sx = Math.round((Math.random() - .5) * sh), sy = Math.round((Math.random() - .5) * sh), c = { x: cam.x + sx, y: cam.y + sy / K };
  const ox = Math.round(W / 2 - c.x), oy = Math.round(H / 2 - c.y * K), v = { ox, oy, ...G.view };
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  stage.back(ctx, c, W, H, frame, K);
  fx.drawGround(v, G.w.zones, 0); fx.g.flush(ctx);
  const all = [...G.actors, ...G.extras].filter(a => !a.f.gone);
  for (const ac of all) { const n = ac.look.armor ? 270 : 150; ac.ra ??= new Raster(n); ac.sh ??= new Raster(n); ac.o = drawActor(ac.ra, ac.sh, ac, G.view); }
  ctx.globalAlpha = .38; for (const ac of all) ctx.drawImage(ac.sh.cv, ox + ac.o.X - ac.sh.ox, oy + ac.o.Y - ac.sh.oy);
  for (const g of ghosts) { ctx.globalAlpha = .45 * (1 - g.t / 14); ctx.drawImage(g.c, ox + Math.round(g.x) - g.ox, oy + Math.round(g.y * K) - g.oy); } ctx.globalAlpha = 1;
  const items = [...stage.props, ...all.map(ac => ({ ac, y: ac.f.y }))].sort((a, b) => a.y - b.y);
  for (const p of items) if (p.ac) ctx.drawImage(p.ac.ra.cv, ox + p.ac.o.X - p.ac.ra.ox, oy + p.ac.o.Y - p.ac.ra.oy); else stage.prop(ctx, p, ox + Math.round(p.x), oy + Math.round(p.y * K), frame);
  // Phủ màu theo không khí, rồi cộng ánh sáng
  const m = MOOD[G.w.cine ? 'ult' : G.mood]; for (let i = 0; i < 3; i++) tint[i] += (m[i] - tint[i]) * .08;
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${tint.map(Math.round)})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  const lamp = (x, y, r, col, a) => { ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.drawImage(glow(col), Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2)); };
  const night = 1 - tint[1] / 255;
  for (const p of stage.fires) lamp(ox + p.x, oy + p.y * K - 18, 34 + Math.sin(frame * .21 + p.x) * 2, '#ff8030', .35 + night * .8);
  for (const l of fx.lights) lamp(ox + l.x, oy + l.y * K - l.z * v.Z, l.r, l.col, .9 * (1 - l.t / l.life));
  if (G.rage) lamp(ox + G.w.f[1].x, oy + G.w.f[1].y * K - 34, 70, '#ff3020', .5 + Math.sin(frame * .15) * .12);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  fx.drawAir(v); if (G.mode !== 'menu') tells(v); fx.a.flush(ctx);
  const z = Math.max(1, cam.z + cam.punch); cv.style.transform = z > 1.004 ? `scale(${z.toFixed(4)})` : '';
}
function tells(v) {
  const f = G.w.f[1], top = f.def.heavy ? 98 : 54;
  if (f.st !== 'attack' || G.w.cine) return; const m = MOVES[f.move], H0 = m.zones ? m.zones.slice(0, 1).map(z => ({ t: z.t + z.delay, kind: z.kind })) : m.hits;
  let from = 0; for (const h of H0) { if (f.t < h.t) { if (h.kind !== 'normal') fx.tell(v, f.x, f.y, top, h.kind, Math.max(0, (f.t - from) / (h.t - from))); return; } from = h.t; }
}

// ---------- Sự kiện trận đấu ra hình và tiếng ----------
const lookOf = f => f.def.id, act = f => G.actors[f.side];
const hot = { hero: '#40d8c0', rival: '#ff5878', boss: '#ff6020' };
function onEvent(e) {
  const f = e.f, K = G.view.K, s = f?.def.heavy ? 1.8 : 1, p = f && PAL[lookOf(f)], me = f?.side === 0;
  const sfx = G.sfx;
  switch (e.type) {
    case 'start': {
      const m = MOVES[e.id], k = m.zones?.[0].kind || m.hits[0]?.kind;
      if (k !== 'normal') { fx.star(f.x, f.y, 26 * s, 16 * s, k === 'red' ? PAL.red : PAL.blue, 10); if (!me) sfx(k === 'red' ? 'tellRed' : 'tellBlue'); if (e.id === 'ult') { sfx('ult'); fx.light(f.x, f.y, 20, 80, '#ffd080', 30); } }
      break;
    }
    case 'swing': {
      const id = e.id, a = f.a, P = p;
      if (id === 'l1') fx.arc(f.x, f.y, 15, a, 1.35, 48, 13, -1, P, 10); else if (id === 'l2') fx.arc(f.x, f.y, 17, a, 1.35, 48, 13, 1, P, 10);
      else if (id === 'l3') { fx.streak(f.x, f.y, 17, a, 66, 5, P, 10); }
      else if (id === 'l4') { fx.arc(f.x, f.y, 10, a, 1.1, 56, 19, -1, P, 13); fx.scarLine(f.x + Math.cos(a) * 40, f.y + Math.sin(a) * 40, a, 52, 2.4, K); fx.dust(f.x + Math.cos(a) * 34, f.y + Math.sin(a) * 34, 8, 1.4, a); shake(3); }
      else if (id === 's1') { fx.arc(f.x, f.y, 8, a, 1.5, 84, 26, -1, me ? PAL.blue : P, 17); fx.scarArc(f.x, f.y, a, 1.35, 76, 7, K); fx.dust(f.x + Math.cos(a) * 60, f.y + Math.sin(a) * 60, 14, 1.8, a); fx.light(f.x + Math.cos(a) * 40, f.y + Math.sin(a) * 40, 10, 90, '#50a8ff', 14); shake(5); }
      else if (id === 's2') { fx.arc(f.x, f.y, 14, a + e.n * 2, 3.14, 68 + e.n * 4, 15 + e.n * 4, -1, me ? PAL.blue : P, 15); if (e.n === 2) { fx.scarArc(f.x, f.y, a, 3.1, 66, 4.5, K); fx.dust(f.x, f.y, 18, 2.6); shake(4); } fx.light(f.x, f.y, 14, 80, '#50a8ff', 10); }
      else if (id === 'ult') { fx.streak(f.x, f.y, 16, a, 150, 8, PAL.gold, 14); fx.dust(f.x, f.y, 14, 2, a + Math.PI); shake(6); }
      else if (id === 'b1') { fx.arc(f.x, f.y, 24, a, 1.6, 102, 30, e.n ? 1 : -1, P, 15); fx.scarArc(f.x, f.y, a, 1.3, 92, 5, K); fx.dust(f.x + Math.cos(a) * 60, f.y + Math.sin(a) * 60, 10, 2, a); shake(6); }
      else if (id === 'b3') { fx.streak(f.x, f.y, 26, a, 120, 9, P, 18); fx.dust(f.x, f.y, 14, 2.4, a + Math.PI); shake(5); }
      sfx('swing', id !== 'l1' && id !== 'l2'); break;
    }
    case 'hit': {
      const g = e.e, z = g.def.heavy ? 34 : 18, x = g.x - Math.cos(e.a) * g.def.r * .6, y = g.y - Math.sin(e.a) * g.def.r * .6;
      act(g).flash = 3; fx.star(x, y, z, e.big ? 30 : 20, e.kind === 'normal' ? PAL.gold : p, e.big ? 9 : 6); fx.sparks(x, y, z, e.a, e.big ? 20 : 10, p, e.big ? 4.4 : 3, .8); fx.light(x, y, z, e.big ? 70 : 44, hot[lookOf(f)], 9);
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
    case 'notready': if (me) { sfx('no'); ui.toast(e.id === 'ult' ? 'Chưa đủ kiếm ý' : 'Chiêu đang hồi', '#ffb0a0'); } break;
    case 'broken': fx.ring(f.x, f.y, 30, 10, 110, 10, PAL.gold, 24); fx.sparks(f.x, f.y, 40, 0, 40, PAL.gold, 5, 3.2); sfx('crack'); sfx('ring'); shake(12); ui.toast('Boss vỡ thế, đánh đi!', '#ffc65c'); break;
    case 'burst': {
      const { x, y, r } = e, P = me ? PAL.hero : lookOf(f) === 'boss' ? PAL.boss : p;
      if (e.fx === 'sword') { fx.column(x, y, me ? PAL.gold : p, 20, 9); fx.scarCrater(x, y, r, K); sfx('sword'); }
      else if (e.fx === 'bolt') { fx.bolt(x, y, PAL.red); fx.scarCrater(x, y, r * .8, K); sfx('bolt'); }
      else if (e.fx === 'slam') { fx.scarCrater(x, y, r * 1.1, K); sfx('slam'); } else { sfx('ring'); fx.scarArc(x, y, 0, 3.14, r * .94, 6, K); }
      fx.ring(x, y, 3, r * .3, r * 1.1, 9, P, 18); fx.dust(x, y, 16, r / 26); fx.light(x, y, 10, r * 2, hot[lookOf(f)], 16); shake(e.fx === 'bolt' ? 5 : 9); break;
    }
    case 'ultbegin': flash(.7); ui.toast('Nhất Kiếm Đoạn Vân', '#ffc65c'); ui.cineBars(true); sfx('gong'); break;
    case 'ultcut': { const g = e.e, a = f.a + [0, .9, -.8, 2.2][e.n], L = 130; fx.streak(g.x - Math.cos(a) * L / 2, g.y - Math.sin(a) * L / 2, 20, a, L, 6, PAL.gold, 24); fx.scarLine(g.x, g.y, a, 120, 2.4, K); fx.sparks(g.x, g.y, 20, a, 16, PAL.gold, 4.5, .6); fx.light(g.x, g.y, 20, 90, '#ffd080', 12); act(g).flash = 4; sfx('cut'); shake(7); break; }
    case 'ultend': flash(.8); fx.ring(e.e.x, e.e.y, 14, 10, 140, 12, PAL.gold, 26); if (G.w.live) ui.cineBars(false); break;
    case 'ko': sfx('ko'); shake(14); flash(.5); cam.punch = .2; break;
  }
}
const shake = n => { G.shake = Math.max(G.shake, n); }, flash = a => { if (!opt.calm) flashA = Math.max(flashA, a); }; let flashA = 0;

// ---------- Giao diện ----------
const hud = { hp: $$('.side .hp .now'), lag: $$('.side .hp .lag'), nm: $$('.side .nm'), sta: $$('.side .sta'), brk: $$('.side .brk'), pos: $('.pos i') };
hud.sta.forEach(s => s.innerHTML = '<u></u>'.repeat(RULES.staMax)); const pips = hud.sta.map(s => [...s.children]), last = {};
const css = (el, k, v, id) => { if (last[id] !== v) { last[id] = v; el.style.setProperty(k, v); } };
const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
let talkText = '', talkN = 0, comboT = 0;
const ui = G.ui = {
  cineBars(on) { B.toggle('cine', on); },
  cine(on, canSkip) { B.toggle('cine', on); B.toggle('canskip', on && !!canSkip); },
  boss(on) { B.toggle('boss', on); },
  toast(t, col = '#fff1d6') { if (G.mode === 'menu') return; const el = $('#toast'); el.textContent = t; el.style.color = col; restart(el, 'on'); },
  big(t) { const el = $('#big'); el.textContent = t; restart(el, 'on'); },
  hint(h, key) { $$('#pad .hot').forEach(b => b.classList.remove('hot')); const el = $('#hint'); el.classList.toggle('on', !!h); if (h) { el.innerHTML = h; $(`#pad [data-k=${key}]`)?.classList.add('hot'); } },
  combo(n) { const el = $('#combo'); el.firstElementChild.textContent = n; el.classList.add('on'); restart(el, 'pop'); comboT = 70; },
  pips(w, n) { $('#pips').innerHTML = w ? [0, 1].map(s => Array.from({ length: n }, (_, i) => `<i class="${(s ? i < w[1] : i >= n - w[0]) ? 'ab'[s] : ''}"></i>`).join('')).join('<s></s>') : ''; },
  talk(who, name, text) { const el = $('#talk'); el.className = who ? 'on ' + who : ''; if (!who) return; el.children[0].textContent = name; el.children[1].textContent = ''; talkText = text; talkN = 0; },
  talkStep() { if (talkN < talkText.length) { talkN += .7; $('#talk p').textContent = talkText.slice(0, Math.ceil(talkN)); if (Math.ceil(talkN) % 3 === 0) G.sfx('talk'); } return talkN >= talkText.length; },
  talkFull() { talkN = talkText.length; $('#talk p').textContent = talkText; },
};
G.label = (k, after = '', before = 'Bấm') => `${before} <em>${{ guard: 'Đỡ', dash: 'Né', atk: 'Đánh' }[k]}${B.contains('touch') ? '' : ` (${{ guard: 'K', dash: 'L', atk: 'J' }[k]})`}</em> ${after}`;
const padB = Object.fromEntries($$('#pad button').map(b => [b.dataset.k, b]));
function drawHud() {
  G.w.f.forEach((f, s) => {
    const k = 'scaleX(' + Math.max(0, f.hp / f.hpMax).toFixed(3) + ')'; css(hud.hp[s], 'transform', k, 'h' + s); css(hud.lag[s], 'transform', k, 'l' + s);
    if (last['n' + s] !== f.name) hud.nm[s].textContent = last['n' + s] = f.name;
    pips[s].forEach((u, i) => css(u, '--v', Math.max(0, Math.min(1, f.sta - i)).toFixed(2), 's' + s + i));
    const ok = f.breakCd <= 0; if (last['b' + s] !== ok) { last['b' + s] = ok; hud.brk[s].classList.toggle('ok', ok); }
  });
  const a = G.w.f[0]; css(hud.pos, 'transform', `scaleX(${(G.w.f[1].posture / 100).toFixed(2)})`, 'pos');
  for (const s of ['s1', 's2', 's3']) css(padB[s], '--c', (a.cd[s] / MOVES[s].cd).toFixed(2), 'c' + s);
  css(padB.ult, '--q', (a.qi / 100).toFixed(2), 'q'); const r = a.qi >= 100; if (last.r !== r) { last.r = r; padB.ult.classList.toggle('ready', r); }
  if (last.fl !== flashA) $('#flash').style.opacity = last.fl = flashA;
}

// Biểu tượng nút 12×12
const ICON = {
  atk: ['..........##', '.........#o#', '........#o#.', '.......#o#..', '......#o#...', '.#...#o#....', '.##.#o#.....', '..###o......', '...###......', '..####......', '.##..##.....', '##..........'],
  guard: ['.##########.', '.#oo##ooo##.', '.#oo##oo###.', '.#oo##oo###.', '.##########.', '.##########.', '.#oo##oo###.', '..#o##o###..', '..#o##o###..', '...#####....', '....###.....', '.....#......'],
  dash: ['............', '......##....', '.......##...', '.oo#....##..', '.........##.', 'oooo######o#', 'oooo######o#', '.........##.', '.oo#....##..', '.......##...', '......##....', '............'],
  s1: ['....###.....', '......###...', '.......o##..', '........o##.', '........oo##', '........oo##', '........oo##', '........oo##', '........o##.', '.......o##..', '......###...', '....###.....'],
  s2: ['...#####....', '..##...##...', '.##.....##..', '.#..ooo..#..', '.#.oo.oo.##.', '.#.o...o..#.', '.#.o.o.o..#.', '.#.ooo.o..#.', '.##...oo.##.', '..##.oo..#..', '...#....##..', '....#####...'],
  s3: ['.....##.....', '.....o#.....', '.....o#.....', '.....o#.....', '.....o#.....', '.....o#.....', '...######...', '.....##.....', '.#...##...#.', '..#......#..', '...######...', '............'],
  ult: ['.....#......', '.....#....#.', '.#...o...#..', '..#..o..#...', '...#.o.#....', '....ooo.....', '#ooooooooo##', '....ooo.....', '...#.o.#....', '..#..o..#...', '.#...o...#..', '.....#......'],
};
for (const k in ICON) { const c = padB[k].querySelector('canvas').getContext('2d'); ICON[k].forEach((r, y) => [...r].forEach((q, x) => { if (q !== '.') { c.fillStyle = q === 'o' ? '#ffffff' : k === 'ult' ? '#ffc65c' : k === 's1' || k === 's2' ? '#7cc8ff' : k === 's3' ? '#ff8a78' : '#f3cfa8'; c.fillRect(x, y, 1, 1); } })); }

// ---------- Màn hình và chế độ ----------
function setup(mode) {
  const a = makeFighter(FIGHTERS.hero, -70, 20, 0), b = makeFighter(FIGHTERS.rival, 70, -10, Math.PI);
  G.w = new World(a, b, Math.random() * 1e9 | 0); G.actors = [new Actor(a, 'hero'), new Actor(b, 'rival')]; G.w.live = mode === 'menu'; G.extras = []; G.ai = G.ai0 = null; G.focus = null; G.slowmo = 1; G.skip = false; G.mood = 'dusk'; G.rage = false; G.mode = mode; G.shake = 0;
  fx.clear(); ghosts.length = 0; ui.hint(null); ui.talk(null); ui.boss(false); ui.cine(false); $('#big').classList.remove('on'); $('#toast').classList.remove('on'); $('#combo').classList.remove('on'); comboT = 0;
  B.toggle('menu', mode === 'menu'); B.toggle('train', mode === 'train'); input.reset(); input.enabled = mode !== 'menu'; closePanel(); acc = 0;
}
function menu() {
  setup('menu'); audio.setMood(0); G.dir = (function* () { while (true) { G.ai0 = new AI(G.w, 0, 'hard'); G.ai = new AI(G.w, 1, 'hard'); while (!G.w.f.some(f => f.st === 'ko')) yield; for (let i = 0; i < 160; i++) yield; for (const f of G.w.f) { f.hp = f.hpMax; f.qi = 0; G.w.set(f, 'idle'); } } })(); G.cut();
}
let again = menu;
function start(mode, arg) { audio.unlock(); setup(mode); again = () => start(mode, arg); G.dir = mode === 'duel' ? duel(G, arg) : mode === 'train' ? train(G) : story(G, arg || 0); if (mode === 'story') G.cp = arg || 0; if (mode !== 'story') G.cut(); }
G.drill = m => { $$('#drill button').forEach(b => b.classList.toggle('sel', b.dataset.m === m)); G.ai = new AI(G.w, 1, opt.level, m); G.ai.wait = 40; };

let panelBack = null;
function panel(title, body, acts, back = null) { const p = $('#panel'); $('#panel h2').textContent = title; const b = $('#panel .body'); b.replaceChildren(); if (typeof body === 'string') { const q = document.createElement('p'); q.textContent = body; b.append(q); } else if (body) b.append(...[body].flat()); const A = $('#panel .acts'); A.replaceChildren(...acts.map(([t, fn], i) => { const x = document.createElement('button'); x.textContent = t; if (!i) x.className = 'main'; x.onclick = () => { G.sfx('ui'); fn(); }; return x; })); p.classList.add('on'); p.scrollTop = 0; panelBack = back; input.enabled = false; input.reset(); A.firstChild?.focus({ preventScroll: true }); opts(); }
function closePanel() { $('#panel').classList.remove('on'); panelBack = null; G.paused = false; input.enabled = G.mode !== 'menu'; }
const statList = a => { const d = document.createElement('dl'); d.className = 'stats'; for (const [k, v] of [['Parry', a.stats.parry], ['Né chuẩn', a.stats.dodge], ['Combo dài nhất', a.stats.maxCombo], ['Sát thương', a.stats.dmg]]) { const x = document.createElement('div'), t = document.createElement('dt'), n = document.createElement('dd'); t.textContent = k; n.textContent = v; x.append(t, n); d.append(x); } return d; };
G.result = (t, sub, a) => { const p = document.createElement('p'); p.textContent = sub; panel(t, [p, statList(a)], [[G.mode === 'story' ? 'Chơi lại chương' : 'Đấu lại', () => G.mode === 'story' ? start('story', 0) : again()], ['Về màn hình chính', menu]]); };
G.lost = cp => panel('Bạn gục ngã', 'Chơi lại từ đoạn vừa rồi, hoặc vào Tập chiêu để quen nhịp parry.', [['Thử lại đoạn này', () => start('story', cp)], ['Tập chiêu', () => start('train')], ['Về màn hình chính', menu]]);
const helpBody = () => [...$('#helpT').content.cloneNode(true).childNodes];
function help(back) { panel('Cách chơi', helpBody(), [['Đã hiểu', back]], back); }
function pauseGame() { if (G.mode === 'menu' || $('#panel').classList.contains('on')) return; G.paused = true; panel('Tạm dừng', null, [['Tiếp tục', closePanel], ['Chơi lại từ đầu', () => G.mode === 'story' ? start('story', 0) : again()], ['Cách chơi', () => help(() => { closePanel(); pauseGame(); })], ['Về màn hình chính', menu]], closePanel); }
function opts() { const o = k => $(`.opts [data-o=${k}]`); o('sound').textContent = 'Âm thanh: ' + (opt.sound ? 'bật' : 'tắt'); o('view').textContent = 'Góc nhìn: ' + (opt.low ? 'thấp' : 'từ trên'); o('calm').textContent = 'Rung, chớp: ' + (opt.calm ? 'ít' : 'đủ'); o('full').textContent = document.fullscreenElement ? 'Thu nhỏ' : 'Toàn màn hình'; o('full').hidden = !document.fullscreenEnabled; }
$('.opts').onclick = async e => {
  const k = e.target.dataset.o; if (!k) return; audio.unlock();
  if (k === 'sound') { opt.sound = !opt.sound; audio.setSound(opt.sound); store.set('sound', opt.sound); }
  if (k === 'view') { opt.low = !opt.low; G.view = opt.low ? VIEW.low : VIEW.top; store.set('low', opt.low); fx.scars = []; }
  if (k === 'calm') { opt.calm = !opt.calm; store.set('calm', opt.calm); }
  if (k === 'full') try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen(); await screen.orientation?.lock?.('landscape'); } } catch {}
  opts();
};
$('#title').onclick = e => { const b = e.target.closest('button'); if (!b) return; audio.unlock(); if (b.dataset.l) { opt.level = b.dataset.l; store.set('level', opt.level); level(); } const g = b.dataset.go; if (g === 'duel') start('duel', opt.level); if (g === 'story') start('story', 0); if (g === 'train') start('train'); if (g === 'help') help(closePanel); };
const level = () => $$('#level button').forEach(b => { b.classList.toggle('sel', b.dataset.l === opt.level); b.setAttribute('aria-pressed', b.dataset.l === opt.level); }); level();
$('#drill').onclick = e => { if (e.target.dataset.m) { G.drill(e.target.dataset.m); e.target.blur(); } };
$('#pause').onclick = pauseGame; $('#skip').onclick = () => { G.skip = true; };
$('#talk').addEventListener('pointerdown', () => { input.any = true; });
addEventListener('keydown', e => { if (e.code !== 'Escape') return; if (panelBack) panelBack(); else if (B.contains('canskip') && B.contains('cine')) G.skip = true; else pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseGame(); audio.pause(true); } else audio.pause(false); });
document.addEventListener('fullscreenchange', opts);
audio.setSound(opt.sound);

// ---------- Vòng lặp ----------
let acc = 0, prev = 0, clock = 0;
function tick() {
  frame++; const w = G.w;
  if (G.dir && G.dir.next().done) G.dir = null;
  if (G.w !== w) return;
  acc += G.slowmo * (w.slow > 0 && !w.cine ? .42 : 1);
  if (acc >= 1) {
    acc--; const none = {}, me = G.ai0 ? G.ai0.input() : w.live ? input.poll() : none, foe = G.ai && w.live ? G.ai.input() : none, stopped = w.stop > 0;
    w.step([me, foe]); for (const e of w.events.splice(0)) onEvent(e);
    if (!stopped) for (const ac of G.actors) { ac.update(); if (ac.f.st === 'dash' && ac.f.t % 4 === 1 || ac.f.move === 'ult' && ac.f.t % 3 === 1 && ac.f.t > 26 && ac.f.t < 42) ghost(ac, hot[lookOf(ac.f)]); if (ac.f.moving > .7 && frame % 14 === 0) fx.dust(ac.f.x, ac.f.y, 1, .4); }
    else for (const ac of G.actors) if (ac.flash > 0) ac.flash -= .5;
  }
  for (const ac of G.extras) ac.update();
  if (G.mood !== 'dusk' && frame % 5 === 0) fx.ember(cam.x + (Math.random() - .5) * W, cam.y + (Math.random() - .3) * H, 0, PAL.boss, .7); else if (frame % 26 === 0) fx.ember(cam.x + (Math.random() - .5) * W, cam.y + (Math.random() - .5) * H, 20, PAL.gold, .15);
  fx.update(); for (const g of ghosts) g.t++; while (ghosts[0]?.t >= 14) ghosts.shift();
  G.shake = G.shake < .4 ? 0 : G.shake * .86; cam.punch *= .86; flashA = Math.max(0, flashA - .06);
  if (comboT > 0 && --comboT === 0) $('#combo').classList.remove('on');
  const t = camTarget(), k = G.focus?.k ?? .09; cam.x += (t.x - cam.x) * k; cam.y += (t.y - cam.y) * k; cam.z += (t.z - cam.z) * k;
}
function loop(t) {
  requestAnimationFrame(loop); if (G.manual) return; clock += Math.min(100, t - prev); prev = t;
  if (G.paused || $('#panel').classList.contains('on') && G.mode !== 'menu') { clock = 0; return; }
  let n = 0; while (clock >= 16.4 && n++ < 4) { clock -= 16.667; tick(); } if (n > 3) clock = 0; if (n) { render(); drawHud(); }
}
G.tick = tick; G.render = () => { render(); drawHud(); }; G.start = start; G.menu = menu;
menu(); requestAnimationFrame(loop);
