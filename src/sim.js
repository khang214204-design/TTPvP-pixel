// Luật trận đấu. File này không đụng tới hình, âm thanh hay trình duyệt,
// nên chạy được trong Node để kiểm thử và sau này chạy được trên máy chủ.
import { MOVES, MOD, WEAPONS, RULES as R } from './moves.js';

export const NO_INPUT = Object.freeze({ mx: 0, my: 0, guard: false, atk: false, dash: false, s1: false, s2: false, s3: false, s4: false, s5: false, ult: false, swap: false });
const TAU = Math.PI * 2;
export const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const PRESS = ['ult', 's1', 's2', 's3', 's4', 's5', 'swap', 'dash', 'atk'];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

// Trạng thái tạm thời, mỗi số là số khung còn lại (trừ shield là lượng máu khiên)
export const freshBuff = () => ({ shield: 0, shieldT: 0, power: 0, haste: 0, armorT: 0, regen: 0, regenAmt: 0, drain: 0, slow: 0, root: 0, burn: 0, bleed: 0 });

// Vũ khí quyết định chuỗi đánh thường và hai ô chiêu đầu
export function equip(f, i) {
  const k = f.def.kit; if (!k) { f.slots = {}; return; }
  f.wi = i; f.weapon = k.weapons[i]; const W = WEAPONS[f.weapon];
  const br = k.nhanh || {}, [a, b] = W.skills; f.step = k.step || R.step;
  f.combo = W.combo; f.slots = { s1: br[a] || a, s2: br[b] || b, s3: k.s3, s4: k.s4, s5: k.s5, ult: k.ult };
}

export function makeFighter(def, x, y, a, over = {}) {
  const f = {
    def, name: def.name, x, y, z: 0, vx: 0, vy: 0, a, side: 0,
    st: 'idle', t: 0, move: null, hitMask: 0, landed: false, moving: 0,
    hp: def.hp, hpMax: def.hp, sta: R.staMax, staWait: 0, qi: 0, cd: {}, swapCd: 0,
    mod: { ...MOD, ...def.mod }, el: def.el || null, buff: freshBuff(), elWait: 0, undying: def.mod?.undying || 0, step: R.step, own: { hits: 0, hurt: 0, calm: 0, blade: 0, swap: 0, sta: 0 },
    inv: 0, guardAge: 0, sinceGuard: 99, parryLen: R.parry, breakCd: 0,
    taken: 0, takenDmg: 0, posture: 0, postureWait: 0,
    buf: null, bufT: 0, immortal: false, floor: 0, atkId: 0, anim: 'idle',
    stats: { parry: 0, dodge: 0, maxCombo: 0, dmg: 0 },
    ...over,
  };
  equip(f, 0); opening(f);
  return f;
}
// Phần có sẵn khi vào trận, gọi lại mỗi hiệp
export function opening(f) {
  const m = f.mod; f.undying = m.undying; f.qi = Math.max(f.qi, m.startQi); f.own = { hits: 0, hurt: 0, calm: 0, blade: 0, swap: 0, sta: 0 };
  if (m.startShield) { f.buff.shield = m.startShield; f.buff.shieldT = 1200; }
}

