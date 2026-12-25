// Luật trận đấu. File này không đụng tới hình, âm thanh hay trình duyệt,
// nên chạy được trong Node để kiểm thử và sau này chạy được trên máy chủ.
import { MOVES, RULES as R } from './moves.js';

export const NO_INPUT = Object.freeze({ mx: 0, my: 0, guard: false, atk: false, dash: false, s1: false, s2: false, s3: false, ult: false });
const TAU = Math.PI * 2;
export const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export function makeFighter(def, x, y, a, over = {}) {
  return {
    def, name: def.name, x, y, z: 0, vx: 0, vy: 0, a, side: 0,
    st: 'idle', t: 0, move: null, hitMask: 0, landed: false, moving: 0,
    hp: def.hp, hpMax: def.hp, sta: R.staMax, staWait: 0, qi: 0, cd: { s1: 0, s2: 0, s3: 0 },
    inv: 0, guardAge: 0, sinceGuard: 99, parryLen: R.parry, breakCd: 0,
    taken: 0, takenDmg: 0, posture: 0, postureWait: 0,
    buf: null, bufT: 0, immortal: false, floor: 0, atkId: 0, anim: 'idle',
    stats: { parry: 0, dodge: 0, maxCombo: 0, dmg: 0 },
    ...over,
  };
}

export class World {
  constructor(a, b, seed = 1) {
    this.f = [a, b]; a.side = 0; b.side = 1;
    this.zones = []; this.events = [];
    this.stop = 0; this.slow = 0; this.t = 0; this.cine = null;
    this.live = true;       // false: cắt cảnh đang điều khiển, bỏ qua nút bấm
    this.seed = seed;
  }
  rnd() { this.seed = (this.seed * 1664525 + 1013904223) >>> 0; return this.seed / 4294967296; }
  emit(type, o = {}) { this.events.push({ type, ...o }); }
  foe(f) { return this.f[1 - f.side]; }

  step(inputs) {
    this.t++;
    for (const f of this.f) this.buffer(f, this.live ? inputs[f.side] : NO_INPUT);
    if (this.cine) { this.stepCine(); return; }
    if (this.stop > 0) { this.stop--; return; }
    if (this.slow > 0) this.slow--;
    // Đổi người xử lý trước theo từng khung để không bên nào được lợi
    const order = this.t & 1 ? this.f : [this.f[1], this.f[0]];
    for (const f of order) this.act(f, this.live ? inputs[f.side] : NO_INPUT);
    for (const f of this.f) this.integrate(f);
    this.separate();
    // Gom đòn của cả hai rồi mới tính, nên chém cùng lúc thì cả hai cùng trúng
    const hits = order.flatMap(f => f.st === 'attack' ? this.findHits(f) : []);
    for (const q of hits) if (!this.cine && this.resolve(q.f, q.e, q.h, q.a) && q.f.atkId === q.id) q.f.hitMask |= 1 << q.n;
    this.stepZones();
  }

  buffer(f, i) {
    const p = i.ult ? 'ult' : i.s1 ? 's1' : i.s2 ? 's2' : i.s3 ? 's3' : i.dash ? 'dash' : i.atk ? 'atk' : null;
    if (p) { f.buf = p; f.bufT = R.bufferFrames; } else if (f.bufT > 0 && --f.bufT === 0) f.buf = null;
  }
  take(f) { const b = f.buf; f.buf = null; f.bufT = 0; return b; }
  set(f, st) { f.st = st; f.t = 0; if (st !== 'attack') f.move = null; }

  start(f, id) {
    f.st = 'attack'; f.t = 0; f.move = id; f.hitMask = 0; f.landed = false; f.atkId++;
    const m = MOVES[id];
    if (m.cd) f.cd[id] = m.cd;
    if (id === 'ult') f.qi = 0;
    this.face(f, 1);
    this.emit('start', { f, id });
  }
  face(f, k) {
    const e = this.foe(f), want = Math.atan2(e.y - f.y, e.x - f.x);
    f.a += angDiff(want, f.a) * k;
  }
  canUse(f, id) { return id === 'ult' ? f.qi >= 100 : !(f.cd[id] > 0); }
  spend(f, n) { if (f.sta < n) { this.emit('nosta', { f }); return false; } f.sta -= n; f.staWait = R.staDelay; return true; }

