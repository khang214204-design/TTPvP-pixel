// Kịch bản các chế độ, viết dạng generator: mỗi yield là một khung hình.
// Cắt cảnh và điều khiển dùng chung một thế giới, nên chuyển qua lại không cần tải cảnh.
import { FIGHTERS, MOVES, WEAPONS } from './moves.js';
import { freshBuff, makeFighter, opening } from './sim.js';
import { BOSS_LOOKS, DOLL_LOOK, NPC } from './look.js';
import { PATHS, RACES, fighterDef, pathOf, randomChar } from './chars.js';
import { MAPS } from './maps.js';
import { AI, LEVELS } from './ai.js';
import { PAL } from './fx.js';
import { CHAT, FOLK, NO_FIGHT, WANDER, heading, regionOf, roadsOf } from './world.js';
import { CROSS, KARMA_WORD, ORIGINS, RACE_WORD, TRIALS, WEAPON_WORD } from './origins.js';

const face = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
export const puppet = (G, f, anim = 'calm') => { G.w.set(f, 'puppet'); f.anim = anim; f.vx = f.vy = 0; f.z = 0; };
export const free = (G, f) => { G.w.set(f, 'idle'); f.inv = 20; };
function heal(f, keepQi) { Object.assign(f, { hp: f.hpMax, sta: 5, inv: 0, taken: 0, posture: 0, breakCd: 0, z: 0, vx: 0, vy: 0, cd: {}, buff: freshBuff()}); if (!keepQi) f.qi = 0; opening(f); }
export function cine(G, on) { G.w.live = !on; G.ui.cine(on, G.mode === 'story'); if (on) { G.input.reset(); G.w.clearAir(); } else { G.skip = false; G.input.reset(); G.focus = null; } }

