import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAPS } from '../src/maps.js';
import { PATHS, RACES } from '../src/chars.js';
import { CHAT, FOLK, PLACES, REGIONS, ROADS, heading, roadsOf } from '../src/world.js';

test('map nào cũng có chỗ trên bản đồ thế giới, và đi bộ tới được từ mọi nơi', () => {
  assert.deepEqual(Object.keys(PLACES).sort(), Object.keys(MAPS).sort());
  const seen = new Set(['vanKiem']), q = ['vanKiem']; while (q.length) for (const n of roadsOf(q.pop())) if (!seen.has(n)) { seen.add(n); q.push(n); } assert.equal(seen.size, Object.keys(MAPS).length);
  for (const id in PLACES) { assert.ok(REGIONS[PLACES[id][0]]); for (const n of FOLK[id]) assert.ok(CHAT[n], n); } for (const r of ROADS) assert.ok(r.every(p => MAPS[p]));
});
test('các lối đi trong một map không chồng lên nhau', () => {
  for (const id in PLACES) { const a = roadsOf(id).map(t => heading(id, t)); a.forEach((x, i) => a.forEach((y, j) => { if (i < j) assert.ok(Math.abs(Math.atan2(Math.sin(x - y), Math.cos(x - y))) > .3, `${id} ${roadsOf(id)[i]} ${roadsOf(id)[j]}`); })); }
});
test('tộc và kiểu tu trỏ tới map có thật', () => { for (const o of [...Object.values(RACES), ...Object.values(PATHS)]) assert.ok(MAPS[o.map]); });
test('mỗi nhân vật trong truyện có ngoại hình', () => { const look = readFileSync(new URL('../src/look.js', import.meta.url), 'utf8'); for (const l of Object.values(FOLK).flat()) assert.ok(look.includes(`  ${l}: npc(`), l); });
