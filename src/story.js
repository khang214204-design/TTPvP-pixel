// Kịch bản các chế độ, viết dạng generator: mỗi yield là một khung hình.
// Cắt cảnh và điều khiển dùng chung một thế giới, nên chuyển qua lại không cần tải cảnh.
import { FIGHTERS } from './moves.js';
import { makeFighter } from './sim.js';
import { Actor } from './rig.js';
import { AI, LEVELS } from './ai.js';
import { PAL } from './fx.js';

export function* wait(G, n) { for (let i = 0; i < n && !G.skip; i++) yield; }
function* walk(G, f, x, y, sp = 1.1, look = null) {
  f.anim = 'walk'; let n = 0;
  while (!G.skip && n++ < 600) {
    const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy); if (d < sp) break;
    f.x += dx / d * sp; f.y += dy / d * sp; const a = look ?? Math.atan2(dy, dx); f.a += Math.atan2(Math.sin(a - f.a), Math.cos(a - f.a)) * .2; yield;
  }
  f.x = x; f.y = y; f.anim = 'calm';
}
function* say(G, who, name, text) { if (G.skip) return; G.ui.talk(who, name, text); let n = 0; G.input.takeAny(); while (!G.skip) { n++; const done = G.ui.talkStep(); if (G.input.takeAny() && n > 6) { if (done) break; G.ui.talkFull(); } if (done && n > 90 + text.length * 5) break; yield; } G.ui.talk(null); }
function cine(G, on) { G.w.live = !on; G.ui.cine(on, G.mode === 'story'); if (on) { G.input.reset(); G.w.zones = []; } else { G.skip = false; G.input.reset(); G.focus = null; } }
const puppet = (G, f, anim = 'calm') => { G.w.set(f, 'puppet'); f.anim = anim; f.vx = f.vy = 0; f.z = 0; };
const face = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const free = (G, f) => { G.w.set(f, 'idle'); f.inv = 20; };

function heal(f, keepQi) { Object.assign(f, { hp: f.hpMax, sta: 5, inv: 0, taken: 0, posture: 0, breakCd: 0, z: 0, vx: 0, vy: 0 }); f.cd = { s1: 0, s2: 0, s3: 0 }; if (!keepQi) f.qi = 0; }

// ---------- Đấu 1v1, thắng 2 hiệp ----------
export function* duel(G, level) {
  const w = G.w, [a, b] = w.f; const wins = [0, 0];
  b.name = 'Tịch Nhan'; G.ui.pips(wins, 2);
  for (let round = 1; ; round++) {
    cine(G, true); G.skip = false; for (const f of w.f) { heal(f, round > 1); }
    Object.assign(a, { x: -95, y: 26, a: 0 }); Object.assign(b, { x: 95, y: -8, a: Math.PI }); puppet(G, a); puppet(G, b); w.cine = null; w.slow = 0;
    if (round === 1) {
      G.focus = { x: b.x, y: b.y, z: 1.5 }; G.cut(); yield* wait(G, 45);
      G.focus = { x: a.x, y: a.y, z: 1.5 }; yield* wait(G, 50);
    }
    G.focus = { x: 0, y: 6, z: 1.1 }; a.anim = b.anim = 'salute'; yield* wait(G, 40); a.anim = b.anim = 'idle';
    G.ui.big('Hiệp ' + round); G.sfx('gong'); yield* wait(G, 50);
    free(G, a); free(G, b); G.ai = new AI(w, 1, level); cine(G, false); G.ui.toast('Đấu!'); G.setMood(1);
    while (!w.f.some(f => f.st === 'ko')) yield;
    G.ai = null; w.live = false; const win = b.st === 'ko' ? 0 : 1; wins[win]++;
    for (let i = 0; i < 60; i++) yield;
    G.ui.pips(wins, 2); G.ui.big(win ? 'Gục ngã' : 'Hạ gục'); G.focus = { x: w.f[win].x, y: w.f[win].y, z: 1.4 };
    for (let i = 0; i < 100; i++) yield;
    if (wins[win] === 2) return G.result(win === 0 ? 'Bạn thắng' : 'Bạn thua', `${LEVELS[level].name} · ${wins[0]} – ${wins[1]}`, a);
  }
}

