// Lưu trên máy người chơi: tuỳ chọn và danh sách nhân vật. Trình duyệt chặn lưu thì vẫn chơi được, chỉ mất khi tải lại.
import { cleanChar } from './chars.js';

export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('ttpvp.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ttpvp.' + k, JSON.stringify(v)); } catch {} },
};
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const MAX_CHARS = 12;
export const roster = {
  list: (Array.isArray(store.get('chars', [])) ? store.get('chars', []) : []).map(cleanChar).filter(Boolean).map(c => ({ ...c, id: c.id || newId() })),
  id: store.get('cur', null),
  get cur() { return this.list.find(c => c.id === this.id) || this.list[0] || null; },
  has(c) { return this.list.includes(c); },
  flush() { store.set('chars', this.list); store.set('cur', this.cur?.id ?? null); },
  add(c) { if (this.list.length >= MAX_CHARS) return false; c.id = newId(); this.list.push(c); this.id = c.id; this.flush(); return true; },
  pick(c) { this.id = c.id; this.flush(); },
  remove(c) { this.list = this.list.filter(q => q !== c); this.flush(); },
  // Ghi đè dữ liệu nhưng giữ nguyên đối tượng, để trận đang chạy vẫn trỏ đúng nhân vật
  save(c) { if (this.has(c)) this.flush(); },
};
