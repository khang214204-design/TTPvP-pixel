import { at, view } from './view.js';
// Gom bàn phím, chuột và cảm ứng về cùng một dạng nút bấm cho luật trận đấu.
const KEY = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyJ: 'atk', KeyK: 'guard', KeyL: 'dash', Space: 'dash', KeyU: 's1', KeyI: 's2', KeyO: 's3', KeyP: 's4', KeyY: 's5', KeyQ: 'swap', KeyE: 'atk', KeyH: 'ult' };
const EDGE = ['atk', 'dash', 's1', 's2', 's3', 's4', 's5', 'swap', 'ult'];
export class Input {
  constructor(stage, stick, knob, buttons, onTouch) {
    this.held = {}; this.edge = {}; this.any = false; this.sx = this.sy = 0; this.sid = null; this.onTouch = onTouch; this.enabled = true;
    addEventListener('keydown', e => { const k = KEY[e.code]; if (!k || !this.enabled || e.target.closest?.('input,textarea') || e.ctrlKey || e.metaKey || e.altKey) return; if (e.target.closest?.('button') && e.code === 'Space') e.target.blur(); e.preventDefault(); if (!e.repeat) this.press(k); });
    addEventListener('keyup', e => { const k = KEY[e.code]; if (k) this.held[k] = false; });
    addEventListener('blur', () => this.reset());
    stage.addEventListener('contextmenu', e => e.preventDefault());
    stage.addEventListener('pointerdown', e => {
      if (!this.enabled) return;
      if (e.pointerType === 'mouse') { this.press(e.button === 2 ? 'guard' : 'atk'); this.mouse = e.button; return; }
      this.onTouch(); this.any = true;
      const p = at(e); if (this.sid !== null || p.x > view.w * .55) return;
      this.sid = e.pointerId; this.ox = p.x; this.oy = p.y; stick.style.left = this.ox + 'px'; stick.style.top = this.oy + 'px'; stick.classList.add('on'); knob.style.transform = '';
    });
    addEventListener('pointermove', e => {
      if (e.pointerId !== this.sid) return; const p = at(e); let dx = p.x - this.ox, dy = p.y - this.oy; const d = Math.hypot(dx, dy), m = 46;
      if (d > m) { this.ox += dx * (1 - m / d) * .35; this.oy += dy * (1 - m / d) * .35; dx *= m / d; dy *= m / d; }
      this.sx = Math.abs(d) < 8 ? 0 : dx / m; this.sy = Math.abs(d) < 8 ? 0 : dy / m; knob.style.transform = `translate(${dx}px,${dy}px)`;
    });
    const up = e => { if (e.pointerId === this.sid) { this.sid = null; this.sx = this.sy = 0; stick.classList.remove('on'); } if (e.pointerType === 'mouse' && this.mouse !== undefined) { this.held[this.mouse === 2 ? 'guard' : 'atk'] = false; this.mouse = undefined; } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    for (const b of buttons) {
      const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (e.pointerType !== 'mouse') this.onTouch(); if (!this.enabled) return; try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('press'); this.press(k); });
      const off = () => { b.classList.remove('press'); this.held[k] = false; }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off); b.addEventListener('contextmenu', e => e.preventDefault());
    }
  }
  press(k) { this.held[k] = true; this.any = true; if (EDGE.includes(k)) this.edge[k] = true; }
  reset() { this.held = {}; this.edge = {}; this.sx = this.sy = 0; }
  takeAny() { const a = this.any; this.any = false; return a; }
  poll() {
    const h = this.held, i = { mx: (h.right ? 1 : 0) - (h.left ? 1 : 0) + this.sx, my: (h.down ? 1 : 0) - (h.up ? 1 : 0) + this.sy, guard: !!h.guard };
    for (const k of EDGE) i[k] = !!this.edge[k]; this.edge = {}; return i;
  }
}