  dash(f, i) {
    if (!this.spend(f, 1)) return false;
    this.set(f, 'dash');
    let dx = i.mx, dy = i.my;
    if (Math.hypot(dx, dy) < .2) { dx = -Math.cos(f.a); dy = -Math.sin(f.a); }
    const l = Math.hypot(dx, dy); f.dx = dx / l; f.dy = dy / l; f.inv = R.dashInv; f.didPerfect = false;
    this.emit('dash', { f });
    return true;
  }

  // Thử thực hiện nút đang chờ. from = trạng thái được phép huỷ.
  tryAction(f, i, { light = true, skill = true, dash = true } = {}) {
    const b = f.buf;
    if (!b) return false;
    if (b === 'atk') { if (!light) return false; this.take(f); this.start(f, f.def.heavy ? 'b1' : 'l1'); return true; }
    if (b === 'dash') { if (!dash) return false; this.take(f); return this.dash(f, i); }
    if (!skill) return false;
    this.take(f);
    if (!this.canUse(f, b)) { this.emit('notready', { f, id: b }); return false; }
    this.start(f, b); return true;
  }

  act(f, i) {
    f.t++;
    for (const k in f.cd) if (f.cd[k] > 0) f.cd[k]--;
    if (f.breakCd > 0) f.breakCd--;
    if (f.inv > 0) f.inv--;
    if (f.staWait > 0) f.staWait--; else f.sta = Math.min(R.staMax, f.sta + R.staRegen * (f.st === 'guard' ? .5 : 1));
    if (f.postureWait > 0) f.postureWait--; else if (f.posture > 0 && f.st !== 'broken') f.posture = Math.max(0, f.posture - .12);
    if (f.st !== 'guard') f.sinceGuard++;
    let tx = 0, ty = 0, acc = .28;
    f.moving = 0;
    switch (f.st) {
      case 'idle': {
        if (this.tryAction(f, i)) break;
        if (i.guard && !f.def.heavy) {
          f.parryLen = f.sinceGuard > R.parryRest ? R.parry : R.parryMash;
          this.set(f, 'guard'); f.guardAge = 0; this.emit('guard', { f }); break;
        }
        this.face(f, .25);
        const l = Math.hypot(i.mx, i.my);
        if (l > .15) { const s = f.def.speed * Math.min(1, l) * (f.boost || 1); tx = i.mx / l * s; ty = i.my / l * s; f.moving = s / f.def.speed; }
        break;
      }
      case 'guard': {
        f.guardAge++;
        this.face(f, .3);
        if (f.buf === 'dash' || f.guardAge > R.guardMin) if (this.tryAction(f, i)) break;
        if (!i.guard && f.guardAge >= R.guardMin) { this.set(f, 'idle'); f.sinceGuard = 0; break; }
        const l = Math.hypot(i.mx, i.my);
        if (l > .15) { tx = i.mx / l * .7; ty = i.my / l * .7; f.moving = .4; }
        break;
      }
      case 'attack': {
        const m = MOVES[f.move];
        if (f.t < m.track) this.face(f, .2);
        for (const h of m.hits) if (h.retrack && f.t > h.t - 24 && f.t < h.t - 7) this.face(f, .15);
        const e = this.foe(f), d = Math.hypot(e.x - f.x, e.y - f.y) - e.def.r - f.def.r;
        if (m.lunge && f.t >= m.lunge[0] && f.t < m.lunge[1]) {
          const close = m.type === 'ult' || f.move === 'b3' ? 1 : clamp((d - 6) / 14, 0, 1);
          tx = Math.cos(f.a) * m.lunge[2] * close; ty = Math.sin(f.a) * m.lunge[2] * close; acc = .7;
        }
        for (const h of m.hits) if (h.lunge && f.t >= h.t - 8 && f.t < h.t) { const c = clamp((d - 6) / 14, 0, 1); tx = Math.cos(f.a) * h.lunge * c; ty = Math.sin(f.a) * h.lunge * c; acc = .7; }
        if (m.zones) m.zones.forEach((z, n) => { if (f.t === z.t) this.addZone(f, z, n); });
        if (f.buf === 'atk' && m.next && f.t >= m.chain) { this.take(f); this.start(f, m.next); break; }
        if (f.t >= m.cancel) {
          if (f.buf === 'dash') { if (this.tryAction(f, i)) break; }
          else if (f.buf && f.buf !== 'atk' && f.landed && f.buf !== f.move && this.tryAction(f, i, { light: false })) break;
        }
        if (f.t >= m.total) this.set(f, 'idle');
        break;
      }
      case 'dash': {
        const k = f.t < 12 ? 1 : 1 - (f.t - 12) / (R.dash - 12);
        f.vx = f.dx * R.dashSpeed * k; f.vy = f.dy * R.dashSpeed * k; acc = 0;
        if (f.t > 11 && f.buf && f.buf !== 'dash' && this.tryAction(f, i)) break;
        if (f.t >= R.dash) this.set(f, 'idle');
        break;
      }
      case 'hit':
        acc = .1;
        if (f.buf === 'dash' && f.breakCd <= 0 && f.sta >= R.breakCost) {
          this.take(f); this.spend(f, R.breakCost); f.breakCd = R.breakCd;
          const e = this.foe(f), a = Math.atan2(f.y - e.y, f.x - e.x);
          this.set(f, 'dash'); f.dx = Math.cos(a); f.dy = Math.sin(a); f.inv = 26; f.didPerfect = true; this.endCombo(f);
          this.emit('break', { f }); break;
        }
        if (f.t >= f.stun) { this.set(f, 'idle'); this.endCombo(f); }
        break;
      case 'down':
        acc = f.t < 16 ? .06 : .3;
        if (f.t >= 46) { this.set(f, 'getup'); f.inv = 26; this.endCombo(f); }
        break;
      case 'getup': if (f.t >= 16) this.set(f, 'idle'); break;
      case 'stagger': if (f.t >= f.stun) { this.set(f, 'idle'); this.endCombo(f); } break;
      case 'broken': if (f.t >= 190) { this.set(f, 'idle'); f.posture = 0; this.endCombo(f); } break;
      case 'grab': {
        const e = this.foe(f);
        if (f.t < 20 && e.st === 'thrown') {
          const a = f.a - f.t * .16; e.x += (f.x + Math.cos(a) * 24 - e.x) * .5; e.y += (f.y + Math.sin(a) * 24 - e.y) * .5; f.a = a + .001;
        }
        if (f.t === 20 && e.st === 'thrown') { const a = Math.atan2(e.y - f.y, e.x - f.x); f.a = a; this.damage(f, e, { dmg: 85, stun: 30, kb: 7, launch: true, kind: 'normal' }, a); this.emit('throw', { f, e }); }
        if (f.t >= 34) this.set(f, 'idle');
        break;
      }
      case 'thrown': if (f.t > 40) this.set(f, 'idle'); break;
      case 'ko': acc = .06; break;
      case 'puppet': acc = 0; f.moving = f.anim === 'walk' ? 1 : 0; break;
    }
    if (acc) { f.vx += (tx - f.vx) * acc; f.vy += (ty - f.vy) * acc; }
  }

