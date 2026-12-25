import test from 'node:test';
import assert from 'node:assert/strict';
import { LOOK_KEYS, OPTS, PATHS, RACES, cleanChar, decodeChar, defaultChar, encodeChar, fighterDef, pathOf, randomChar, skillPool, slotsOf } from '../src/chars.js';
import { COMMON, FIGHTERS, MOVES, WEAPONS } from '../src/moves.js';
import { World, equip, makeFighter, NO_INPUT } from '../src/sim.js';
import { ORIGINS, RACE_WORD, SIGNS, TRIALS, WEAPON_WORD } from '../src/origins.js';

const press = o => ({ ...NO_INPUT, ...o });
const world = (c, gap = 50, foe = FIGHTERS.rival) => new World(makeFighter(fighterDef(c), -gap / 2, 0, 0), makeFighter(foe, gap / 2, 0, Math.PI));

test('mã nhân vật chép đi chép lại không đổi', () => {
  for (let i = 0; i < 300; i++) { const c = randomChar(Math.random, i % 5); c.tv = i % 3 ? 40 : 0; if (i % 5 === 0) c.path = c.el = null; c.stage = c.path ? i % 4 : i % 2; c.karma = [null, 0, 1][i % 3]; c.slots = skillPool(c.path).slice(i % (c.path ? 4 : 2), i % (c.path ? 4 : 2) + 3); assert.deepEqual(decodeChar(encodeChar(c)), cleanChar(c)); }
});
test('mã hỏng hoặc dữ liệu lạ không làm vỡ game', () => {
  for (const s of ['', 'TT', 'TT1', 'xin chào', 'TT' + 'z'.repeat(40) + '.', 'TT1000.zz']) assert.equal(decodeChar(s), null);
  for (const c of [null, 1, [], {}, { race: '__proto__', path: 'kiemTu' }, { race: 'nhan', path: 'constructor' }]) assert.equal(cleanChar(c), null);
  const c = cleanChar({ race: 'yeu', path: 'amTu', weapons: ['kiem', 'kiem'], slots: ['kiemQuang', 'x', 'y'], look: { hair: 99, skin: -1, eyes: 2 }, name: '  a   b  ' });
  assert.notEqual(c.weapons[0], c.weapons[1]); assert.equal(c.slots, null); assert.equal(c.look.hair, 0); assert.equal(c.look.eyes, 2); assert.equal(c.name, 'a b');
});
test('mỗi lựa chọn ngoại hình vừa một ký tự trong mã', () => { for (const k of LOOK_KEYS) if (OPTS[k]) assert.ok(OPTS[k].length < 36); });
test('tộc nào, kiểu tu nào, vũ khí nào cũng có truyện và lời thoại', () => {
  for (const r in RACES) { assert.ok(ORIGINS[r]?.npcs.length && RACE_WORD[r], r); assert.ok(ORIGINS[r].boss.moves.every(m => MOVES[m])); }
  for (const p in PATHS) { assert.equal(TRIALS[p].skills.length, 3); assert.ok(SIGNS[p]); } for (const w in WEAPONS) assert.ok(WEAPON_WORD[w]);
});
test('mọi chiêu đều dùng được và kết thúc, không để lại vùng hay đạn mãi', () => {
  for (const path of [...Object.keys(PATHS), null]) for (const id of [...pathOf({ path }).skills, pathOf({ path }).ult, ...COMMON, ...Object.values(WEAPONS).flatMap(w => w.skills)]) {
    const w = world({ ...defaultChar(), path }), a = w.f[0]; w.f[1].immortal = a.immortal = true; a.slots.s3 = id; a.qi = 100; w.step([press({ s3: true }), NO_INPUT]);
    assert.equal(a.move, id, id); for (let i = 0; i < 900; i++) w.step([NO_INPUT, NO_INPUT]);
    assert.equal(a.st, 'idle', id); assert.equal(w.zones.length + w.shots.length + w.waves.length + w.dolls.length, 0, id); assert.ok(Number.isFinite(a.x + w.f[1].x), id);
  }
});
test('mọi vũ khí đánh trúng khi áp sát', () => {
  for (const k in WEAPONS) { const w = world({ ...defaultChar(), weapons: [k, k === 'kiem' ? 'dao' : 'kiem'] }, 40); for (let i = 0; i < 80; i++) w.step([press({ atk: i % 5 === 0 }), NO_INPUT]); assert.ok(w.f[1].hp < 950, k); }
});
test('đổi vũ khí đổi hai ô chiêu đầu, hồi chiêu không bị làm mới', () => {
  const w = world(defaultChar()), a = w.f[0]; w.step([press({ s1: true }), NO_INPUT]); const cd = a.cd.tramNguyet; assert.ok(cd > 0);
  for (let i = 0; i < 60; i++) w.step([NO_INPUT, NO_INPUT]); w.step([press({ swap: true }), NO_INPUT]); assert.equal(a.weapon, 'dao'); assert.equal(a.slots.s1, 'phaSon');
  equip(a, 0); assert.ok(a.cd.tramNguyet > 0 && a.cd.tramNguyet < cd);
});
test('quỷ tộc thoát chết một lần', () => {
  const w = world({ ...defaultChar(), race: 'quy' }), a = w.f[0]; w.hurt(w.f[1], a, 5000); assert.equal(a.hp, 1); assert.notEqual(a.st, 'ko'); w.hurt(w.f[1], a, 5000); assert.equal(a.st, 'ko');
});
test('chiêu mặc định luôn nằm trong bộ được phép', () => { for (const p of [...Object.keys(PATHS), null]) assert.ok(slotsOf({ path: p }).every(s => skillPool(p).includes(s))); });
test('nhân vật mới tạo chưa có kiểu tu, vẫn đánh được và lưu được', () => {
  const c = cleanChar(defaultChar()); assert.equal(c.path, null); assert.equal(c.el, null); assert.equal(new Set(slotsOf(c)).size, 3); assert.ok(MOVES[fighterDef(c).kit.ult]);
  assert.equal(cleanChar({ ...c, stage: 3 }).stage, 1); assert.equal(cleanChar({ race: 'nhan', path: 'kiemTu' }).el, 'thuy');
});
