import test from 'node:test';
import assert from 'node:assert/strict';
import { Actor } from '../src/rig.js';

// Đổi tộc hay kiểu tóc làm dải tóc, đuôi dài ngắn khác đi trên cùng một nhân vật
test('đổi sang dải dài hơn không làm hỏng khung vẽ', () => {
  const ac = new Actor({ x: 0, y: 0, z: 0, a: 0, t: 0 }, { scale: 1 });
  for (const n of [4, 9, 6, 8]) { const c = ac.chain('beast', [0, 0, 30], n, 3, 1); assert.equal(c.length, n); assert.ok(c.flat().every(Number.isFinite)); }
});
