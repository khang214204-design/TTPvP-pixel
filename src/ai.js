// Đối thủ máy. Máy chỉ bấm nút như người chơi, và luôn phản ứng trễ hơn mức người làm được.
import { MOVES } from './moves.js';

export const LEVELS = {
  easy:   { name: 'Dễ',   react: 26, parry: .12, dodge: .3,  block: .3,  breakaway: .1, gap: [70, 130], chain: [1, 3], skill: .3, confirm: .3 },
  normal: { name: 'Vừa',  react: 19, parry: .32, dodge: .6,  block: .5,  breakaway: .4, gap: [40, 85],  chain: [2, 4], skill: .5, confirm: .7 },
  hard:   { name: 'Khó',  react: 15, parry: .6,  dodge: .85, block: .7,  breakaway: .8, gap: [18, 50],  chain: [3, 4], skill: .7, confirm: .95 },
};

export class AI {
  constructor(w, side, level = 'normal', mode = 'fight') {
    this.w = w; this.side = side; this.mode = mode; this.L = LEVELS[level];
    this.wait = 60; this.seen = -1; this.plan = []; this.chain = 0; this.guard = 0; this.strafe = 1; this.lastZone = null; this.phase = 1; this.last = '';
  }
  range([a, b]) { return a + Math.floor(this.w.rnd() * (b - a + 1)); }
  chance(p) { return this.w.rnd() < p; }

  input() {
    const w = this.w, me = w.f[this.side], foe = w.f[1 - this.side];
    const i = { mx: 0, my: 0, guard: false, atk: false, dash: false, s1: false, s2: false, s3: false, ult: false };
    if (this.mode === 'idle') return i;
    if (this.mode === 'guard') { i.guard = true; return i; }
    const dx = foe.x - me.x, dy = foe.y - me.y, d = Math.hypot(dx, dy) || 1, gap = d - me.def.r - foe.def.r;
    const free = me.st === 'idle' || me.st === 'guard';
    if (me.def.heavy) return this.boss(i, me, foe, dx / d, dy / d, gap);
    if (this.mode === 'light' || this.mode === 'skill') return this.drill(i, me, foe, dx / d, dy / d, gap);

    this.watch(me, foe, gap);
    // Các phản ứng đã hẹn giờ
    for (const p of this.plan) if (--p.t <= 0) {
      p.done = true;
      if (p.act === 'guard') this.guard = p.hold; else { i[p.act] = true; if (p.act === 'dash') { const s = this.strafe; i.mx = -dy / d * s - dx / d * .5; i.my = dx / d * s - dy / d * .5; } }
    }
    this.plan = this.plan.filter(p => !p.done);
    if (this.guard > 0) { this.guard--; i.guard = true; return i; }
    if (this.plan.length && free) { this.move(i, dx / d, dy / d, gap); return i; }

    // Thoát thân khi bị combo
    if (me.st === 'hit' && me.taken >= 3 && me.t === 6 && this.chance(this.L.breakaway * .5)) { i.dash = true; return i; }
    // Nối combo
    if (me.st === 'attack') {
      const m = MOVES[me.move];
      if (m.type === 'light' && me.t === m.cancel && me.landed) {
        if (me.qi >= 100 && this.chance(this.L.confirm * .6)) i.ult = true;
        else if (this.chance(this.L.skill * .55)) { const s = this.pick(me); if (s) { i[s] = true; this.chain = 0; } }
      }
      if (this.chain > 0 && m.next && me.t >= m.chain - 1) { if (me.landed || this.chance(.3)) { i.atk = true; } if (me.t === m.chain) this.chain--; }
      return i;
    }
    if (!free) { return i; }
    if (['down', 'getup', 'ko'].includes(foe.st)) { this.move(i, dx / d, dy / d, gap, 70); this.wait = Math.max(this.wait, 14); return i; }
    // Đối thủ choáng: tranh thủ
    if (foe.st === 'stagger' && foe.t > this.L.react * .6) this.wait = 0;
    if (this.wait-- > 0) { this.move(i, dx / d, dy / d, gap); return i; }
    if (gap > 30) {
      if (gap > 60 && me.cd.s3 <= 0 && this.chance(this.L.skill * .04)) { i.s3 = true; this.reset(); return i; }
      if (gap > 80 && gap < 110 && me.sta >= 3 && this.chance(.02)) { i.dash = true; i.mx = dx / d; i.my = dy / d; return i; }
      if (gap < 66 && me.cd.s1 <= 0 && this.chance(this.L.skill * .04)) { i.s1 = true; this.reset(); return i; }
      i.mx = dx / d; i.my = dy / d; return i;
    }
    if (me.cd.s2 <= 0 && foe.st === 'attack' && this.chance(this.L.skill * .3)) i.s2 = true;
    else { i.atk = true; this.chain = this.range(this.L.chain) - 1; }
    this.reset();
    return i;
  }
  reset() { this.wait = this.range(this.L.gap); if (this.chance(.4)) this.strafe *= -1; }
  pick(me) { const c = ['s1', 's2', 's3'].filter(s => me.cd[s] <= 0); return c.length ? c[Math.floor(this.w.rnd() * c.length)] : null; }
  move(i, ux, uy, gap, want = 62) {
    const r = gap > want + 18 ? 1 : gap < want - 18 ? -.8 : 0;
    i.mx = ux * r - uy * this.strafe * .55; i.my = uy * r + ux * this.strafe * .55;
    if (this.chance(.006)) this.strafe *= -1;
  }