export class World {
  constructor(a, b, seed = 1) {
    this.f = [a, b]; a.side = 0; b.side = 1;
    this.zones = []; this.shots = []; this.waves = []; this.dolls = []; this.events = [];
    this.stop = 0; this.slow = 0; this.t = 0; this.cine = null;
    this.live = true;       // false: cắt cảnh đang điều khiển, bỏ qua nút bấm
    this.seed = seed;
    this.arena = R.arena;
    this.peace = false;     // true: đang dạo map, không có đối thủ để tự ngắm
  }
  clearAir() { this.zones = []; this.shots = []; this.waves = []; this.dolls = []; }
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
    this.stepZones(); this.stepShots(); this.stepWaves(); this.stepDolls();
  }

  buffer(f, i) {
    const p = PRESS.find(k => i[k]);
    if (p) { f.buf = p; f.bufT = R.bufferFrames; } else if (f.bufT > 0 && --f.bufT === 0) f.buf = null;
  }
  take(f) { const b = f.buf; f.buf = null; f.bufT = 0; return b; }
  set(f, st) { f.st = st; f.t = 0; if (st !== 'attack') f.move = null; }

  start(f, id, i = NO_INPUT) {
    f.st = 'attack'; f.t = 0; f.move = id; f.hitMask = 0; f.landed = false; f.atkId++;
    const m = MOVES[id];
    if (m.cd) f.cd[id] = Math.round(m.cd * f.mod.cd);
    if (m.type === 'ult') f.qi = f.mod.ultBack;
    if (m.dodge) f.inv = Math.max(f.inv, m.dodge);
    if (m.steer && Math.hypot(i.mx, i.my) > .2) f.a = Math.atan2(i.my, i.mx); else this.face(f, 1);
    this.emit('start', { f, id });
  }
  face(f, k) {
    if (this.peace) return;
    const e = this.foe(f), want = Math.atan2(e.y - f.y, e.x - f.x);
    f.a += angDiff(want, f.a) * k;
  }
  canUse(f, id) { return MOVES[id].type === 'ult' ? f.qi >= 100 : !(f.cd[id] > 0); }
  spend(f, n) { if (f.sta < n) { this.emit('nosta', { f }); return false; } f.sta -= n; f.staWait = R.staDelay; return true; }

  dash(f, i) {
    const p = f.step; if (!this.spend(f, p.cost)) return false;
    this.set(f, 'dash'); f.gait = p;
    let dx = i.mx, dy = i.my;
    if (Math.hypot(dx, dy) < .2) { dx = -Math.cos(f.a); dy = -Math.sin(f.a); }
    const l = Math.hypot(dx, dy); f.dx = dx / l; f.dy = dy / l; f.inv = p.inv; f.didPerfect = false;
    this.emit('dash', { f });
    return true;
  }

  // Thử thực hiện nút đang chờ. from = trạng thái được phép huỷ.
  tryAction(f, i, { light = true, skill = true, dash = true } = {}) {
    const b = f.buf;
    if (!b) return false;
    if (b === 'atk') { if (!light) return false; this.take(f); this.start(f, f.combo || 'b1'); return true; }
    if (b === 'swap') { this.take(f); return this.swap(f); }
    if (b === 'dash') { if (!dash) return false; this.take(f); return this.dash(f, i); }
    if (!skill) return false;
    this.take(f);
    const id = f.slots[b]; if (!id) return false;
    if (!this.canUse(f, id)) { this.emit('notready', { f, id }); return false; }
    this.start(f, id, i); return true;
  }

  // Đổi vũ khí: thu được đòn đang đánh sau khi đã trúng, nên nối combo giữa hai vũ khí được
  swap(f) {
    if (!f.def.kit || f.swapCd > 0) return false;
    equip(f, 1 - f.wi); f.swapCd = R.swapCd;
    if (f.st === 'attack') this.set(f, 'idle');
    if (f.mod.swapPow && f.own.swap <= 0) { f.own.swap = 360; f.buff.power = Math.max(f.buff.power, f.mod.swapPow); f.buff.haste = Math.max(f.buff.haste, f.mod.swapPow); }
    this.emit('swap', { f }); return f.st !== 'idle';
  }

  // Tác động của chiêu lên chính người dùng
  applySelf(f, s) {
    const b = f.buff;
    if (s.heal) this.heal(f, s.heal);
    if (s.cost) f.hp = Math.max(1, f.hp - s.cost);
    if (s.shield) { b.shield = Math.max(b.shield, s.shield); b.shieldT = Math.max(b.shieldT, s.shieldT); }
    for (const k of ['power', 'haste', 'armorT', 'drain']) if (s[k]) b[k] = s[k];
    if (s.regen) { b.regen = s.regen; b.regenAmt = s.regenAmt; }
    if (s.qi) f.qi = Math.min(100, f.qi + s.qi);
    if (s.cleanse) b.slow = b.root = b.burn = b.bleed = 0;
    if (s.doll) { const old = this.dollOf(f), a = f.a; if (old) this.dolls = this.dolls.filter(q => q !== old); this.addDoll(f, f.x + Math.cos(a) * 26, f.y + Math.sin(a) * 26, s.doll); }
    if (s.switchDoll) {
      const q = this.dollOf(f), x0 = f.x, y0 = f.y;
      if (q) { f.x = q.x; f.y = q.y; q.x = x0; q.y = y0; } else { const a = this.peace ? f.a : f.a + Math.PI; this.addDoll(f, x0, y0, 260); f.x += Math.cos(a) * s.switchDoll; f.y += Math.sin(a) * s.switchDoll; }
      this.bound(f); this.face(f, 1); this.emit('blink', { f, x0, y0 });
    }
    if (s.blink) {
      const e = this.foe(f), dx = e.x - f.x, dy = e.y - f.y, d = Math.hypot(dx, dy) || 1, near = d < s.blink && !this.peace, x0 = f.x, y0 = f.y;
      const go = near ? d + e.def.r + f.def.r + 8 : 90, ux = this.peace ? Math.cos(f.a) : dx / d, uy = this.peace ? Math.sin(f.a) : dy / d;
      f.x += ux * go; f.y += uy * go; this.bound(f);
      this.face(f, 1); this.emit('blink', { f, x0, y0 });
    }
    this.emit('self', { f, s });
  }
  dollOf(f) { return this.dolls.find(q => q.f === f); }
  addDoll(f, x, y, life) { this.dolls.push({ f, x, y, a: f.a, t: 0, life, cd: 34, act: 0, vx: 0, vy: 0 }); this.emit('doll', { f, x, y }); }
  // Rối gỗ tự đuổi theo đối thủ, giơ tay báo trước rồi mới đập. Đòn của rối đỡ được.
  stepDolls() {
    for (const q of this.dolls) {
      const e = this.foe(q.f), dx = e.x - q.x, dy = e.y - q.y, d = Math.hypot(dx, dy) || 1; q.t++; if (q.cd > 0) q.cd--; if (q.act > 0) q.act--;
      q.vx = q.vy = 0; q.a += angDiff(Math.atan2(dy, dx), q.a) * .2;
      if (q.t > q.life || q.f.st === 'ko') { q.dead = true; this.emit('dollend', { f: q.f, x: q.x, y: q.y }); continue; }
      if (q.act > 0 || this.peace || e.st === 'ko') continue;
      if (d > 34 + e.def.r * .5) { q.vx = dx / d * 1.55; q.vy = dy / d * 1.55; q.x += q.vx; q.y += q.vy; }
      else if (q.cd <= 0 && e.st !== 'down' && e.st !== 'getup') {
        q.act = 44; q.cd = 84; const z = { t: 0, delay: 28, r: 30, kind: 'blue', dmg: 42, stun: 24, kb: 1.4, fx: 'doll' };
        this.zones.push({ f: q.f, z, x: q.x + dx / d * 20, y: q.y + dy / d * 20, r: z.r, t: 0, id: 'thaKhoi', dead: false });
      }
    }
    this.dolls = this.dolls.filter(q => !q.dead);
  }
  heal(f, n) { n *= f.mod.heal; const h = Math.min(f.hpMax - f.hp, n); if (h > 0) f.hp += h; return h; }

  // Bùa lợi và hại chạy theo thời gian, tính cả khi đang bị đánh
  tickBuff(f) {
    const b = f.buff, e = this.foe(f);
    if (f.st === 'ko' || f.st === 'puppet') return;
    if (f.swapCd > 0) f.swapCd--;
    if (f.elWait > 0) f.elWait--;
    for (const k of ['power', 'haste', 'armorT', 'slow', 'root']) if (b[k] > 0) b[k]--;
    if (b.shieldT > 0 && --b.shieldT === 0) b.shield = 0;
    if (b.regen > 0) { b.regen--; this.heal(f, b.regenAmt); }
    if (b.drain > 0) { b.drain--; f.hp = Math.max(1, f.hp - .16); }
    for (const k of ['burn', 'bleed']) if (b[k] > 0 && --b[k] % 24 === 0) { this.hurt(e, f, 6); this.emit('tick', { f, dmg: 6, k }); }
    const o = f.own; for (const k of ['blade', 'swap', 'sta']) if (o[k] > 0) o[k]--;
    if (++o.calm > R.idleHeal && f.mod.idleHeal && !this.peace) this.heal(f, f.mod.idleHeal);
  }

  act(f, i) {
    f.t++;
    this.tickBuff(f);
    for (const k in f.cd) if (f.cd[k] > 0) f.cd[k]--;
    if (f.breakCd > 0) f.breakCd--;
    if (f.inv > 0) f.inv--;
    if (f.staWait > 0) f.staWait--; else f.sta = Math.min(R.staMax, f.sta + R.staRegen * f.mod.sta * (f.st === 'guard' ? .5 : 1));
    if (f.postureWait > 0) f.postureWait--; else if (f.posture > 0 && f.st !== 'broken') f.posture = Math.max(0, f.posture - .12);
    if (f.st !== 'guard') f.sinceGuard++;
    let tx = 0, ty = 0, acc = .28;
    f.moving = 0;
    switch (f.st) {
      case 'idle': {
        if (this.tryAction(f, i)) break;
        if (i.guard && !f.def.heavy) {
          f.parryLen = f.sinceGuard > R.parryRest ? R.parry + f.mod.parry : R.parryMash;
          this.set(f, 'guard'); f.guardAge = 0; this.emit('guard', { f }); break;
        }
        this.face(f, .25);
        const l = Math.hypot(i.mx, i.my);
        if (l > .15) { if (this.peace) f.a += angDiff(Math.atan2(i.my, i.mx), f.a) * .25;
          const s = this.speed(f) * Math.min(1, l); tx = i.mx / l * s; ty = i.my / l * s; f.moving = s / f.def.speed; }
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
        if (f.t < m.track && !m.steer) this.face(f, .2);
        if (m.self) for (const s of m.self) if (f.t === s.t) this.applySelf(f, s);
        for (const h of m.hits) if (h.retrack && f.t > h.t - 24 && f.t < h.t - 7) this.face(f, .15);
        const e = this.foe(f), d = Math.hypot(e.x - f.x, e.y - f.y) - e.def.r - f.def.r;
        if (m.lunge && f.t >= m.lunge[0] && f.t < m.lunge[1]) {
          const close = m.rush || m.lunge[2] < 0 || this.peace ? 1 : clamp((d - 6) / 14, 0, 1);
          tx = Math.cos(f.a) * m.lunge[2] * close; ty = Math.sin(f.a) * m.lunge[2] * close; acc = .7;
        }
        for (const h of m.hits) if (h.lunge && f.t >= h.t - 8 && f.t < h.t) { const c = clamp((d - 6) / 14, 0, 1); tx = Math.cos(f.a) * h.lunge * c; ty = Math.sin(f.a) * h.lunge * c; acc = .7; }
        if (m.zones) m.zones.forEach((z, n) => { if (f.t === z.t) this.addZone(f, z, n); });
        if (m.shots) for (const s of m.shots) if (f.t === s.t) this.addShots(f, s);
        if (m.waves) for (const v of m.waves) if (f.t === v.t) { this.waves.push({ f, h: v, x: f.x, y: f.y, rad: 12, id: f.move }); this.emit('wave', { f, v }); }
        if (f.buf === 'atk' && m.next && f.t >= m.chain) { this.take(f); this.start(f, m.next); break; }
        if (f.t >= m.cancel) {
          if (f.buf === 'dash' || f.buf === 'swap') { if (this.tryAction(f, i)) break; if (f.st !== 'attack') break; }
          else if (f.buf && f.buf !== 'atk' && f.landed && f.slots[f.buf] !== f.move && this.tryAction(f, i, { light: false })) break;
        }
        if (f.t >= m.total) this.set(f, 'idle');
        break;
      }
      case 'dash': {
        const p = f.gait, on = p.len * .6, k = f.t < on ? 1 : 1 - (f.t - on) / (p.len - on);
        f.vx = f.dx * p.speed * k; f.vy = f.dy * p.speed * k; acc = 0;
        if (f.t === p.go) this.landStep(f, p);
        if (f.t > p.go && f.buf && f.buf !== 'dash' && this.tryAction(f, i)) break;
        if (f.t >= p.len) this.set(f, 'idle');
        break;
      }
      case 'hit':
        acc = .1;
        if (f.buf === 'dash' && f.breakCd <= 0 && f.sta >= R.breakCost) {
          this.take(f); this.spend(f, R.breakCost); f.breakCd = R.breakCd;
          const e = this.foe(f), a = Math.atan2(f.y - e.y, f.x - e.x);
          this.set(f, 'dash'); f.gait = R.step; f.dx = Math.cos(a); f.dy = Math.sin(a); f.inv = 26; f.didPerfect = true; this.endCombo(f);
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

  // Vừa hết lướt: thân pháp và cải mệnh có thể thêm giáp hoặc một lưỡi gió
  landStep(f, p) {
    if (p.armor) f.buff.armorT = Math.max(f.buff.armorT, p.armor);
    if (f.mod.dashBlade && f.own.blade <= 0 && !this.peace) { f.own.blade = 180; this.autoShot(f, 'blade', 30); }
  }
  // Đạn tự bay ra, không cần bấm. auto: không tính vào chuỗi đếm đòn để khỏi tự nuôi mình
  autoShot(f, look, dmg) {
    const e = this.foe(f), a = Math.atan2(e.y - f.y, e.x - f.x), h = { speed: 6, r: 8, life: 46, home: .03, kind: 'blue', dmg, stun: 14, kb: .8, look, auto: true };
    this.shots.push({ f, h, x: f.x + Math.cos(a) * f.def.r * 1.4, y: f.y + Math.sin(a) * f.def.r * 1.4, a, t: 0, id: 'auto', dead: false }); this.emit('shot', { f, s: h });
  }

  endCombo(f) { f.taken = 0; f.takenDmg = 0; }

  integrate(f) {
    f.x += f.vx; f.y += f.vy;
    if (f.st === 'puppet') return;
    this.bound(f);
  }
  bound(f) { const d = Math.hypot(f.x, f.y), m = this.arena - f.def.r; if (d > m) { f.x *= m / d; f.y *= m / d; } }
  speed(f) { const b = f.buff; return b.root > 0 ? 0 : f.def.speed * f.mod.speed * (f.boost || 1) * (b.slow > 0 ? R.slow : 1) * (b.haste > 0 ? R.haste : 1); }
  separate() {
    if (this.peace) return;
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
    const doll = z.at === 'doll' && this.dollOf(f);
    if (doll) { x = doll.x; y = doll.y; this.dolls = this.dolls.filter(q => q !== doll); this.emit('dollend', { f, x, y }); }
    else if (z.at === 'target' || z.at === 'doll') { const d = Math.hypot(e.x - f.x, e.y - f.y), k = Math.min(1, z.reach / (d || 1)); x += (e.x - f.x) * k; y += (e.y - f.y) * k; }
    if (z.ring) { const q = z.ring[1] * TAU + f.atkId * .7; x += Math.cos(q) * z.ring[0]; y += Math.sin(q) * z.ring[0]; }
    if (z.at === 'front') { x += Math.cos(f.a) * z.reach; y += Math.sin(f.a) * z.reach; f.a = Math.atan2(y - f.y, x - f.x); }
    const r = z.r * f.mod.zone;
    this.zones.push({ f, z, x, y, r, t: 0, id: f.move, atk: f.atkId, dead: false });
    this.emit('zone', { f, x, y, r, n, fx: z.fx });
  }
  addShots(f, s) {
    const fan = s.spread >= TAU - .01;
    for (let k = 0; k < s.n; k++) {
      const u = fan ? k / s.n * TAU : s.n > 1 ? (k / (s.n - 1) - .5) * s.spread : 0, a = f.a + u + (s.off || 0) + (s.turn || 0);
      this.shots.push({ f, h: s, x: f.x + Math.cos(a) * f.def.r * 1.4, y: f.y + Math.sin(a) * f.def.r * 1.4, a, t: 0, id: f.move, dead: false });
    }
    this.emit('shot', { f, s });
  }
  stepShots() {
    for (const q of this.shots) {
      const h = q.h, e = this.foe(q.f), dx = e.x - q.x, dy = e.y - q.y, d = Math.hypot(dx, dy);
      if (++q.t > h.life || Math.hypot(q.x, q.y) > this.arena + 30) { q.dead = true; continue; }
      if (h.home && d > 24 && e.st !== 'ko' && !this.peace) q.a += clamp(angDiff(Math.atan2(dy, dx), q.a), -h.home, h.home);
      q.x += Math.cos(q.a) * h.speed; q.y += Math.sin(q.a) * h.speed;
      if (d > h.r + e.def.r + h.speed || e.st === 'down' || e.st === 'getup') continue;
      const res = this.resolve(q.f, e, h, q.a, true); if (!res) continue;
      // Parry trúng đạn thì đánh bật nó về phía người bắn
      if (res === 'parry') { q.f = e; q.a = Math.atan2(-dy, -dx) + Math.PI; const g = this.foe(e); q.a = Math.atan2(g.y - q.y, g.x - q.x); q.t = 0; q.x += Math.cos(q.a) * 14; q.y += Math.sin(q.a) * 14; }
      else { q.dead = true; this.emit('shothit', { f: q.f, x: q.x, y: q.y, s: h }); }
    }
    this.shots = this.shots.filter(q => !q.dead);
  }
  stepWaves() {
    for (const q of this.waves) {
      q.rad += q.h.speed; const e = this.foe(q.f), dx = e.x - q.x, dy = e.y - q.y;
      if (!q.hit && Math.abs(Math.hypot(dx, dy) - q.rad) < 6 + e.def.r * .6 && this.resolve(q.f, e, q.h, Math.atan2(dy, dx), true)) q.hit = true;
    }
    this.waves = this.waves.filter(q => q.rad < q.h.r && q.f.st !== 'ko' && q.f.st !== 'broken');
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
      if (q.hot && q.z.dur) { this.stepField(q); continue; }
      if (q.hot) {
        const e = this.foe(q.f), d = Math.hypot(e.x - q.x, e.y - q.y);
        if (d <= q.r + e.def.r * .5 && this.resolve(q.f, e, q.z, Math.atan2(e.y - q.y, e.x - q.x), true) || q.t > q.z.delay + 3) q.dead = true;
      }
    }
    this.zones = this.zones.filter(q => !q.dead);
  }

  // Trận pháp tồn tại lâu: mỗi nhịp gây chút sát thương, không làm choáng nên không khoá được ai
  stepField(q) {
    const z = q.z, e = this.foe(q.f), k = q.t - z.delay, dx = q.x - e.x, dy = q.y - e.y, d = Math.hypot(dx, dy), inside = d < q.r + e.def.r * .3 && !['ko', 'puppet', 'down'].includes(e.st);
    if (inside && z.suck && !e.def.heavy && e.inv <= 0 && d > 4) { e.x += dx / d * z.suck; e.y += dy / d * z.suck; }
    if (k % z.tick === 0) {
      if (inside && e.inv <= 0 && !this.cine) { const n = Math.round(z.dmg * q.f.mod.skill * e.mod.taken); this.status(e, z.st); q.f.qi = Math.min(100, q.f.qi + .8); this.hurt(q.f, e, n); this.emit('tick', { f: e, dmg: n, k: 'field' }); }
      if (z.aura && Math.hypot(q.f.x - q.x, q.f.y - q.y) < q.r && q.f.st !== 'ko') { q.f.sta = Math.min(R.staMax, q.f.sta + z.aura.sta); q.f.qi = Math.min(100, q.f.qi + z.aura.qi); this.heal(q.f, z.aura.heal); }
    }
    if (k >= z.dur) q.dead = true;
  }
  status(e, st) { if (!st || e.def.heavy && st.root) return; for (const k in st) e.buff[k] = Math.max(e.buff[k], Math.round(st[k] * (1 - e.mod.resist))); }

  // Trả về true khi đòn đã được tính (trúng, bị đỡ hoặc né chuẩn).
  resolve(f, e, h, a, zone = false) {
    if (e.st === 'ko' || e.st === 'puppet' || e.st === 'thrown') return true;
    if (e.inv > 0) {
      if (e.st === 'dash' && !e.didPerfect && e.t <= R.perfect + e.mod.perfect) {
        e.didPerfect = true; e.qi = Math.min(100, e.qi + 14); e.sta = Math.min(R.staMax, e.sta + 1);
        e.stats.dodge++; if (e.mod.dodgePow) e.buff.power = Math.max(e.buff.power, e.mod.dodgePow); this.slow = 34; this.emit('perfect', { f: e });
        return true;
      }
      return false;   // vẫn có thể trúng nếu hết bất tử khi đòn còn hiệu lực
    }
    const facing = Math.abs(angDiff(a + Math.PI, e.a)) < 1.9;
    if (e.st === 'guard' && h.kind !== 'red' && facing) {
      if (e.guardAge <= e.parryLen) { this.parry(f, e, zone); return 'parry'; }
      if (h.kind === 'normal' && !zone) {
        this.set(f, 'grab'); f.landed = true; this.set(e, 'thrown'); e.vx = e.vy = 0; this.stop = 5;
        this.emit('guardbreak', { f, e }); return true;
      }
      e.vx = Math.cos(a) * 3; e.vy = Math.sin(a) * 3; f.landed = true; this.stop = 4;
      e.qi = Math.min(100, e.qi + 3);
      if (e.mod.thorn) { this.hurt(e, f, e.mod.thorn); this.emit('tick', { f, dmg: e.mod.thorn, k: 'thorn' }); }
      this.emit('block', { f, e, a, zone }); return true;
    }
    if (h.ult) { this.beginUlt(f, e, h); return true; }
    f.landed = true;
    this.damage(f, e, h, a);
    return true;
  }

  parry(f, e, zone) {
    e.qi = Math.min(100, e.qi + 20); e.sta = Math.min(R.staMax, e.sta + 1); e.stats.parry++;
    if (e.mod.parryHeal) this.heal(e, e.mod.parryHeal); if (e.mod.parryPow) e.buff.power = Math.max(e.buff.power, e.mod.parryPow);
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
    const m = e.st === 'attack' ? MOVES[e.move] : null, b = e.buff, from = f.st === 'attack' ? MOVES[f.move] : null, skill = h.kind !== 'normal';
    const armored = e.def.heavy ? e.st !== 'broken' : m && (m.superArmor || m.armor && h.kind === 'normal') && !h.launchThrough || (b.shield > 0 || b.armorT > 0) && !h.launchThrough;
    e.taken++;
    let dmg = h.dmg * Math.max(.4, 1 - .07 * (e.taken - 1));
    if (e.def.heavy && e.st === 'broken') dmg *= 1.35;
    if (m && armored && !e.def.heavy && (m.superArmor || m.armor && h.kind === 'normal')) dmg *= .6;
    if (b.armorT > 0) dmg *= .7;
    dmg *= (skill ? f.mod.skill : f.mod.light) * e.mod.taken * (f.buff.power > 0 ? R.power : 1) * (skill && f.el === 'kim' ? 1.1 : 1) * this.edge(f, e);
    dmg = Math.round(dmg);
    this.hurt(f, e, dmg);
    this.status(e, h.st);
    const steal = f.mod.steal + (h.steal || 0); if (steal) this.heal(f, dmg * steal);
    if (skill && f.el && f.elWait <= 0) this.element(f, e, dmg);
    this.proc(f, e, h, skill);
    f.stats.maxCombo = Math.max(f.stats.maxCombo, e.taken);
    f.qi = Math.min(100, f.qi + dmg * .075 * f.mod.qi); e.qi = Math.min(100, e.qi + dmg * .05 * e.mod.qi);
    const big = h.dmg >= 55;
    this.stop = Math.max(this.stop, big ? 7 : 4);
    this.emit('hit', { f, e, a, dmg, big, armored, kind: h.kind, n: e.taken });
    if (e.st === 'ko') return;
    if (e.def.heavy) {
      if (e.st === 'broken') return;
      this.addPosture(e, (skill ? 7 : from?.heavy ? 4 : 2.5) + (h.post || 0) * .6 + (skill && f.el === 'kim' ? 2 : 0));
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

  // Bị động làm đòn mạnh yếu theo tình thế
  edge(f, e) {
    const m = f.mod, gap = Math.hypot(e.x - f.x, e.y - f.y) - e.def.r - f.def.r;
    return 1 + (f.hp < f.hpMax * R.lowHp ? m.lowPow : 0) + (e.taken >= 4 ? m.comboPow : 0) + (gap < R.near ? m.nearPow : gap > R.far ? m.farPow : 0);
  }
  // Bị động đếm đòn: phi kiếm, chuông vàng, trả thể lực, rút hồi chiêu
  proc(f, e, h, skill) {
    const m = f.mod, o = f.own; e.own.calm = 0;
    if (!h.auto && m.flySword && ++o.hits >= R.swordHits / m.flySword) { o.hits = 0; this.autoShot(f, 'sword', 32); }
    if (e.mod.hitShield && ++e.own.hurt >= R.shieldHits) { e.own.hurt = 0; e.buff.shield = Math.max(e.buff.shield, e.mod.hitShield); e.buff.shieldT = 300; this.emit('self', { f: e, s: { shield: 1 } }); }
    if (skill && m.skillSta && o.sta <= 0) { o.sta = 120; f.sta = Math.min(R.staMax, f.sta + m.skillSta); }
    if (!skill && m.lightCd) for (const k in f.cd) f.cd[k] = Math.max(0, f.cd[k] - m.lightCd);
  }

  // Linh căn: mỗi hành một hiệu ứng khi chiêu trúng, cách nhau ít nhất 1 giây
  element(f, e, dmg) {
    f.elWait = 60 - f.mod.elFast;
    if (f.el === 'moc') this.heal(f, dmg * .2);
    else if (f.el === 'thuy') this.status(e, { slow: 110 });
    else if (f.el === 'hoa') this.status(e, { burn: 97 });
    else if (f.el === 'tho' && f.buff.shield < 12) { f.buff.shield = 12; f.buff.shieldT = Math.max(f.buff.shieldT, 200); }
    this.emit('element', { f, e, el: f.el });
  }

  hurt(f, e, dmg) {
    const b = e.buff;
    if (e.st === 'ko') return;
    if (b.shield > 0) { const s = Math.min(b.shield, dmg); b.shield -= s; dmg -= s; if (b.shield <= 0) { b.shieldT = 0; this.emit('shieldbreak', { f: e }); } }
    f.stats.dmg += dmg; e.takenDmg += dmg;
    e.hp -= dmg;
    if (e.immortal) { e.hp = Math.max(1, e.hp); return; }
    if (e.hp <= e.floor && e.undying && !e.floor) { e.undying--; e.hp = 1; e.inv = Math.max(e.inv, 70); this.emit('undying', { f: e }); return; }
    if (e.hp <= e.floor) {
      e.hp = e.floor; this.set(e, 'ko'); this.clearAir(); this.slow = 50; this.stop = 14;
      this.emit('ko', { f: e, by: f });
    }
  }

  beginUlt(f, e, h) {
    const id = typeof h.ult === 'string' ? h.ult : f.slots.ult || 'doanVan';
    this.cine = { f, e, h, id, style: MOVES[id].cine, t: 0, len: 92 };
    f.vx = f.vy = e.vx = e.vy = 0;
    this.emit('ultbegin', { f, e });
  }
  stepCine() {
    const c = this.cine; c.t++;
    if (c.t === 26 || c.t === 34 || c.t === 42 || c.t === 50) this.emit('ultcut', { f: c.f, e: c.e, n: (c.t - 26) / 8, style: c.style });
    if (c.t === 14 && c.style === 'beat') { const a = c.f.a; c.f.x = c.e.x - Math.cos(a) * (c.e.def.r + 16); c.f.y = c.e.y - Math.sin(a) * (c.e.def.r + 16); }
    if (c.t === 14 && (c.style === 'cut' || c.style === 'blood')) { // lướt xuyên qua đối thủ
      const a = c.f.a; c.f.x = c.e.x + Math.cos(a) * 44; c.f.y = c.e.y + Math.sin(a) * 44;
      this.bound(c.f);
    }
    if (c.t < c.len) return;
    this.cine = null;
    const { f, e, h } = c, a = f.a;
    this.set(f, 'attack'); f.move = c.id; f.t = MOVES[c.id].resume; f.hitMask = 1;
    this.emit('ultend', { f, e, style: c.style });
    this.damage(f, e, { ...h, dmg: h.dmg, ult: false, kb: 4, launch: true, launchThrough: true, stun: 40 }, c.style === 'beat' ? a : Math.atan2(e.y - f.y, e.x - f.x));
    if (e.def.heavy) this.addPosture(e, 25);
  }
}