  endCombo(f) { f.taken = 0; f.takenDmg = 0; }

  integrate(f) {
    f.x += f.vx; f.y += f.vy;
    if (f.st === 'puppet') return;
    const d = Math.hypot(f.x, f.y), m = R.arena - f.def.r;
    if (d > m) { f.x *= m / d; f.y *= m / d; }
  }
  separate() {
    const [a, b] = this.f, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, m = a.def.r + b.def.r;
    const ghost = f => f.st === 'dash' || f.st === 'puppet' || f.st === 'thrown' || f.st === 'ko' || f.st === 'down';
    if (d >= m || ghost(a) || ghost(b)) return;
    const wa = a.def.heavy ? .1 : b.def.heavy ? .9 : .5, p = m - d;
    a.x -= dx / d * p * wa; a.y -= dy / d * p * wa; b.x += dx / d * p * (1 - wa); b.y += dy / d * p * (1 - wa);
  }

  findHits(f) {
    const m = MOVES[f.move], e = this.foe(f), out = [];
    m.hits.forEach((h, n) => {
      if (f.t === h.t) this.emit('swing', { f, id: f.move, n, h });
      if (f.hitMask & (1 << n) || f.t < h.t || f.t > (h.until ?? h.t + 2)) return;
      const dx = e.x - f.x, dy = e.y - f.y, d = Math.hypot(dx, dy) - e.def.r, a = Math.atan2(dy, dx), s = h.shape;
      if (s.circle ? d <= s.circle : d <= s.arc && (Math.abs(angDiff(a, f.a)) <= s.half || d < 4)) out.push({ f, e, h, a, n, id: f.atkId });
    });
    return out;
  }