// ---------- Tập chiêu ----------
export function* train(G) {
  const w = G.w, [a, b] = w.f; b.name = 'Bù nhìn tập'; G.ui.pips(null); a.immortal = b.immortal = true;
  Object.assign(a, { x: -60, y: 10, a: 0 }); Object.assign(b, { x: 60, y: -6, a: Math.PI }); free(G, a); free(G, b); cine(G, false); G.cut(); G.drill('idle'); G.setMood(0);
  while (true) {
    for (const f of w.f) if (f.st === 'idle' && f.hp < f.hpMax && f.t > 50) f.hp = Math.min(f.hpMax, f.hp + 14);
    a.qi = Math.min(100, a.qi + .25); a.sta = Math.min(5, a.sta + .004); yield;
  }
}

// ---------- Chương 1 ----------
export function* story(G, from = 0) {
  const w = G.w, a = w.f[0]; let b = w.f[1]; G.ui.pips(null);
  const HC = t => say(G, 'h', 'Hàn Châu', t), TN = t => say(G, 'r', 'Tịch Nhan', t);

  if (from < 1) {
    cine(G, true); G.setMood(0); G.skip = false; heal(a); heal(b); b.hp = b.hpMax = 700; b.floor = 1;
    Object.assign(b, { x: 24, y: -70, a: -Math.PI / 2 }); Object.assign(a, { x: -60, y: 190, a: -Math.PI / 2 }); puppet(G, a); puppet(G, b);
    G.focus = { x: 60, y: -260, z: 1 }; G.cut(); yield* wait(G, 30); G.ui.big('Chương 1: Kiếm ước');
    G.focus = { x: 24, y: -70, z: 1.25, k: .02 }; yield* wait(G, 130);
    G.focus = { x: -10, y: 40, z: 1.15, k: .03 }; yield* walk(G, a, -44, 34, 1.25);
    a.a = face(a, b); yield* wait(G, 20);
    G.focus = { x: b.x, y: b.y + 8, z: 1.6, k: .05 }; yield* wait(G, 26);
    yield* TN('Ba năm rồi. Ta cứ nghĩ ngươi sẽ không lên lại Vấn Kiếm Đài.');
    b.a = face(b, a); yield* wait(G, 16);
    G.focus = { x: a.x, y: a.y, z: 1.6, k: .06 }; yield* HC('Kiếm ước chưa trả, ta ngủ không yên.');
    G.focus = { x: b.x, y: b.y + 8, z: 1.6, k: .06 }; b.anim = 'idle'; G.sfx('guard'); yield* TN('Vậy thì đừng nói nữa. Để kiếm trả lời.');
    G.focus = { x: -10, y: -10, z: 1.25, k: .08 }; a.anim = 'idle'; yield* wait(G, 14);
    // Nhát mở màn: cảnh đang chiếu trở thành trận đấu, người chơi phải tự đỡ
    Object.assign(a, { x: -44, y: 34 }); Object.assign(b, { x: 22, y: -44 }); a.a = face(a, b); b.a = face(b, a);
    free(G, a); free(G, b); a.inv = 0; cine(G, false); G.setMood(1); G.focus = { x: -10, y: -4, z: 1.3, k: .1 };
    yield* qte(G, b, 's1', 'guard', 'Vòng xanh khép lại thì bấm');
    G.ai = new AI(w, 1, 'normal'); G.ai.wait = 40; a.hp = Math.max(a.hp, 900);
    while (b.st !== 'ko') { if (a.st === 'ko') return yield* lose(G, 0); yield; }
    G.ai = null; w.live = false; yield* wait(G, 70);
  }

  if (from < 2) {
    // Tịch Nhan thua, Boss xuất hiện
    cine(G, true); G.skip = false; G.setMood(0);
    if (from === 1) { heal(a); Object.assign(a, { x: -60, y: 30 }); Object.assign(b, { x: 20, y: -10 }); G.cut(); }
    puppet(G, a); puppet(G, b, 'kneel'); a.a = face(a, b); b.a = face(b, a);
    const rx = b.x, ry = b.y;
    G.focus = { x: rx, y: ry, z: 1.6, k: .06 }; yield* wait(G, 40);
    yield* TN('Kiếm của ngươi... không còn do dự nữa. Ta thua rồi.');
    G.focus = { x: a.x, y: a.y, z: 1.6, k: .06 }; yield* HC('Đứng dậy đi. Ta còn nợ ngươi một vò rượu.');
    G.shake = 9; G.sfx('ring'); G.mood = 'boss'; G.focus = { x: 0, y: -20, z: 1.05, k: .06 }; b.anim = 'idle'; yield* wait(G, 45);
    yield* TN('Phong ấn dưới đài vỡ rồi. Lùi lại!');
    const bx = (a.x + rx) / 2 * .4 + 30, by = (a.y + ry) / 2 * .4 - 40;
    // Tịch Nhan lùi ra rìa, nhường chỗ cho Boss trong trận
    const rivalActor = G.actors[1]; const r = b; b = makeFighter(FIGHTERS.boss, bx, by, face({ x: bx, y: by }, a), { z: 300 });
    b.side = 1; w.f[1] = b; G.actors[1] = new Actor(b, 'boss'); G.extras = [rivalActor]; puppet(G, b); b.z = 300;
    const ang = Math.atan2(ry - by, rx - bx) || 0; r.st = 'puppet'; r.anim = 'dash';
    for (let i = 0; i < 26 && !G.skip; i++) { r.x += (Math.cos(ang) * 205 - r.x) * .13; r.y += (Math.sin(ang) * 205 - r.y) * .13; b.z = 300 * (1 - (i / 26) ** 2); yield; }
    r.x = Math.cos(ang) * 205; r.y = Math.sin(ang) * 205; r.anim = 'kneel'; b.z = 0;
    { const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 90) { const q = face(b, a); a.x = b.x + Math.cos(q) * 95; a.y = b.y + Math.sin(q) * 95; } }
    G.shake = 14; G.sfx('slam'); G.fx.scarCrater(b.x, b.y, 58, G.view.K); G.fx.ring(b.x, b.y, 2, 10, 120, 10, PAL.boss, 22); G.fx.dust(b.x, b.y, 34, 3.2);
    G.focus = { x: b.x, y: b.y - 20, z: 1.5, k: .1 }; b.anim = 'idle'; yield* wait(G, 60); G.ui.big('Huyết Giáp Khôi'); G.sfx('gong'); yield* wait(G, 85);
    heal(a, true); b.floor = Math.round(b.hpMax / 2); free(G, a); free(G, b); a.inv = 0;
    { const q = face(b, a); a.x = b.x + Math.cos(q) * 78; a.y = b.y + Math.sin(q) * 78; } a.a = face(a, b); b.a = face(b, a);
    cine(G, false); G.setMood(2); G.ui.boss(true); G.focus = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: 1.2, k: .1 };
    yield* qte(G, b, 'b2', 'dash', 'Vòng đỏ không đỡ được, bấm');
    G.ai = new AI(w, 1, 'normal'); G.ai.wait = 60; a.hp = Math.max(a.hp, 900);
    while (b.st !== 'ko') { if (a.st === 'ko') return yield* lose(G, 1); yield; }
    G.ai = null; w.live = false; yield* wait(G, 20);
  }

  // Nửa sau trận Boss
  if (from === 2) { b = makeFighter(FIGHTERS.boss, 40, -30, Math.PI); b.side = 1; w.f[1] = b; G.actors[1] = new Actor(b, 'boss'); G.ui.boss(true); heal(a); a.qi = 60; Object.assign(a, { x: -60, y: 40 }); G.mood = 'boss'; G.cut(); }
  cine(G, true); G.skip = false; puppet(G, b, 'kneel'); puppet(G, a, 'idle'); a.a = face(a, b); b.a = face(b, a); b.hp = Math.round(b.hpMax / 2); b.posture = 0;
  G.focus = { x: b.x, y: b.y - 25, z: 1.7, k: .08 }; yield* wait(G, 50);
  yield* say(G, 'b', 'Huyết Giáp Khôi', 'Kiếm... ý... Trả lại... cho ta...');
  G.mood = 'rage'; b.anim = 'idle'; G.shake = 12; G.sfx('ring'); G.sfx('bolt'); G.rage = true;
  for (let i = 0; i < 4 && !G.skip; i++) { const q = i * 1.57 + .5; G.fx.bolt(b.x + Math.cos(q) * 70, b.y + Math.sin(q) * 70, PAL.red); G.sfx('bolt'); G.shake = 8; yield* wait(G, 13); }
  G.focus = { x: a.x, y: a.y, z: 1.5, k: .1 }; yield* HC('Vậy thì tự tới mà lấy.');
  a.hp = Math.min(a.hpMax, a.hp + 350); a.sta = 5; b.floor = 1; b.boost = 1.25; free(G, a); free(G, b); cine(G, false); G.setMood(2); G.ui.toast('Huyết Giáp Khôi cuồng nộ');
  G.ai = new AI(w, 1, 'normal'); G.ai.phase = 2; G.ai.wait = 40;
  while (b.st !== 'ko') { if (a.st === 'ko') return yield* lose(G, 2); yield; }

  // Đòn kết liễu: người chơi tự bấm, rồi cảnh diễn nối tiếp
  G.ai = null; puppet(G, b, 'kneel'); puppet(G, a, 'idle'); w.live = false; a.a = face(a, b); w.slow = 0;
  { const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 60) { const q = face(b, a); a.x = b.x + Math.cos(q) * 62; a.y = b.y + Math.sin(q) * 62; a.a = face(a, b); } }
  G.focus = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 10, z: 1.45, k: .08 }; G.setMood(0); G.input.reset(); G.ui.hint(G.label('atk', 'để kết liễu'), 'atk');
  for (let i = 0; i < 360; i++) { if (i > 15 && G.input.edge.atk) break; yield; }
  G.ui.hint(null); G.input.reset(); G.ui.cine(true); a.anim = 'iai'; b.floor = 0; w.beginUlt(a, b, { dmg: 999, kind: 'red', stun: 40 }); G.focus = null;
  while (w.cine) yield;
  G.mood = 'dusk'; G.rage = false; for (let i = 0; i < 60; i++) yield;
  // Khôi giáp tan thành tàn lửa
  for (let i = 0; i < 90; i++) G.fx.ember(b.x + (Math.random() - .5) * 90, b.y + (Math.random() - .5) * 30, Math.random() * 30, PAL.boss, 1.1);
  G.fx.dust(b.x, b.y, 22, 1.8); G.sfx('perfect'); b.gone = true; for (let i = 0; i < 50; i++) yield;
  puppet(G, a); const r = G.extras[0]?.f; G.skip = false; G.ui.boss(false);
  if (r) { r.anim = 'calm'; const q = face(a, r); G.focus = { x: (a.x + r.x) / 2, y: (a.y + r.y) / 2, z: 1.2, k: .05 }; yield* walk(G, r, a.x + Math.cos(q) * 46, a.y + Math.sin(q) * 46, 1.3); a.a = face(a, r); r.a = face(r, a); }
  G.focus = { x: a.x, y: a.y, z: 1.6, k: .05 }; yield* wait(G, 30);
  yield* TN('Nó gọi kiếm ý của ngươi là của nó. Dưới đài này còn chôn thứ gì nữa?');
  yield* HC('Xuống đó rồi sẽ biết. Rượu để sau.');
  G.ui.big('Hết chương 1'); yield* wait(G, 110);
  G.result('Hết chương 1', 'Chương sau: đường xuống dưới Vấn Kiếm Đài.', a);
}

// Đối thủ ra đòn trong lúc thời gian chậm lại, chờ người chơi phản ứng
function* qte(G, foe, move, key, text) {
  const w = G.w, me = w.f[0], p0 = me.stats.parry, hp = me.hp; w.start(foe, move); G.slowmo = .3; G.ui.hint(G.label(key, '', text), key); let n = 0;
  while (n++ < 420 && (foe.st === 'attack' || w.zones.length)) { if (me.stats.parry > p0 || me.hp < hp || me.st === 'dash' && n > 30 && !w.zones.some(z => z.t < z.z.delay)) break; if (me.st === 'dash') G.slowmo = .7; yield; }
  G.slowmo = 1; G.ui.hint(null); G.focus = null;
}
function* lose(G, cp) { G.ai = null; G.w.live = false; for (let i = 0; i < 130; i++) yield; G.lost(cp); }
