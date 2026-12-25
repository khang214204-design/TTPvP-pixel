// Độ kiếp: tu vi đầy thì ra một nơi trống, né thiên lôi vài đợt rồi chọn một lối cải mệnh.
// Mọi chiêu và khiên đều dùng được để chống sét. Hỏng thì tu vi còn nguyên, làm lại lúc nào cũng được.
import { makeFighter } from './sim.js';
import { MENHS, REALMS, canBreak, menhChoices } from './cultivate.js';
import { PAL } from './fx.js';
import { cine, free, puppet, travel, wait } from './story.js';

const PLACE = ['vanKiem', 'coc', 'ho', 'tuyet'];
const TAU = Math.PI * 2, SKY = { id: 'troi', name: 'Thiên kiếp', hp: 1, r: 11, speed: 0, pal: 'thuy' };

// Mỗi kiểu sét là một chuỗi [chờ bao nhiêu khung, danh sách điểm đánh]
const STORM = {
  duoi: (a, n) => Array.from({ length: 5 + n }, () => [24 - n * 2, () => [[a.x + a.vx * 9, a.y + a.vy * 9, 34]]]),                       // đuổi theo chân
  vong: a => [[0, () => ring(a, 8, 66, 27)], [40, () => [[a.x, a.y, 40]]]],                                                          // vây quanh rồi đánh vào giữa
  hang: (a, n) => { const q = a.a + 1.57, x0 = a.x, y0 = a.y; return [-2, -1, 0, 1, 2].map(i => [9, () => [-2, -1, 0, 1, 2].map(j => [x0 + Math.cos(q) * j * 46 + Math.sin(q) * i * -52, y0 + Math.sin(q) * j * 46 + Math.cos(q) * i * 52, 25])]); },   // quét từng hàng
  mua: (a, n, r) => Array.from({ length: 9 + n * 2 }, () => [8, () => [[a.x + (r() - .5) * 190, a.y + (r() - .5) * 150, 28]]]),              // mưa sét
  chan: () => [[0, 'wave'], [46, 'wave']],                                                                                          // vòng chấn động, phải lướt xuyên
};
const ring = (a, n, d, r) => Array.from({ length: n }, (_, i) => [a.x + Math.cos(i / n * TAU) * d, a.y + Math.sin(i / n * TAU) * d, r]);
const ORDER = [['duoi', 'vong', 'mua'], ['duoi', 'hang', 'vong', 'mua'], ['vong', 'chan', 'hang', 'duoi', 'mua'], ['hang', 'chan', 'mua', 'vong', 'duoi', 'chan']];

export function* kiep(G) {
  const w = G.w, a = w.f[0], c = G.me, n = c.realm, next = REALMS[n + 1], sky = w.f[1] = makeFighter(SKY, 0, -900, 0); if (!canBreak(c)) return G.menu();
  sky.side = 1; sky.gone = true; G.actors[1].f.gone = true; w.peace = true; G.ui.peace(true); puppet(G, sky); puppet(G, a); const id = PLACE[n % PLACE.length];
  yield* travel(G, id, 'Độ kiếp', `${REALMS[n].name} lên ${next.name}`); Object.assign(a, { x: 0, y: 10, a: Math.PI / 2 }); cine(G, true); G.setMood(2); G.mood = 'boss'; a.anim = 'kneel';
  G.focus = { x: 0, y: -10, z: 1.7 }; G.cut(); yield* wait(G, 50); G.shake = 8; G.sfx('ring'); G.focus = { x: 0, y: -20, z: 1.1, k: .05 }; a.anim = 'idle'; G.ui.big('Thiên kiếp tới'); yield* wait(G, 80);
  a.hp = a.hpMax; a.sta = 5; free(G, a); cine(G, false); w.live = true; const follow = () => { G.focus = { x: a.x, y: a.y - 10, z: 1, k: .09 }; }; let hits = 0, hp = a.hp;
  const bolt = (x, y, r, delay = 46 - n * 2) => { const m = G.stage.R - 8, d = Math.hypot(x, y); if (d > m) return; w.zones.push({ f: sky, z: { t: 0, delay, r, kind: 'red', dmg: 175, stun: 16, kb: 1, fx: 'bolt' }, x, y, r, t: 0, id: 'thienKiep', atk: 0, dead: false }); };
  const wave = () => w.waves.push({ f: sky, h: { speed: 3.1, r: 330, kind: 'red', dmg: 175, stun: 16, kb: 2 }, x: 0, y: 0, rad: 12, id: 'thienKiep' });
  const spend = function* (k) { for (let i = 0; i < k; i++) { follow(); if (a.hp < hp - 60) hits++; hp = a.hp; if (a.st === 'ko') return false; yield; } return true; };
  G.ui.hint(G.label('dash', 'ra khỏi vòng đỏ. Khiên và chiêu hồi máu dùng được'), 'dash'); const waves = ORDER[Math.min(n, 3)]; let ok = true;
  for (let i = 0; i < waves.length && ok; i++) {
    G.ui.goal(`Thiên kiếp, đợt ${i + 1}/${waves.length}`); G.shake = 5; G.sfx('ring'); if (!(ok = yield* spend(36))) break;
    for (const [gap, at] of STORM[waves[i]](a, n, () => w.rnd())) { if (!(ok = yield* spend(gap))) break; if (at === 'wave') { wave(); G.sfx('ring'); } else for (const [x, y, r] of at()) bolt(x, y, r); }
    ok = ok && (yield* spend(80)); if (i === 0) G.ui.hint(null);
  }
  G.ui.hint(null); G.ui.goal(null); w.live = false; w.clearAir();
  if (!ok) { for (let i = 0; i < 110; i++) yield; return G.broke(false); }
  // Vượt qua: mây tan, chọn lối cải mệnh, rồi ánh sáng đổ xuống
  cine(G, true); G.skip = false; puppet(G, a); G.setMood(0); G.mood = 'day'; G.focus = { x: a.x, y: a.y - 14, z: 1.7, k: .06 }; yield* wait(G, 60); G.skip = false;
  const clean = hits === 0, pick = yield* G.choose(menhChoices(c, clean, () => w.rnd()), clean, next);
  c.realm = n + 1; c.tv = 0; c.menh = [...c.menh, pick]; G.roster.save(c);
  a.anim = 'salute'; G.sfx('gong'); for (let i = 0; i < 70; i++) { if (i % 10 === 0) { G.fx.column(a.x, a.y, PAL.gold, 24 + i / 3, 16); G.fx.ring(a.x, a.y, 4, 8, 60 + i, 6, PAL.gold, 22); G.shake = 4; } if (i % 2) G.fx.ember(a.x + (Math.random() - .5) * 60, a.y + (Math.random() - .5) * 24, 2, PAL.gold, 1.3); yield; }
  G.sfx('perfect'); G.ui.big(next.name); a.anim = 'idle'; for (let i = 0; i < 110; i++) yield; G.broke(true, MENHS[pick].name);
}