export function* wait(G, n) { for (let i = 0; i < n && !G.skip; i++) yield; }
function* walk(G, f, x, y, sp = 1.1, look = null) {
  f.anim = 'walk'; let n = 0;
  while (!G.skip && n++ < 600) {
    const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy); if (d < sp) break;
    f.x += dx / d * sp; f.y += dy / d * sp; const a = look ?? Math.atan2(dy, dx); f.a += Math.atan2(Math.sin(a - f.a), Math.cos(a - f.a)) * .2; yield;
  }
  f.x = x; f.y = y; f.anim = 'calm';
}
function* say(G, who, text) {
  if (G.skip) return; G.ui.talk(who, text.replaceAll('{name}', G.me.name)); let n = 0; G.input.takeAny();
  while (!G.skip) { n++; const done = G.ui.talkStep(); if (G.input.takeAny() && n > 6) { if (done) break; G.ui.talkFull(); } if (done && n > 120 + text.length * 6) break; yield; }
  G.ui.talk(null);
}
// Hội thoại nhiều người. cast: khoá -> đấu sĩ đang đứng trên map, để máy quay hướng tới người nói
function* talk(G, lines, cast) {
  const me = G.w.f[0]; for (const [k, text] of lines) {
    if (G.skip) return; const f = k === 'me' ? me : cast[k], who = k === 'me' ? G.speaker(G.me, 'h') : f?.who || { name: '' };
    if (f && !f.gone) G.focus = { x: f.x, y: f.y - (f.def.heavy ? 24 : 6), z: 1.55, k: .07 }; yield* say(G, who, text);
  }
}
function* choose(G, who, text, opts) {
  G.skip = false; G.ui.cine(true); G.ui.talk(who, text); G.ui.choices(opts); while (G.ui.chosen === null) { G.ui.talkStep(); yield; }
  const i = G.ui.chosen; G.ui.talk(null); return i;
}
// Màn đen có tên nơi đến, map được dựng phía sau
export function* travel(G, id, title, sub) {
  G.ui.cine(true); G.w.live = false; G.ui.veil(title, sub); for (let i = 0; i < 14; i++) yield; G.load(id); for (let i = 0; i < 70; i++) yield; G.ui.veil(null);
}
// Đi dạo tự do, tới gần người hoặc vật thì bấm Đánh để nói chuyện. Xong khi các chỗ bắt buộc đã xem.
function* explore(G, goal, spots, cast, endless = false) {
  const w = G.w, a = w.f[0]; G.spots = spots; w.peace = true; G.ui.peace(true); w.f[1].gone = true; puppet(G, w.f[1]);
  const left = () => spots.filter(q => q.must && !q.done).length, show = () => G.ui.goal(endless ? goal : `${goal} (${spots.filter(q => q.must && q.done).length}/${spots.filter(q => q.must).length})`);
  show(); free(G, a); cine(G, false); let near = null, just = null;   // just: vừa nói xong, phải đi ra rồi quay lại mới nói tiếp
  while (endless || left()) {
    const q = spots.map(s => [Math.hypot(s.x - a.x, s.y - a.y), s]).sort((x, y) => x[0] - y[0])[0], at = q[0] < 48 ? q[1] : null, hit = at === just ? null : at; if (at !== just) just = null;
    for (const s of spots) if (s.f) { const d = Math.hypot(s.x - a.x, s.y - a.y); if (d < 20 && d > 0) { a.x = s.x + (a.x - s.x) / d * 20; a.y = s.y + (a.y - s.y) / d * 20; } if (d < 90) s.f.a += Math.atan2(Math.sin(face(s.f, a) - s.f.a), Math.cos(face(s.f, a) - s.f.a)) * .08; }
    if (hit !== near) { near = hit; G.ui.hint(near && G.label('atk', near.f ? 'để nói chuyện với ' + near.name : near.go ? `để đi tới ${near.name}` : `để xem ${near.name}`), 'atk'); }
    if (near && G.input.edge.atk) {
      G.input.reset(); G.ui.hint(null); cine(G, true); puppet(G, a); a.a = Math.atan2(near.y - a.y, near.x - a.x); G.sfx('ui');
      if (near.act) { if (yield* near.act(near)) return near; w.peace = true; G.ui.peace(true); }
      yield* talk(G, near.lines || [], cast); if (near.gain && !near.done) { a.qi = Math.min(100, a.qi + 60); G.sfx('perfect'); G.fx.ring(a.x, a.y, 14, 34, 8, 4, PAL.gold, 18); G.ui.toast(near.gain + ', kiếm ý +60', '#ffc65c'); }
      near.done = !endless; just = near; near = null; show(); free(G, a); cine(G, false);
    }
    yield;
  }
  G.ui.hint(null); G.ui.goal(null); G.spots = []; w.peace = false; G.ui.peace(false); cine(G, true); puppet(G, a);
}
// Người ngoài cuộc chạy dạt ra mép sân
function* scatter(G, skip = []) {
  const l = G.extras.map(q => q.f).filter(f => !skip.includes(f) && !f.gone && Math.hypot(f.x, f.y) < G.stage.R - 24); if (!l.length) return;
  for (const f of l) { const d = Math.hypot(f.x, f.y) || 1; f.to = [f.x / d * (G.stage.R - 10), f.y / d * (G.stage.R - 10)]; f.anim = 'dash'; f.a = Math.atan2(f.y, f.x); }
  for (let i = 0; i < 34 && !G.skip; i++) { for (const f of l) { f.x += (f.to[0] - f.x) * .11; f.y += (f.to[1] - f.y) * .11; } yield; }
  for (const f of l) { [f.x, f.y] = f.to; f.anim = 'calm'; f.a += Math.PI; }
}
const spot = (G, a, d) => { let x = a.x + (a.x > 0 ? -d : d), y = a.y * .6; const r = Math.hypot(x, y), m = G.stage.R - 34; if (r > m) { x *= m / r; y *= m / r; } return [x, y]; };
const mkBoss = (G, def, x, y, z = 0) => { const b = G.setFoe(makeFighter(def, x, y, 0), BOSS_LOOKS[def.id]); b.who = { name: def.name, side: 'b' }; puppet(G, b); b.z = z; return b; };
// Boss rơi từ trên cao xuống
function* landing(G, b, title) {
  const w = G.w, a = w.f[0]; G.mood = 'boss'; G.shake = 9; G.sfx('ring'); G.focus = { x: b.x, y: b.y, z: 1.1, k: .08 };
  for (let i = 0; i < 26 && !G.skip; i++) { b.z = 300 * (1 - (i / 26) ** 2); yield; } b.z = 0;
  const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 90) { const q = face(b, a); a.x = b.x + Math.cos(q) * 95; a.y = b.y + Math.sin(q) * 95; }
  a.a = face(a, b); b.a = face(b, a); G.shake = 14; G.sfx('slam'); G.fx.scarCrater(b.x, b.y, 58, G.view.K); G.fx.ring(b.x, b.y, 2, 10, 120, 10, PAL.boss, 22); G.fx.dust(b.x, b.y, 34, 3.2);
  G.focus = { x: b.x, y: b.y - 20, z: 1.5, k: .1 }; b.anim = 'idle'; yield* wait(G, 50); G.ui.big(title); G.sfx('gong'); yield* wait(G, 80);
}
function begin(G, mood) { const [a, b] = G.w.f; free(G, a); free(G, b); a.inv = 0; a.a = face(a, b); b.a = face(b, a); cine(G, false); G.setMood(mood); G.ui.boss(!!b.def.heavy); }
function* fight(G, level, tick) {
  const [a, b] = G.w.f; G.ai = new AI(G.w, 1, level); G.ai.wait = 45;
  while (b.st !== 'ko') { if (a.st === 'ko') { G.ai = null; return false; } tick?.(); yield; } G.ai = null; return true;
}
// Đối thủ ra đòn trong lúc thời gian chậm lại, chờ người chơi phản ứng
function* qte(G, foe, move, key, text) {
  const w = G.w, me = w.f[0], p0 = me.stats.parry, hp = me.hp; G.focus = { x: (me.x + foe.x) / 2, y: (me.y + foe.y) / 2 - 8, z: 1.25, k: .1 }; w.start(foe, move); G.slowmo = .3; G.ui.hint(G.label(key, '', text), key); let n = 0;
  while (n++ < 420 && (foe.st === 'attack' || w.zones.length)) { if (me.stats.parry > p0 || me.hp < hp || me.st === 'dash' && n > 30 && !w.zones.some(z => z.t < z.z.delay)) break; if (me.st === 'dash') G.slowmo = .7; yield; }
  G.slowmo = 1; G.ui.hint(null); G.focus = null;
}
function* lose(G, cp) { G.ai = null; G.w.live = false; for (let i = 0; i < 130; i++) yield; G.lost(cp); }
// Đòn kết liễu: người chơi tự bấm, rồi thần thông của chính họ diễn nối tiếp
function* finisher(G) {
  const w = G.w, [a, b] = w.f; w.live = false; w.clearAir(); puppet(G, b, 'kneel'); puppet(G, a, 'idle'); a.a = face(a, b); w.slow = 0; b.hp = 1; b.buff = freshBuff();
  const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 60) { const q = face(b, a); a.x = b.x + Math.cos(q) * 62; a.y = b.y + Math.sin(q) * 62; a.a = face(a, b); }
  G.focus = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 10, z: 1.45, k: .08 }; G.setMood(0); G.input.reset(); G.ui.hint(G.label('atk', 'để kết liễu'), 'atk');
  for (let i = 0; i < 360; i++) { if (i > 15 && G.input.edge.atk) break; yield; }
  G.ui.hint(null); G.input.reset(); G.ui.cine(true); a.anim = 'iai'; b.floor = 0; w.beginUlt(a, b, { dmg: 999, kind: 'red', stun: 40, ult: a.slots.ult }); G.focus = null;
  while (w.cine) yield;
  G.mood = 'day'; G.rage = false; for (let i = 0; i < 60; i++) yield;
  for (let i = 0; i < 90; i++) G.fx.ember(b.x + (Math.random() - .5) * 90, b.y + (Math.random() - .5) * 30, Math.random() * 30, PAL.boss, 1.1);
  G.fx.dust(b.x, b.y, 22, 1.8); G.sfx('perfect'); b.gone = true; for (let i = 0; i < 50; i++) yield;
  puppet(G, a); G.skip = false; G.ui.boss(false);
}
// Xong một phần cốt truyện: lần đầu được tu vi nhiều, chơi lại được ít
const save = (G, stage) => { const c = G.me, first = c.stage < stage; if (first) c.stage = stage; G.earn(first ? 100 : 20); G.roster.save(c); };
const storyLevel = G => G.opt.level;
const easier = l => l === 'hard' ? 'normal' : 'easy';