  addZone(f, z, n) {
    const e = this.foe(f); let x = f.x, y = f.y;
    if (z.at === 'target') { const d = Math.hypot(e.x - f.x, e.y - f.y), k = Math.min(1, z.reach / (d || 1)); x += (e.x - f.x) * k; y += (e.y - f.y) * k; }
    if (z.at === 'front') { x += Math.cos(f.a) * z.reach; y += Math.sin(f.a) * z.reach; f.a = Math.atan2(y - f.y, x - f.x); }
    this.zones.push({ f, z, x, y, r: z.r, t: 0, id: f.move, atk: f.atkId, dead: false });
    this.emit('zone', { f, x, y, r: z.r, n, fx: z.fx });
  }
  stepZones() {
    for (const q of this.zones) {
      // Boss bị phá thế thì vùng đang tụ cũng tan
      if (q.f.st === 'broken' || q.f.st === 'ko') { q.dead = true; continue; }
      q.t++;
      if (q.t === q.z.delay) {
        this.emit('burst', { f: q.f, x: q.x, y: q.y, r: q.r, fx: q.z.fx });
        q.hot = true;
      }
      if (q.hot) {
        const e = this.foe(q.f), d = Math.hypot(e.x - q.x, e.y - q.y);
        if (d <= q.r + e.def.r * .5 && this.resolve(q.f, e, q.z, Math.atan2(e.y - q.y, e.x - q.x), true)) q.hot = false;
        if (q.t > q.z.delay + 3) q.dead = true;
      }
    }
    this.zones = this.zones.filter(q => !q.dead);
  }

  // Trả về true khi đòn đã được tính (trúng, bị đỡ hoặc né chuẩn).
  resolve(f, e, h, a, zone = false) {
    if (e.st === 'ko' || e.st === 'puppet' || e.st === 'thrown') return true;
    if (e.inv > 0) {
      if (e.st === 'dash' && !e.didPerfect && e.t <= R.perfect) {
        e.didPerfect = true; e.qi = Math.min(100, e.qi + 14); e.sta = Math.min(R.staMax, e.sta + 1);
        e.stats.dodge++; this.slow = 34; this.emit('perfect', { f: e });
        return true;
      }
      return false;   // vẫn có thể trúng nếu hết bất tử khi đòn còn hiệu lực
    }
    const facing = Math.abs(angDiff(a + Math.PI, e.a)) < 1.9;
    if (e.st === 'guard' && h.kind !== 'red' && facing) {
      if (e.guardAge <= e.parryLen) { this.parry(f, e, zone); return true; }
      if (h.kind === 'normal') {
        this.set(f, 'grab'); f.landed = true; this.set(e, 'thrown'); e.vx = e.vy = 0; this.stop = 5;
        this.emit('guardbreak', { f, e }); return true;
      }
      e.vx = Math.cos(a) * 3; e.vy = Math.sin(a) * 3; f.landed = true; this.stop = 4;
      e.qi = Math.min(100, e.qi + 3);
      this.emit('block', { f, e, a }); return true;
    }
    if (h.ult) { this.beginUlt(f, e, h); return true; }
    f.landed = true;
    this.damage(f, e, h, a);
    return true;
  }

  parry(f, e, zone) {
    e.qi = Math.min(100, e.qi + 20); e.sta = Math.min(R.staMax, e.sta + 1); e.stats.parry++;
    this.set(e, 'idle'); e.inv = 14; e.sinceGuard = 99; this.stop = 10; this.slow = 20;
    if (!zone) {
      if (f.def.heavy) { this.addPosture(f, 34); f.vx = -Math.cos(f.a) * 2; f.vy = -Math.sin(f.a) * 2; }
      else { this.set(f, 'stagger'); f.stun = 58; f.vx = -Math.cos(f.a) * 3.5; f.vy = -Math.sin(f.a) * 3.5; }
    }
    this.emit('parry', { f: e, e: f });
  }

