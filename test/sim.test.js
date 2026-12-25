import test from 'node:test';
import assert from 'node:assert/strict';
import { World, makeFighter, NO_INPUT } from '../src/sim.js';
import { FIGHTERS, MOVES, RULES } from '../src/moves.js';
import { AI } from '../src/ai.js';

const press = o => ({ ...NO_INPUT, ...o });
const duel = (gap = 40, foe = FIGHTERS.rival) => new World(makeFighter(FIGHTERS.hero, -gap / 2, 0, 0), makeFighter(foe, gap / 2, 0, Math.PI));
const run = (w, n, a = () => NO_INPUT, b = () => NO_INPUT) => { const ev = []; for (let i = 0; i < n; i++) { w.step([a(i), b(i)]); ev.push(...w.events.splice(0)); } return ev; };
const types = ev => ev.map(e => e.type);
const once = (k, at) => i => i === at ? press({ [k]: true }) : NO_INPUT;

test('bấm đánh liên tục ra đủ 4 nhát rồi đánh ngã', () => {
  const w = duel(), ev = run(w, 90, i => press({ atk: i % 6 === 0 }));
  assert.equal(ev.filter(e => e.type === 'hit').length >= 4, true);
  assert.equal(w.f[0].stats.maxCombo, 4);
  assert.ok(ev.some(e => e.type === 'start' && e.id === 'l4'));
});
test('đỡ đúng lúc thành parry và làm đối thủ choáng', () => {
  const w = duel(60), ev = run(w, 40, once('s1', 0), i => press({ guard: i >= 16 }));
  assert.ok(types(ev).includes('parry'));
  assert.equal(w.f[0].st, 'stagger'); assert.equal(w.f[1].hp, 1000);
});
test('đỡ quá sớm chỉ chặn được chiêu xanh', () => {
  const w = duel(60), ev = run(w, 40, once('s1', 0), () => press({ guard: true }));
  assert.ok(types(ev).includes('block')); assert.ok(!types(ev).includes('parry')); assert.equal(w.f[1].hp, 1000);
});
test('đánh thường phá thế đỡ', () => {
  const w = duel(40), ev = run(w, 70, once('atk', 20), i => press({ guard: i < 40 }));
  assert.ok(types(ev).includes('guardbreak')); assert.ok(w.f[1].hp < 1000);
});
test('chiêu đỏ xuyên qua thế đỡ', () => {
  const w = duel(60); run(w, 90, once('s3', 0), () => press({ guard: true }));
  assert.ok(w.f[1].hp < 1000);
});
test('né đúng lúc được tính né chuẩn, không mất máu', () => {
  const w = duel(60), ev = run(w, 60, once('s1', 0), i => i === 17 ? press({ dash: true, mx: 1 }) : NO_INPUT);
  assert.ok(types(ev).includes('perfect')); assert.equal(w.f[1].hp, 1000);
});
test('chiêu có giáp thắng đánh thường', () => {
  const w = duel(40), ev = run(w, 40, once('s1', 0), once('atk', 4));
  assert.ok(ev.some(e => e.type === 'hit' && e.armored)); assert.ok(w.f[1].hp < w.f[0].hp);
});
test('thoát thân cắt được combo và có hồi chiêu', () => {
  const w = duel(), ev = run(w, 40, i => press({ atk: i % 6 === 0 }), once('dash', 24));
  assert.ok(types(ev).includes('break')); assert.ok(w.f[1].breakCd > 0);
});
test('hết thể lực thì không lướt được', () => {
  const w = duel(120), ev = run(w, 200, i => press({ dash: true, my: i % 40 < 20 ? 1 : -1 }));
  assert.ok(types(ev).includes('nosta')); assert.ok(w.f[0].sta >= 0);
});
test('combo nào rồi cũng kết thúc', () => {
  const w = duel(); w.f[1].immortal = true; let max = 0;
  run(w, 1500, i => { max = Math.max(max, w.f[1].taken); w.f[0].cd.s1 = w.f[0].cd.s2 = 0; return press({ atk: i % 5 === 0, s1: i % 37 === 0, s2: i % 53 === 0 }); });
  assert.ok(max <= RULES.maxCombo + 1, 'combo dài ' + max);
});
test('tuyệt kỹ cần đủ kiếm ý và tự kết thúc cảnh diễn', () => {
  const w = duel(70); let ev = run(w, 20, once('ult', 0)); assert.ok(types(ev).includes('notready'));
  w.f[0].qi = 100; ev = run(w, 260, once('ult', 0));
  assert.ok(types(ev).includes('ultend')); assert.equal(w.cine, null); assert.equal(w.f[1].hp, 1000 - MOVES.ult.hits[0].dmg);
});
test('parry liên tiếp phá thế Boss', () => {
  const w = duel(80, FIGHTERS.boss); const ev = [];
  for (let k = 0; k < 3; k++) { w.start(w.f[1], 'b1'); w.set(w.f[0], 'idle'); w.f[0].inv = 0; w.f[0].x = w.f[1].x - 60; w.f[0].y = w.f[1].y; ev.push(...run(w, 110, i => press({ guard: i >= 27 && i < 42 }))); if (w.f[1].st === 'broken') break; }
  assert.ok(types(ev).includes('broken'));
});
test('máy đấu máy luôn có người thắng, không ai ra khỏi đài', () => {
  const wins = { easy: 0, hard: 0 }, time = [];
  for (let s = 1; s <= 24; s++) {
    const w = new World(makeFighter(FIGHTERS.hero, -60, 0, 0), makeFighter(FIGHTERS.rival, 60, 0, Math.PI), s * 7919);
    const A = new AI(w, 0, 'easy'), B = new AI(w, 1, 'hard'); let n = 0;
    while (n++ < 60 * 240 && !w.f.some(f => f.st === 'ko')) {
      w.step([A.input(), B.input()]); w.events.length = 0;
      for (const f of w.f) { assert.ok(Number.isFinite(f.x + f.y + f.hp)); assert.ok(Math.hypot(f.x, f.y) <= RULES.arena + 1); }
    }
    assert.ok(w.f.some(f => f.st === 'ko'), 'trận không kết thúc, seed ' + s);
    wins[w.f[1].st === 'ko' ? 'easy' : 'hard']++; time.push(n / 60 | 0);
  }
  console.log(wins, 'giây:', time.join(' '));
  assert.ok(wins.hard > wins.easy);
});
test('hai máy ngang sức thì tỉ lệ thắng cân, không lệch theo bên', () => {
  let left = 0; const n = 120;
  for (let s = 1; s <= n; s++) {
    const w = new World(makeFighter(FIGHTERS.hero, -60, 0, 0), makeFighter(FIGHTERS.rival, 60, 0, Math.PI), s * 104729), A = new AI(w, 0, 'normal'), B = new AI(w, 1, 'normal');
    for (let k = 0; k < 20000 && !w.f.some(f => f.st === 'ko'); k++) { w.step([A.input(), B.input()]); w.events.length = 0; }
    if (w.f[1].st === 'ko') left++;
  }
  console.log('bên trái thắng', left, '/', n);
  assert.ok(left > n * .33 && left < n * .67);
});