// ---------- Đấu 1v1, thắng 2 hiệp ----------
export function* duel(G, { level, map }) {
  const w = G.w, [a, b] = w.f, wins = [0, 0]; G.ui.pips(wins, 2); G.ui.veil(MAPS[map].name, `${a.name} đấu ${b.name}`); for (let i = 0; i < 60; i++) yield; G.ui.veil(null);
  for (let round = 1; ; round++) {
    cine(G, true); G.skip = false; for (const f of w.f) heal(f, round > 1);
    Object.assign(a, { x: -95, y: 26, a: 0 }); Object.assign(b, { x: 95, y: -8, a: Math.PI }); puppet(G, a); puppet(G, b); w.cine = null; w.slow = 0;
    if (round === 1) {
      G.focus = { x: b.x, y: b.y, z: 1.5 }; G.cut(); yield* wait(G, 45);
      G.focus = { x: a.x, y: a.y, z: 1.5 }; yield* wait(G, 50);
    }
    G.focus = { x: 0, y: 6, z: 1.1 }; a.anim = b.anim = 'salute'; yield* wait(G, 40); a.anim = b.anim = 'idle';
    G.ui.big('Hiệp ' + round); G.sfx('gong'); yield* wait(G, 50);
    begin(G, 1); G.ui.toast('Đấu!'); yield* fight(G, level);
    w.live = false; const win = b.st === 'ko' ? 0 : 1; wins[win]++;
    for (let i = 0; i < 60; i++) yield;
    G.ui.pips(wins, 2); G.ui.big(win ? 'Gục ngã' : 'Hạ gục'); G.focus = { x: w.f[win].x, y: w.f[win].y, z: 1.4 };
    for (let i = 0; i < 100; i++) yield;
    if (wins[win] === 2) G.earn(win ? 20 : { easy: 35, normal: 50, hard: 70 }[level]);
    if (wins[win] === 2) return G.result(win === 0 ? 'Bạn thắng' : 'Bạn thua', `${LEVELS[level].name} · ${b.name} · ${wins[0]} – ${wins[1]}`, a);
  }
}

