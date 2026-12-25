import test from 'node:test';
import assert from 'node:assert/strict';
import { atRealm, cleanChar, defaultChar, fighterDef, modsOf, randomChar, traits } from '../src/chars.js';
import { AFFIX, BRANCH, FATES, FATE_BUDGET, FATE_PICK, FATE_ROLL, MENHS, REALMS, STEPS, TAMS, TIERS, canBreak, fateCost, fateOk, gainTv, menhChoices, randomFates, rollFates, tamSlots, tierOf, withBranch } from '../src/cultivate.js';
import { COMMON, FIGHTERS, MOVES, RULES, WEAPONS } from '../src/moves.js';
import { PATHS } from '../src/chars.js';
import { NO_INPUT, World, makeFighter } from '../src/sim.js';

const press = o => ({ ...NO_INPUT, ...o });
const duel = (c, gap = 50, foe = FIGHTERS.rival) => new World(makeFighter(fighterDef(c), -gap / 2, 0, 0), makeFighter(foe, gap / 2, 0, Math.PI));
const me = o => ({ ...defaultChar(), ...o });

test('gieo quẻ nào cũng chọn được ba khí vận vừa điểm', () => {
  for (let i = 0; i < 300; i++) {
    const s = rollFates(); assert.equal(new Set(s).size, FATE_ROLL); let ok = false;
    for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) for (let c = b + 1; c < 9; c++) ok ||= fateOk([s[a], s[b], s[c]]); assert.ok(ok, s.join());
    const f = randomFates(); assert.equal(f.length, FATE_PICK); assert.ok(fateCost(f) <= FATE_BUDGET);
  }
});
test('khí vận quá điểm, tâm pháp chưa mở hay cải mệnh thừa bị bỏ khi đọc dữ liệu', () => {
  const c = cleanChar(me({ fate: ['songTam', 'batTuyet', 'thienDao'], tam: ['luuThuy', 'phaTruc', 'duLong'], step: 'loiDon', menh: ['phiKiem', 'camTu'], realm: 0, tv: 9999, xp: { tramNguyet: -4, linhDan: 1e9, la: 3 }, nhanh: { tramNguyet: 'c', linhDan: 'b' } }));
  assert.deepEqual([c.fate, c.tam, c.step, c.menh, c.tv], [[], ['phaTruc'], 'khinhThan', [], REALMS[0].need]); assert.deepEqual(c.xp, { linhDan: 999 }); assert.deepEqual(c.nhanh, { linhDan: 'b' });
});
test('chiêu nào cũng có hai nhánh, nhánh nào cũng dùng được và kết thúc', () => {
  const all = [...COMMON, ...Object.values(WEAPONS).flatMap(w => w.skills), ...Object.values(PATHS).flatMap(p => p.skills)]; assert.deepEqual([...all].sort(), Object.keys(BRANCH).sort());
  for (const id of all) for (const k of 'ab') {
    const v = id + '~' + k, w = duel(me()), a = w.f[0]; assert.ok(MOVES[v] && AFFIX[BRANCH[id]['ab'.indexOf(k)]], v); assert.notDeepEqual({ ...MOVES[v], id: 0, base: 0, branch: 0 }, { ...MOVES[id], id: 0, base: 0, branch: 0 }, v + ' không khác bản gốc');
    a.immortal = w.f[1].immortal = true; a.slots.s3 = v; w.step([press({ s3: true }), NO_INPUT]); assert.equal(a.move, v); for (let i = 0; i < 1100; i++) w.step([NO_INPUT, NO_INPUT]);
    assert.equal(a.st, 'idle', v); assert.equal(w.zones.length + w.shots.length + w.waves.length + w.dolls.length, 0, v);
  }
});
test('nhánh chỉ có hiệu lực khi đủ thuần thục, trừ khi đang tập', () => {
  const c = me({ nhanh: { tramNguyet: 'b' }, xp: { tramNguyet: TIERS[1][1] } }); assert.equal(withBranch(c, 'tramNguyet'), 'tramNguyet'); assert.equal(withBranch(c, 'tramNguyet', true), 'tramNguyet~b');
  c.xp.tramNguyet = TIERS[2][1]; assert.equal(fighterDef(c).kit.nhanh.tramNguyet, 'tramNguyet~b'); assert.equal(makeFighter(fighterDef(c), 0, 0, 0).slots.s1, 'tramNguyet~b'); assert.equal(tierOf(0), 0); assert.equal(tierOf(1e6), TIERS.length - 1);
});
test('tu vi dừng ở mức đầy, đầy mới được độ kiếp', () => {
  const c = me(); assert.equal(gainTv(c, 60), 60); assert.ok(!canBreak(c)); assert.equal(gainTv(c, 60), 40); assert.ok(canBreak(c)); c.realm = REALMS.length - 1; assert.equal(gainTv(c, 60), 0); assert.ok(!canBreak(c));
  assert.equal(menhChoices(me()).length, 3); assert.equal(menhChoices(me(), true).length, 4); assert.ok(!menhChoices(me({ menh: ['phiKiem'] }), true).includes('phiKiem'));
  assert.equal(tamSlots(me()), 1); assert.equal(tamSlots(me({ fate: ['songTam'] })), 2); assert.equal(tamSlots(me({ realm: 2 })), 2);
});
test('đối thủ được nâng cảnh giới vẫn là nhân vật hợp lệ', () => { for (let i = 0; i < 100; i++) { const c = atRealm(randomChar(), i % 5); assert.equal(c.menh.length, i % 5); const d = cleanChar(c); for (const k of ['fate', 'tam', 'menh', 'step', 'nhanh']) assert.deepEqual(d[k], c[k], k); assert.ok(traits(c).every(v => v > 0 && v <= 1)); assert.ok(Object.values(modsOf(c)).every(Number.isFinite)); } });
test('mỗi thân pháp lướt được, bất tử đúng số khung và đúng giá', () => {
  for (const id in STEPS) { const w = duel(me({ step: id }), 200), a = w.f[0]; w.step([press({ dash: true, my: 1 }), NO_INPUT]); assert.equal(a.st, 'dash'); assert.ok(Math.abs(a.sta - (RULES.staMax - STEPS[id].cost)) < .02, id); let n = 0; while (a.st === 'dash' && n++ < 60) w.step([NO_INPUT, NO_INPUT]); assert.ok(a.y > 25, id + ' ' + a.y); if (STEPS[id].armor) assert.ok(a.buff.armorT > 0); }
});
test('bị động chạy đúng lúc', () => {
  const calm = w => { for (let i = 0; i < 30; i++) w.step([NO_INPUT, NO_INPUT]); };
  let w = duel(me({ menh: ['phiKiem'], realm: 1 })), [a, b] = w.f; for (let i = 0; i < 8; i++) { b.st = 'idle'; b.inv = 0; b.hp = 1000; w.damage(a, b, { dmg: 10, kind: 'normal', stun: 1, kb: 0 }, 0); } assert.equal(w.shots.length, 1); assert.equal(w.shots[0].h.look, 'sword');
  w = duel(me({ tam: ['batDong'] })); [a, b] = w.f; a.hp = 500; w.parry(b, a, false); assert.equal(a.hp, 524);
  w = duel(me({ menh: ['tuKhi'], realm: 1 })); [a] = w.f; a.qi = 100; w.start(a, 'doanVan'); assert.equal(a.qi, 35);
  w = duel(me({ fate: ['honHau', 'kiemThai', 'daBang'] })); [a] = w.f; assert.equal(a.buff.shield, 15); assert.equal(a.qi, 30); w.status(a, { slow: 100 }); assert.equal(a.buff.slow, 70);
  w = duel(me({ fate: ['caoTang'] })); [a] = w.f; a.hp = 500; for (let i = 0; i < 300; i++) w.step([NO_INPUT, NO_INPUT]); assert.ok(a.hp > 502 && a.hp < 506, a.hp);
  w = duel(me({ race: 'quy', menh: ['camTu'], realm: 1 })); [a, b] = w.f; w.hurt(b, a, 5000); w.hurt(b, a, 5000); assert.equal(a.hp, 1); w.hurt(b, a, 5000); assert.equal(a.st, 'ko');
  w = duel(me({ menh: ['hoanVu'], realm: 1 })); [a] = w.f; w.step([press({ swap: true }), NO_INPUT]); assert.ok(a.buff.power > 80); calm(w); a.buff.power = 0; a.swapCd = 0; w.step([press({ swap: true }), NO_INPUT]); assert.equal(a.buff.power, 0);
});
test('mọi tâm pháp, cải mệnh, khí vận đều nêu tên và tác dụng', () => { for (const l of [TAMS, MENHS, FATES]) for (const id in l) assert.ok(l[id].name && l[id].desc.endsWith('.'), id); });