  addPosture(e, n) {
    if (e.st === 'broken' || e.st === 'ko') return;
    e.posture += n; e.postureWait = 150;
    if (e.posture >= 100) { e.posture = 100; this.set(e, 'broken'); this.slow = 30; this.emit('broken', { f: e }); }
  }

  damage(f, e, h, a) {
    const m = e.st === 'attack' ? MOVES[e.move] : null;
    const armored = e.def.heavy ? e.st !== 'broken' : m && (m.superArmor || m.armor && h.kind === 'normal') && !h.launchThrough;
    e.taken++;
    let dmg = h.dmg * Math.max(.4, 1 - .07 * (e.taken - 1));
    if (e.def.heavy && e.st === 'broken') dmg *= 1.35;
    if (armored && !e.def.heavy) dmg *= .6;
    dmg = Math.round(dmg);
    this.hurt(f, e, dmg);
    f.stats.maxCombo = Math.max(f.stats.maxCombo, e.taken);
    f.qi = Math.min(100, f.qi + dmg * .075); e.qi = Math.min(100, e.qi + dmg * .05);
    const big = h.dmg >= 55;
    this.stop = Math.max(this.stop, big ? 7 : 4);
    this.emit('hit', { f, e, a, dmg, big, armored, kind: h.kind, n: e.taken });
    if (e.st === 'ko') return;
    if (e.def.heavy) {
      if (e.st === 'broken') return;
      this.addPosture(e, h.kind === 'normal' ? 2.5 : 7);
      if (e.taken > 1 && e.st !== 'broken') e.taken = 1;   // Boss không bị khoá combo nên không giảm sát thương
      return;
    }
    if (armored) return;
    const kb = h.kb;
    e.vx = Math.cos(a) * kb; e.vy = Math.sin(a) * kb;
    if (h.pull) { e.vx = -Math.cos(a) * h.pull; e.vy = -Math.sin(a) * h.pull; }
    if (h.launch || e.taken >= R.maxCombo) { this.set(e, 'down'); e.inv = 46; e.fallA = a; }
    else { this.set(e, 'hit'); e.stun = Math.max(12, h.stun - Math.max(0, e.taken - 4) * 1.5); }
  }

  hurt(f, e, dmg) {
    f.stats.dmg += dmg; e.takenDmg += dmg;
    e.hp -= dmg;
    if (e.immortal) { e.hp = Math.max(1, e.hp); return; }
    if (e.hp <= e.floor) {
      e.hp = e.floor; this.set(e, 'ko'); this.zones = []; this.slow = 50; this.stop = 14;
      this.emit('ko', { f: e, by: f });
    }
  }

  beginUlt(f, e, h) {
    this.cine = { f, e, h, t: 0, len: 92 };
    f.vx = f.vy = e.vx = e.vy = 0;
    this.emit('ultbegin', { f, e });
  }
  stepCine() {
    const c = this.cine; c.t++;
    if (c.t === 26 || c.t === 34 || c.t === 42 || c.t === 50) this.emit('ultcut', { f: c.f, e: c.e, n: (c.t - 26) / 8 });
    if (c.t === 14) { // lướt xuyên qua đối thủ
      const a = c.f.a; c.f.x = c.e.x + Math.cos(a) * 44; c.f.y = c.e.y + Math.sin(a) * 44;
      const d = Math.hypot(c.f.x, c.f.y), m = R.arena - c.f.def.r; if (d > m) { c.f.x *= m / d; c.f.y *= m / d; }
    }
    if (c.t < c.len) return;
    this.cine = null;
    const { f, e, h } = c, a = f.a;
    this.set(f, 'attack'); f.move = 'ult'; f.t = 44; f.hitMask = 1;
    this.emit('ultend', { f, e });
    this.damage(f, e, { ...h, dmg: h.dmg, ult: false, kb: 4, launch: true, launchThrough: true, stun: 40 }, a);
    if (e.def.heavy) this.addPosture(e, 25);
  }
}