// ---------- Tập chiêu ----------
export function* train(G) {
  const w = G.w, [a, b] = w.f; b.name = 'Bạn tập'; a.immortal = b.immortal = true;
  Object.assign(a, { x: -60, y: 10, a: 0 }); Object.assign(b, { x: 60, y: -6, a: Math.PI }); begin(G, 0); G.cut(); G.drill('idle');
  while (true) {
    for (const f of w.f) if (f.st === 'idle' && f.hp < f.hpMax && f.t > 50) f.hp = Math.min(f.hpMax, f.hp + 14);
    a.qi = Math.min(100, a.qi + .25); a.sta = Math.min(5, a.sta + .004); yield;
  }
}

// ---------- Dạo thế giới ----------
// Mỗi map nhỏ có lối đi ở mép, dẫn sang các map kề bên theo đúng hướng trên bản đồ lớn
export function* roam(G, { map: id, from }) {
  const w = G.w, a = w.f[0], ghost = w.f[1], shade = G.actors[1]; let at = from; G.setMood(0);
  while (true) {
    ghost.gone = true; puppet(G, a); puppet(G, ghost); yield* travel(G, id, MAPS[id].name, regionOf(id).name); cine(G, true);
    G.extras = []; G.me.at = id; G.roster.save(G.me); G.here = id; const R = G.stage.R, cast = {}, gate = t => { const q = heading(id, t); return [Math.cos(q) * (R - 16), Math.sin(q) * (R - 16)]; };
    let leave = null; const spots = roadsOf(id).map(t => { const [x, y] = gate(t); return { x, y, h: 34, name: MAPS[t].name, go: t, *act() { leave = t; return true; } }; });
    // Tỉ thí ngay tại chỗ, đánh xong lại nói chuyện tiếp
    const spar = f => function* () {
      yield* talk(G, [[f.key, f.word()]], cast); if (f.key === 'hangRong') { G.skip = false; if (yield* choose(G, f.who, G.me.path ? 'Muốn đổi đường tu à?' : 'Chọn đường tu chưa?', ['Để ta xem bảy tấm biển', 'Để khi khác'])) { G.skip = false; return; } G.cultivate(() => G.start('roam', { map: 'ngaBay' })); while (true) yield; } if (NO_FIGHT.includes(f.key)) return; G.skip = false;
      if (yield* choose(G, f.who, 'Thử sức một trận chứ?', ['Xin tỉ thí', 'Để khi khác'])) { G.skip = false; return; }
      const back = [f.x, f.y], q = face(a, f); w.peace = false; G.ui.peace(false); G.ui.goal(null); G.setFoe(f); f.x = a.x + Math.cos(q) * 90; f.y = a.y + Math.sin(q) * 90; w.bound(f); heal(a); heal(f); a.floor = f.floor = 1; a.anim = f.anim = 'salute'; a.a = q; f.a = q + Math.PI;
      G.focus = { x: (a.x + f.x) / 2, y: (a.y + f.y) / 2, z: 1.2, k: .08 }; yield* wait(G, 50); begin(G, 1); G.ui.toast('Đấu!'); const win = yield* fight(G, G.opt.level); w.live = false; for (let i = 0; i < 80; i++) yield; G.setMood(0);
      cine(G, true); for (const p of [a, f]) puppet(G, p, p.hp <= 1 ? 'kneel' : 'calm'); yield* wait(G, 30); yield* say(G, f.who, win ? 'Hay. Ta nhận thua, lần sau gặp lại.' : 'Đứng dậy đi. Ngươi còn tiến xa được.'); G.skip = false;
      G.earn(win ? 30 : 10); heal(a); heal(f); puppet(G, f); [f.x, f.y] = back; f.ac.still = true; G.extras.push(f.ac); w.f[1] = ghost; G.actors[1] = shade;
    };
    const place = i => { const q = -2.2 + i * 1.5, r = 82 + i * 18; return [Math.cos(q) * r, Math.sin(q) * r]; };
    const add = (f, i) => { cast[f.key] = f; spots.push({ f, x: f.x, y: f.y, name: f.name, act: spar(f) }); };
    FOLK[id].forEach((key, i) => { const f = G.addNpc(G.match(key), ...place(i)); f.key = key; f.word = () => CHAT[key][Math.random() * CHAT[key].length | 0]; add(f, i); });
    for (let i = 0; i < 2; i++) { const f = G.addNpc(randomChar(Math.random, G.me.realm), ...place(FOLK[id].length + i)); f.key = 'w' + i; f.word = () => WANDER[Math.random() * WANDER.length | 0]; add(f, i); }
    if (at) { const [x, y] = gate(at); Object.assign(a, { x: x * .74, y: y * .74, a: Math.atan2(-y, -x) }); } else Object.assign(a, { x: 0, y: 40, a: -Math.PI / 2 }); G.cut();
    G.glow = spots.filter(q => q.go); yield* explore(G, `${MAPS[id].name}, ${regionOf(id).name}`, spots, cast, true); G.glow = []; at = id; id = leave;
  }
}