  // Nhìn đòn của đối thủ, quyết định một lần cho mỗi đòn
  watch(me, foe, gap) {
    const L = this.L;
    if (foe.st === 'attack' && foe.atkId !== this.seen) {
      this.seen = foe.atkId;
      const m = MOVES[foe.move], h = m.hits[0];
      if (h) {
        const reach = (h.shape.arc || h.shape.circle) + (m.lunge ? (m.lunge[1] - m.lunge[0]) * m.lunge[2] : 0) + 8;
        const left = h.t - foe.t;
        if (gap <= reach) {
          if (h.kind === 'red') { if (left > L.react && this.chance(L.dodge)) this.plan.push({ t: left - 3 - this.range([0, 4]), act: 'dash' }); }
          else if (h.kind === 'blue') {
            if (left >= L.react - 2 && this.chance(L.parry)) this.plan.push({ t: left - this.range([2, 7]), act: 'guard', hold: 14 });
            else if (this.chance(L.block)) this.plan.push({ t: Math.max(1, left - 14), act: 'guard', hold: 34 });
          } else if (foe.move === 'l1' && this.chance(L.parry * .5)) this.plan.push({ t: 2, act: 'guard', hold: 16 });
        }
      }
    }
    for (const z of this.w.zones) if (z.f === foe && z !== this.lastZone && Math.hypot(z.x - me.x, z.y - me.y) < z.r + 14) {
      this.lastZone = z;
      if (this.chance(L.dodge)) this.plan.push({ t: z.z.delay - z.t - this.range([3, 9]), act: 'dash' });
    }
  }

  // Chế độ tập: lặp một kiểu đòn theo nhịp đều
  drill(i, me, foe, ux, uy, gap) {
    if (me.st === 'attack' && this.mode === 'light') { const m = MOVES[me.move]; if (m.next && me.t >= m.chain && this.chain > 0) { i.atk = true; this.chain--; } return i; }
    if (me.st !== 'idle') return i;
    if (foe.st !== 'idle' && foe.st !== 'guard' && this.wait < 20) this.wait = 20;
    if (this.wait-- > 0) { const r = gap > 56 ? 1 : gap < 24 ? -.6 : 0; i.mx = ux * r; i.my = uy * r; return i; }
    if (gap > 60) { i.mx = ux; i.my = uy; return i; }
    if (this.mode === 'light') { if (gap > 28) { i.mx = ux; i.my = uy; return i; } i.atk = true; this.chain = 2; }
    else { this.n = ((this.n ?? -1) + 1) % 3; const s = ['s1', 's3', 's2'][this.n]; me.cd[s] = 0; i[s] = true; }
    this.wait = 80;
    return i;
  }

  boss(i, me, foe, ux, uy, gap) {
    if (me.st !== 'idle') return i;
    if (this.wait-- > 0 || foe.st === 'down' || foe.st === 'getup') { const r = gap > 50 ? .8 : 0; i.mx = ux * r - uy * this.strafe * .3; i.my = uy * r + ux * this.strafe * .3; return i; }
    let opts;
    if (gap > 120) opts = ['b3', 'b3', this.phase > 1 ? 'b5' : 'b3'];
    else if (gap > 56) opts = ['b3', 'b2', 'b1', this.phase > 1 ? 'b5' : 'b2'];
    else opts = ['b1', 'b1', 'b2', 'b4'];
    opts = opts.filter(o => o !== this.last); if (!opts.length) opts = ['b1'];
    const id = opts[Math.floor(this.w.rnd() * opts.length)];
    this.last = id; this.w.start(me, id);
    this.wait = this.range(this.phase > 1 ? [34, 64] : [50, 90]);
    return i;
  }
}
