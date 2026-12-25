import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as old from '../src/audio.js';
import * as snd from '../src/sound.js';
const dir = new URL('../assets/audio/', import.meta.url), { s } = JSON.parse(readFileSync(new URL('sfx.json', dir)));

test('sound.js có đủ hàm của audio.js', () => { for (const k of Object.keys(old)) assert.equal(typeof snd[k], 'function', k); });
test('mọi tiếng động của audio.js đều có bản mới', () => {
  const src = readFileSync(new URL('../src/audio.js', import.meta.url), 'utf8'), names = [...src.slice(src.indexOf('const S = {'), src.indexOf('export function play')).matchAll(/^ {2}(\w+): /gm)].map(m => m[1]);
  assert.ok(names.length > 20); for (const n of names) assert.ok(s[n], n);
});
test('mọi map và Boss trỏ tới tệp có thật', () => {
  const loops = JSON.parse(readFileSync(new URL('music/loops.json', dir))); assert.deepEqual({ ...snd.LOOPS }, loops);
  for (const n of Object.keys(loops)) assert.ok(existsSync(new URL(`music/${n}.mp3`, dir)), n);
  for (const n of Object.values(snd.BOSS)) assert.ok(loops[n], n);
  for (const [m, a] of Object.entries(snd.PLACE)) { assert.ok(loops[a[0]], m); for (let i = 1; i < a.length; i += 2) assert.ok(existsSync(new URL(`amb/${a[i]}.mp3`, dir)), m); }
});
test('các đoạn trong sfx không đè lên nhau', () => { const v = Object.values(s).flat().sort((a, b) => a[0] - b[0]); for (let i = 1; i < v.length; i++) assert.ok(v[i][0] >= v[i - 1][0] + v[i - 1][1] + .03); });