// ---------- Khởi đầu theo tộc ----------
function* origin(G, from = 0) {
  const w = G.w, a = w.f[0], O = ORIGINS[G.me.race], map = MAPS[RACES[G.me.race].map], cast = {}, lv = easier(storyLevel(G)); G.setMood(0);
  w.f[1].gone = true; puppet(G, a); puppet(G, w.f[1]); yield* travel(G, map.id, map.name, 'Khởi đầu của ' + G.me.name); cine(G, true);
  for (const n of O.npcs) cast[n.key] = G.addNpc(n.key, n.x, n.y);
  let [x, y] = O.start; Object.assign(a, { x, y, a: -.6 });
  if (from < 1) {
    G.focus = { x: 0, y: -190, z: 1 }; G.cut(); G.focus = { x, y: y - 10, z: 1.3, k: .018 }; yield* wait(G, 40);
    for (const t of O.intro) yield* say(G, { name: '' }, t);
    G.focus = { x, y, z: 1.6, k: .06 }; yield* wait(G, 20); G.skip = false;
    const T = O.thing, spots = O.npcs.map(n => ({ f: cast[n.key], x: n.x, y: n.y, name: cast[n.key].name, lines: n.lines, must: true })); spots.push({ x: T.x, y: T.y, h: T.h, name: T.name, lines: T.lines, gain: T.gain });
    yield* explore(G, O.goal, spots, cast);
    const C = O.choice, f = cast[C.by]; G.focus = { x: f.x, y: f.y - 6, z: 1.5, k: .07 }; G.shake = 6; G.sfx('gong'); yield* wait(G, 25);
    const k = yield* choose(G, f.who, C.ask, C.opts); G.me.karma = k; G.roster.save(G.me); yield* talk(G, C.reply[k], cast); G.skip = false; G.arm('Chọn vũ khí để đánh'); yield;
    // Kẻ địch đầu tiên
    const [fx, fy] = spot(G, a, 125), foe = cast[O.foe.key] = G.addNpc(O.foe.key, fx * 1.5, fy - 90); yield* scatter(G, [foe]);
    G.focus = { x: fx, y: fy, z: 1.3, k: .06 }; yield* walk(G, foe, fx, fy, 2); foe.a = face(foe, a); a.a = face(a, foe); yield* talk(G, O.foe.lines, cast);
    G.setFoe(foe); foe.hp = foe.hpMax = 560; foe.floor = 1; heal(a, true); begin(G, 1); if (Math.hypot(a.x - foe.x, a.y - foe.y) > 76) { const q = face(a, foe); foe.x = a.x + Math.cos(q) * 70; foe.y = a.y + Math.sin(q) * 70; }
    yield* qte(G, foe, 'tramNguyet', 'guard', 'Vòng xanh khép lại thì bấm'); if (!(yield* fight(G, lv))) return yield* lose(G, 0);
    w.live = false; for (let i = 0; i < 60; i++) yield; cine(G, true); puppet(G, foe, 'kneel'); puppet(G, a); a.a = face(a, foe);
  } else { cast[O.foe.key] = G.setFoe(G.addNpc(O.foe.key, 60, -40)); puppet(G, w.f[1], 'kneel'); Object.assign(a, { x: -40, y: 30 }); G.cut(); yield* scatter(G, [w.f[1]]); }
  // Boss của map
  const foe = w.f[1]; yield* talk(G, O.bossIn.filter(l => l[0] !== 'boss'), cast);
  G.extras.push(foe.ac); const [bx, by] = spot(G, a, 105), b = cast.boss = mkBoss(G, O.boss, bx, by, 300); foe.st = 'puppet'; yield* scatter(G); foe.anim = 'kneel';
  yield* landing(G, b, O.boss.name); yield* talk(G, O.bossIn.filter(l => l[0] === 'boss'), cast);
  heal(a, true); if (G.me.karma === 0) { a.buff.shield = 140; a.buff.shieldT = 1200; } else if (G.me.karma === 1) a.qi = 100; b.floor = 1;
  { const q = face(b, a); a.x = b.x + Math.cos(q) * 78; a.y = b.y + Math.sin(q) * 78; w.bound(a); } begin(G, 2); if (G.me.karma !== null) G.ui.toast(G.me.karma ? 'Quyết đoán: đầy kiếm ý' : 'Được che chở: có khiên', '#ffc65c');
  yield* qte(G, b, 'b2', 'dash', 'Vòng đỏ không đỡ được, bấm'); let raged = false;
  if (!(yield* fight(G, lv, () => { if (!raged && b.hp < b.hpMax * .45) { raged = true; G.ai.phase = 2; b.boost = 1.2; G.mood = 'rage'; G.shake = 12; G.sfx('ring'); G.ui.toast(O.boss.name + ' nổi giận', '#ff9a80'); } }))) return yield* lose(G, 1);
  yield* finisher(G);
  let i = 0; for (const n of O.npcs) { const f = cast[n.key], q = -1.2 + i++ * .9; f.anim = 'calm'; f.x = a.x + Math.cos(q) * 54; f.y = a.y + Math.sin(q) * 54; const d = Math.hypot(f.x, f.y), m = G.stage.R - 16; if (d > m) { f.x *= m / d; f.y *= m / d; } f.a = face(f, a); f.ac.px = f.x; f.ac.py = f.y; }
  G.focus = { x: a.x, y: a.y - 20, z: 1.4, k: .06 }; yield* wait(G, 40); yield* talk(G, O.end, cast); G.skip = false; const p = PATHS[G.me.path];
  yield* say(G, { name: '' }, p ? `Từ ${map.name}, bạn đi về phía ${p.sect}.` : `Từ ${map.name}, con đường mòn dẫn bạn tới một ngã bảy giữa đồng.`); save(G, 1);
  G.result('Hết phần khởi đầu', p ? `Tiếp theo: thí luyện ${p.name.toLowerCase()} ở ${MAPS[p.map].name}.` : 'Tiếp theo: Ngã Bảy, nơi bạn tự chọn đường tu.', a, [[p ? 'Tới nơi thí luyện' : 'Tới Ngã Bảy', () => G.play('trial')], ['Chơi lại', () => G.play('origin')]]);
}

// ---------- Ngã Bảy: tự chọn kiểu tu, linh căn, vũ khí và chiêu ----------
function* crossroads(G, from) {
  const w = G.w, a = w.f[0], cast = {}; G.setMood(0); w.f[1].gone = true; puppet(G, a); puppet(G, w.f[1]);
  yield* travel(G, 'ngaBay', 'Ngã Bảy', from < 0 ? 'Đường đã chọn' : 'Vân Trung Châu'); cine(G, true); const n = cast.hangRong = G.addNpc('hangRong', 62, -74);
  if (from < 0) { Object.assign(a, { x: 24, y: -36 }); a.a = face(a, n); n.a = face(n, a); G.cut(); yield* talk(G, CROSS.after, cast); G.skip = false; return; }
  Object.assign(a, { x: -40, y: 170, a: -Math.PI / 2 }); G.focus = { x: 0, y: -90, z: 1 }; G.cut(); yield* wait(G, 50); G.focus = { x: 20, y: -30, z: 1.2, k: .035 }; yield* walk(G, a, 24, -36, 1.7); a.a = face(a, n); n.a = face(n, a);
  yield* talk(G, CROSS.before, cast); G.skip = false; G.cultivate(() => G.play('trial', -1)); while (true) yield;
}

// ---------- Thí luyện theo kiểu tu ----------
function* trial(G, from = 0) {
  if (from < 0 || !PATHS[G.me.path]) yield* crossroads(G, from); G.extras = [];
  const w = G.w, a = w.f[0], p = PATHS[G.me.path], T = TRIALS[G.me.path], map = MAPS[p.map], cast = {}, lv = storyLevel(G); G.setMood(0);
  w.f[1].gone = true; puppet(G, a); puppet(G, w.f[1]); yield* travel(G, map.id, map.name, p.sect); cine(G, true); const m = cast[T.by] = G.addNpc(T.by, 26, -52), M = t => [T.by, t]; Object.assign(a, { x: -50, y: 150, a: -Math.PI / 2 });
  if (from < 1) {
    G.focus = { x: 26, y: -60, z: 1.2 }; G.cut(); yield* wait(G, 30); G.focus = { x: -8, y: 0, z: 1.25, k: .04 }; yield* walk(G, a, -34, 6, 1.4); a.a = face(a, m); m.a = face(m, a);
    yield* talk(G, [...T.greet.map(M), M(RACE_WORD[G.me.race]), M(WEAPON_WORD[a.weapon]), ...(G.me.karma === null ? [] : [M(KARMA_WORD[G.me.karma])]), ['me', 'Vậy bắt đầu đi.']], cast); G.skip = false;
    // Dạy từng chiêu trên cọc gỗ
    m.anim = 'dash'; G.focus = { x: 0, y: 0, z: 1.2, k: .06 }; for (let i = 0; i < 34; i++) { m.x += (0 - m.x) * .1; m.y += (-150 - m.y) * .1; yield; } m.anim = 'calm'; m.a = Math.PI / 2;
    const def = { ...fighterDef(NPC.tichNhan), name: 'Cọc gỗ', el: null }, d = G.setFoe(makeFighter(def, 58, 0, Math.PI), DOLL_LOOK), keep = { ...a.slots }; d.immortal = true; G.fx.dust(58, 0, 14, 1.8); G.sfx('doll'); Object.assign(a, { x: -46, y: 6 }); begin(G, 0);
    const steps = [...p.skills.map((id, i) => ['s' + (3 + i), id, T.skills[i]]), ['ult', p.ult, T.ult]];
    for (const [k, id, line] of steps) {
      a.slots[k] = id; a.cd = {}; if (k === 'ult') a.qi = 100; G.ui.goal(line); G.render(); G.ui.hint(G.label(k, `để dùng ${MOVES[id].name}`), k); let ok = false;
      for (let n = 0; !ok; n++) { if (a.move === id && a.t > 3) ok = true; if (k === 'ult') a.qi = 100; a.hp = a.hpMax; d.hp = d.hpMax; yield; }
      G.ui.hint(null); for (let i = 0; i < (k === 'ult' ? 190 : 130) || w.cine; i++) { d.hp = d.hpMax; yield; }
    }
    G.ui.goal(null); Object.assign(a.slots, keep); cine(G, true); puppet(G, a); d.gone = true; G.fx.dust(d.x, d.y, 14, 1.8); G.sfx('doll');
    yield* walk(G, m, a.x + 70, a.y - 6, 2.4); yield* talk(G, [M('Dùng được rồi. Giờ dùng lên ta. Bộ chiêu ngươi chọn lúc nào cũng đổi được trong Tạm dừng.')], cast); G.skip = false;
  } else { Object.assign(a, { x: -40, y: 10 }); Object.assign(m, { x: 40, y: -4 }); G.cut(); }
  G.setFoe(m); m.a = face(m, a); heal(a); heal(m); m.hp = m.hpMax = 850; m.floor = 1; a.anim = m.anim = 'salute'; G.focus = { x: (a.x + m.x) / 2, y: a.y, z: 1.2, k: .08 }; yield* wait(G, 45); G.ui.big('Thí luyện'); G.sfx('gong'); yield* wait(G, 60);
  begin(G, 1); if (!(yield* fight(G, lv))) return yield* lose(G, 1);
  w.live = false; for (let i = 0; i < 70; i++) yield; cine(G, true); puppet(G, m, 'kneel'); puppet(G, a); a.a = face(a, m); yield* wait(G, 40); m.anim = 'calm'; m.a = face(m, a); yield* talk(G, T.pass.map(M), cast);
  if (!G.skip) yield* say(G, m.who, 'Xuống núi ghé Vấn Kiếm Đài một chuyến. Có người tên Tịch Nhan đang đợi đối thủ, đợi ba năm rồi.'); G.skip = false; save(G, 2);
  G.result('Nhập môn', `${G.me.name} giờ là người của ${p.sect}. Tiếp theo: Chương 1, Kiếm ước.`, a, [['Tới Vấn Kiếm Đài', () => G.play('ch1')], ['Chơi lại', () => G.play('trial')]]);
}

// ---------- Chương 1 ----------
function* ch1(G, from = 0) {
  const w = G.w, a = w.f[0], lv = storyLevel(G), cast = {}; G.setMood(0); w.f[1].gone = true; puppet(G, a); puppet(G, w.f[1]);
  yield* travel(G, 'vanKiem', 'Vấn Kiếm Đài', 'Chương 1: Kiếm ước'); cine(G, true); const r = cast.r = G.addNpc('tichNhan', 24, -70, -Math.PI / 2), p = pathOf(G.me); let b = G.setFoe(r); G.extras = [];
  if (from < 1) {
    heal(a); heal(b); b.hp = b.hpMax = 760; b.floor = 1; Object.assign(a, { x: -60, y: 190, a: -Math.PI / 2 });
    G.focus = { x: 60, y: -260, z: 1 }; G.cut(); yield* wait(G, 20); G.focus = { x: 24, y: -70, z: 1.25, k: .02 }; yield* wait(G, 110);
    G.focus = { x: -10, y: 40, z: 1.15, k: .03 }; yield* walk(G, a, -44, 34, 1.4); a.a = face(a, b); yield* wait(G, 14);
    yield* talk(G, [['r', 'Ba năm. Ta đợi một người đã hẹn lên đây so kiếm. Ngươi không phải người đó.']], cast); b.a = face(b, a);
    yield* talk(G, [['me', `${G.me.name}, ${p.sect}. Người đó sẽ không tới đâu.`], ['r', G.me.karma === 1 ? 'Ngươi nói chuyện chết chóc mà không chớp mắt. Cũng được.' : 'Ngươi báo tin buồn mà giọng nhẹ như sợ ta đau. Lạ thật.'], ['r', `${WEAPONS[a.weapon].name} à? Vậy ngươi trả kiếm ước thay hắn đi.`]], cast); G.skip = false;
    G.focus = { x: -10, y: -10, z: 1.25, k: .08 }; a.anim = b.anim = 'idle'; G.sfx('guard'); yield* wait(G, 14); G.skip = false;
    // Nhát mở màn: cảnh đang chiếu trở thành trận đấu, người chơi phải tự đỡ
    Object.assign(a, { x: -44, y: 34 }); Object.assign(b, { x: 22, y: -44 }); begin(G, 1);
    yield* qte(G, b, 'tramNguyet', 'guard', 'Vòng xanh khép lại thì bấm'); a.hp = Math.max(a.hp, a.hpMax * .9); if (!(yield* fight(G, lv))) return yield* lose(G, 0);
    w.live = false; yield* wait(G, 70);
  }
  if (from < 2) {
    cine(G, true); G.skip = false; G.setMood(0); if (from === 1) { heal(a); Object.assign(a, { x: -60, y: 30 }); Object.assign(b, { x: 20, y: -10 }); G.cut(); }
    puppet(G, a); puppet(G, b, 'kneel'); a.a = face(a, b); b.a = face(b, a); G.focus = { x: b.x, y: b.y, z: 1.6, k: .06 }; yield* wait(G, 40);
    yield* talk(G, [['r', 'Ta thua rồi. Đợi ba năm, hoá ra chỉ cần thua một trận là nhẹ người.'], ['me', 'Đứng dậy đi. Hắn có gửi lại một vò rượu.']], cast);
    G.shake = 9; G.sfx('ring'); G.mood = 'boss'; G.focus = { x: 0, y: -20, z: 1.05, k: .06 }; b.anim = 'idle'; yield* wait(G, 40); yield* talk(G, [['r', 'Phong ấn dưới đài vỡ rồi. Lùi lại!']], cast);
    G.extras = [r.ac]; r.ac.still = true; b = cast.b = mkBoss(G, FIGHTERS.boss, a.x * .4 + 30, a.y * .4 - 30, 300); yield* scatter(G); r.anim = 'kneel'; yield* landing(G, b, 'Huyết Giáp Khôi');
    heal(a, true); b.floor = Math.round(b.hpMax / 2); { const q = face(b, a); a.x = b.x + Math.cos(q) * 78; a.y = b.y + Math.sin(q) * 78; } begin(G, 2);
    yield* qte(G, b, 'b2', 'dash', 'Vòng đỏ không đỡ được, bấm'); a.hp = Math.max(a.hp, a.hpMax * .9); if (!(yield* fight(G, lv))) return yield* lose(G, 1);
    w.live = false; yield* wait(G, 20);
  } else { G.extras = [r.ac]; r.ac.still = true; Object.assign(r, { x: 190, y: -70, anim: 'kneel' }); b = cast.b = mkBoss(G, FIGHTERS.boss, 40, -30); heal(a); a.qi = 60; Object.assign(a, { x: -60, y: 40 }); G.mood = 'boss'; G.ui.boss(true); G.cut(); }
  // Nửa sau trận Boss
  cine(G, true); G.skip = false; puppet(G, b, 'kneel'); puppet(G, a, 'idle'); a.a = face(a, b); b.a = face(b, a); b.hp = Math.round(b.hpMax / 2); b.posture = 0;
  G.focus = { x: b.x, y: b.y - 25, z: 1.7, k: .08 }; yield* wait(G, 40); yield* talk(G, [['b', 'Kiếm... ý... Trả lại... cho ta...']], cast);
  G.mood = 'rage'; b.anim = 'idle'; G.shake = 12; G.sfx('ring'); G.rage = true;
  for (let i = 0; i < 4 && !G.skip; i++) { const q = i * 1.57 + .5; G.fx.bolt(b.x + Math.cos(q) * 70, b.y + Math.sin(q) * 70, PAL.red); G.sfx('bolt'); G.shake = 8; yield* wait(G, 13); }
  yield* talk(G, [['me', 'Vậy thì tự tới mà lấy.']], cast);
  a.hp = Math.min(a.hpMax, a.hp + 350); a.sta = 5; b.floor = 1; b.boost = 1.25; begin(G, 2); G.ui.toast('Huyết Giáp Khôi cuồng nộ', '#ff9a80'); let set = false;
  if (!(yield* fight(G, lv, () => { if (!set) { set = true; G.ai.phase = 2; } }))) return yield* lose(G, 2);
  yield* finisher(G); r.anim = 'calm'; { const q = face(a, r); G.focus = { x: (a.x + r.x) / 2, y: (a.y + r.y) / 2, z: 1.2, k: .05 }; r.ac.still = false; yield* walk(G, r, a.x + Math.cos(q) * 46, a.y + Math.sin(q) * 46, 1.6); a.a = face(a, r); r.a = face(r, a); }
  yield* talk(G, [['r', 'Nó gọi kiếm ý của ngươi là của nó. Dưới đài này còn chôn thứ gì nữa?'], ['me', 'Xuống đó rồi sẽ biết. Rượu để sau.']], cast); G.skip = false;
  G.ui.big('Hết chương 1'); yield* wait(G, 110); save(G, 3); G.result('Hết chương 1', 'Chương sau: đường xuống dưới Vấn Kiếm Đài.', a, [['Chơi lại chương', () => G.play('ch1')]]);
}

export const CHAPTERS = {
  origin: { title: c => 'Khởi đầu: ' + RACES[c.race].start, about: c => ORIGINS[c.race].about, run: origin },
  trial: { title: c => c.path ? 'Thí luyện: ' + MAPS[PATHS[c.path].map].name : 'Ngã Bảy: Bảy đường tu', about: c => !c.path ? 'Tự chọn kiểu tu, linh căn, vũ khí và chiêu, rồi đi thí luyện.' : `Học ba chiêu và thần thông của ${PATHS[c.path].name.toLowerCase()}, rồi đấu với người dạy.`, run: trial },
  ch1: { title: () => 'Chương 1: Kiếm ước', about: () => 'Vấn Kiếm Đài. Một người đợi ba năm, và thứ bị chôn bên dưới.', run: ch1 },
};
