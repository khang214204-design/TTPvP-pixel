// Các mảnh giao diện tu hành: vũ khí, công pháp, tâm pháp, khí vận, cảnh giới.
// Dùng chung cho màn tạo nhân vật, màn chọn đường tu và bảng Tu hành trong game.
// ctx: { free, change(real), demo(id, vũ khí) }. ed giữ ô đang xem để vẽ lại không mất chỗ.
import { PATHS, RACES, TRAITS, pathOf, skillPool, slotsOf, traits, ELEMENTS } from './chars.js';
import { COMMON, MOVES, WEAPONS } from './moves.js';
import { AFFIX, BIRTHS, BRANCH, FATES, FATE_BUDGET, FATE_PICK, MENHS, REALMS, STEPS, TAMS, TAM_KIND, TIERS, TOP_REALM, branchOpen, canBreak, fateCost, rarityOf, rollFates, tamSlots, tierOf } from './cultivate.js';
import { icon, skillColor } from './icons.js';

export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in props) { const v = props[k]; if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'style' || k.includes('-') || k === 'role' || k === 'for') e.setAttribute(k, v === true ? '' : v); else e[k] = v; }
  e.append(...kids.flat(9).filter(k => k !== null && k !== undefined && k !== false)); return e;
}
const WCOL = '#f3cfa8', STEPCOL = '#7fe8d8';
export const realmName = c => REALMS[c.realm || 0].name;
export const describe = c => [realmName(c), RACES[c.race].name, pathOf(c).name, ELEMENTS[c.el]?.name].filter(Boolean).join(' · ');

// ---------- Mảnh nhỏ ----------
export const meter = (v, max, cls = '') => h('i', { className: 'meter ' + cls, style: `--v:${max ? Math.min(1, v / max) : 1}` });
// Hình lục giác tư chất
export function radar(c) {
  const v = traits(c), at = (i, r) => { const a = i * Math.PI / 3 - Math.PI / 2; return [(70 + Math.cos(a) * r).toFixed(1), (58 + Math.sin(a) * r).toFixed(1)]; }, poly = f => TRAITS.map((_, i) => at(i, f(i)).join()).join(' '), box = h('div', { className: 'radar', role: 'img', 'aria-label': 'Tư chất: ' + TRAITS.map((t, i) => t + ' ' + Math.round(v[i] * 10)).join(', ') });
  box.innerHTML = `<svg viewBox="0 0 140 116"><polygon points="${poly(() => 42)}" class="o"/><polygon points="${poly(() => 21)}" class="m"/>${TRAITS.map((_, i) => `<path d="M70 58L${at(i, 42).join(' ')}" class="m"/>`).join('')}<polygon points="${poly(i => 42 * v[i])}" class="v"/>${TRAITS.map((t, i) => { const [x, y] = at(i, 52); return `<text x="${x}" y="${+y + 4}">${t}</text>`; }).join('')}</svg>`;
  return box;
}
const bars = st => h('span', { className: 'bars' }, ['Công', 'Nhanh', 'Tầm'].map((n, i) => h('span', {}, n, h('i', { style: `--n:${st[i]}` }))));
const KIND = m => m.use === 'buff' ? 'Bổ trợ' : m.use === 'heal' ? 'Hồi máu' : m.use === 'move' ? 'Di chuyển' : m.use === 'summon' ? 'Triệu hồi' : [m.hits, m.shots, m.zones, m.waves].flat().some(x => x?.kind === 'red') ? 'Chiêu đỏ' : 'Chiêu xanh';
const tierText = n => TIERS[tierOf(n)][0];
const skillRows = (ids, go, sel = () => null) => h('div', { className: 'rows' }, ids.map(id => { const m = MOVES[id], n = sel(id); return h('button', { className: 'row' + (n ? ' sel' : ''), onclick: () => go(id) }, icon(m.icon, skillColor(id)), h('span', {}, h('b', {}, m.name), h('small', {}, ` ${m.type === 'ult' ? 'Thần thông' : KIND(m) + ', hồi ' + Math.round(m.cd / 60) + ' giây'}`), h('span', { className: 'd' }, m.desc)), n && h('em', {}, n)); }));

// Một chiêu: mô tả, độ thuần thục và hai nhánh
function art(c, id, ctx) {
  const m = MOVES[id], n = c.xp[id] || 0, t = tierOf(n), next = TIERS[t + 1], br = BRANCH[id];
  const pickBr = k => { if (k) c.nhanh[id] = k; else delete c.nhanh[id]; ctx.change(true); ctx.demo?.(k ? id + '~' + k : id); };
  return h('div', { className: 'art' }, h('div', { className: 'arth' }, icon(m.icon, skillColor(id)), h('span', {}, h('b', {}, m.name), h('small', {}, m.type === 'ult' ? 'Thần thông, đầy kiếm ý mới dùng được' : `${KIND(m)}, hồi ${Math.round(m.cd / 60)} giây`)), ctx.demo && h('button', { className: 'try', onclick: () => ctx.demo(id) }, 'Xem')), h('p', {}, m.desc),
    br && [h('div', { className: 'tier' }, h('span', {}, TIERS[t][0]), next && t < 4 ? h('small', {}, `${n}/${next[1]} lần`) : null, meter(n - TIERS[t][1], next && t < 4 ? next[1] - TIERS[t][1] : 0)),
      h('div', { className: 'branches' }, [null, 'a', 'b'].map((k, i) => { const on = (c.nhanh[id] || null) === k, open = !k || ctx.free || branchOpen(c, id, k), A = k && AFFIX[br[i - 1]]; return h('button', { className: (on && open ? 'sel ' : '') + (open ? '' : 'lock'), 'aria-pressed': on && open, disabled: !open, onclick: () => pickBr(k) }, h('b', {}, k ? A[0] : 'Bản gốc'), h('span', {}, k ? A[1] : 'Giữ nguyên chiêu như lúc mới học.'), !open && h('small', {}, `Mở ở ${TIERS[i][0]} (${TIERS[i][1]} lần)`)); }))]);
}

// ---------- Vũ khí ----------
export function weaponView(c, ed, ctx) {
  ed.w ??= 0; const cur = c.weapons[ed.w];
  const slot = i => h('button', { className: 'slot' + (ed.w === i ? ' sel' : ''), onclick: () => { ed.w = i; ctx.change(false); } }, icon(c.weapons[i], WCOL), h('span', {}, h('small', {}, i ? 'Vũ khí phụ' : 'Vũ khí chính'), WEAPONS[c.weapons[i]].name));
  return [h('div', { className: 'slots two' }, slot(0), slot(1)), h('p', { className: 'note' }, 'Mang hai vũ khí và đổi qua lại ngay trong trận. Mỗi vũ khí có chuỗi đánh thường và hai võ kỹ riêng.'),
    h('div', { className: 'cards' }, Object.entries(WEAPONS).map(([id, w]) => h('button', { className: 'card' + (cur === id ? ' sel' : ''), 'aria-pressed': cur === id, onclick: () => {
      const o = 1 - ed.w; if (c.weapons[o] === id) c.weapons[o] = c.weapons[ed.w]; c.weapons[ed.w] = id; ctx.change(true); ctx.demo?.(w.combo, id);
    } }, icon(id, WCOL), h('b', {}, w.name), h('span', {}, w.desc), bars(w.stat), h('small', {}, w.skills.map(s => MOVES[s].short).join(', '))))),
    h('h3', {}, 'Võ kỹ của ' + WEAPONS[cur].name.toLowerCase()), WEAPONS[cur].skills.map(id => art(c, id, { ...ctx, demo: ctx.demo && (q => ctx.demo(q, cur)) }))];
}

// ---------- Công pháp: võ kỹ, thân pháp, ba ô pháp thuật, thần thông ----------
export function skillView(c, ed, ctx) {
  ed.s ??= 3; const sl = slotsOf(c), wp = c.weapons[0], W = WEAPONS[wp].skills, tile = (i, ic, col, kind, name, id) => h('button', { className: 'tile' + (ed.s === i ? ' sel' : ''), 'aria-pressed': ed.s === i, onclick: () => { ed.s = i; ctx.change(false); } }, icon(ic, col), h('small', {}, kind), h('span', {}, name), id && c.nhanh[id] && (ctx.free || branchOpen(c, id, c.nhanh[id])) && h('i', { className: 'dot' }));
  const of = (i, id, kind) => tile(i, MOVES[id].icon, skillColor(id), kind, MOVES[id].short, id), st = STEPS[c.step];
  const board = h('div', { className: 'board' }, of(0, W[0], 'Võ kỹ'), of(1, W[1], 'Võ kỹ'), tile(2, 'dash', STEPCOL, 'Thân pháp', st.short), sl.map((id, i) => of(3 + i, id, 'Pháp thuật')), of(6, pathOf(c).ult, 'Thần thông'));
  const s = ed.s, wdemo = ctx.demo && (q => ctx.demo(q, wp));
  if (s < 2) return [board, art(c, W[s], { ...ctx, demo: wdemo }), h('p', { className: 'note' }, `Võ kỹ đi theo vũ khí đang cầm. Muốn đổi thì đổi vũ khí.`)];
  if (s === 2) return [board, h('p', { className: 'note' }, 'Thân pháp đổi cách nút Né hoạt động. Mang một môn.'), h('div', { className: 'cards' }, Object.entries(STEPS).map(([id, p]) => lockCard(c, p, c.step === id, () => { c.step = id; ctx.change(true); ctx.demo?.('dash'); }, [h('b', {}, p.name), h('span', {}, p.desc), stepBars(p)])))];
  if (s === 6) return [board, art(c, pathOf(c).ult, ctx), h('p', { className: 'note' }, c.path ? 'Thần thông đi theo kiểu tu.' : 'Chọn kiểu tu rồi thì có thần thông riêng.')];
  const k = s - 3; return [board, art(c, sl[k], ctx), [c.path && ['Bộ ' + PATHS[c.path].name.toLowerCase(), PATHS[c.path].skills], ['Nhập môn, ai cũng dùng được', COMMON]].filter(Boolean).map(([t, ids]) => [h('h3', {}, t), skillRows(ids, id => {
    const q = [...slotsOf(c)], at = q.indexOf(id); if (at >= 0 && at !== k) q[at] = q[k]; q[k] = id; c.slots = q; ctx.change(true); ctx.demo?.(id);
  }, id => { const i = sl.indexOf(id); return i < 0 ? null : 'Ô ' + (i + 1); })])];
}
const stepBars = p => h('span', { className: 'bars' }, [['Xa', p.len * p.speed / 32], ['Bất tử', p.inv / 3.6], ['Rẻ', 6 - p.cost * 3.4]].map(([n, v]) => h('span', {}, n, h('i', { style: `--n:${Math.max(.6, Math.min(5, v)).toFixed(1)}` }))));
const lockCard = (c, p, on, go, kids) => { const open = p.realm <= c.realm; return h('button', { className: 'card' + (on ? ' sel' : '') + (open ? '' : ' lock'), 'aria-pressed': on, disabled: !open, onclick: go }, kids, !open && h('small', {}, 'Mở ở ' + REALMS[p.realm].name)); };

// ---------- Tâm pháp ----------
export function tamView(c, ed, ctx) {
  const n = tamSlots(c); return [h('div', { className: 'slots two' }, [0, 1].map(i => h('div', { className: 'slot' + (i >= n ? ' lock' : '') }, i < n && c.tam[i] ? h('i', { className: 'seal', style: `--c:${TAM_KIND[TAMS[c.tam[i]].kind].col}` }, TAM_KIND[TAMS[c.tam[i]].kind].name[0]) : null, h('span', {}, h('small', {}, 'Tâm pháp ' + (i + 1)), i >= n ? 'Mở ở Kim Đan' : c.tam[i] ? TAMS[c.tam[i]].name : 'Còn trống')))),
    h('p', { className: 'note' }, 'Tâm pháp luôn có tác dụng, không cần bấm. Bấm để mang hoặc bỏ.'),
    Object.entries(TAM_KIND).map(([k, q]) => [h('h3', { style: `color:${q.col}` }, 'Lối ' + q.name.toLowerCase()), h('div', { className: 'cards' }, Object.entries(TAMS).filter(([, t]) => t.kind === k).map(([id, t]) => lockCard(c, t, c.tam.includes(id), () => { c.tam = c.tam.includes(id) ? c.tam.filter(x => x !== id) : [...c.tam, id].slice(-n); ctx.change(true); }, [h('b', { style: `color:${q.col}` }, t.name), h('span', {}, t.desc)])))])];
}

// ---------- Xuất thân và khí vận ----------
export const birthView = (c, ctx) => [h('p', { className: 'note' }, 'Xuất thân cho hai vũ khí quen tay và một chút sở trường. Vũ khí vẫn đổi được bất cứ lúc nào.'), h('div', { className: 'cards' }, Object.entries(BIRTHS).map(([id, b]) => h('button', { className: 'card' + (c.birth === id ? ' sel' : ''), 'aria-pressed': c.birth === id, onclick: () => { c.birth = id; if (!c.path) c.weapons = [...b.weapons]; ctx.change(true); } }, h('b', {}, b.name), h('span', {}, b.desc), h('span', { className: 'good' }, b.good), h('small', {}, 'Quen tay: ' + b.weapons.map(w => WEAPONS[w].name.toLowerCase()).join(', ')))))];
const fateCard = (id, on, go) => { const f = FATES[id], q = rarityOf(f), kids = [h('b', {}, f.name), h('span', {}, f.desc), h('small', {}, f.cost < 0 ? `${q.name}, trả lại ${-f.cost} điểm` : `${q.name}, ${f.cost} điểm`)]; return h(go ? 'button' : 'div', { className: 'card fate' + (on ? ' sel' : ''), style: `--c:${q.col}`, ...(go ? { 'aria-pressed': on, onclick: go } : {}) }, kids); };
export function fateView(c, ed, ctx) {
  ed.roll ??= [...c.fate, ...rollFates()].filter((x, i, a) => a.indexOf(x) === i).slice(0, 9); const left = FATE_BUDGET - fateCost(c.fate);
  const toggle = id => { ed.msg = ''; if (c.fate.includes(id)) { const f = c.fate.filter(x => x !== id); if (fateCost(f) > FATE_BUDGET) ed.msg = 'Bỏ quẻ nghịch này thì thiếu điểm, hãy bỏ một quẻ quý trước.'; else c.fate = f; } else if (c.fate.length >= FATE_PICK) ed.msg = 'Đã giữ đủ ba quẻ, bấm vào quẻ đang giữ để bỏ.'; else if (fateCost([...c.fate, id]) > FATE_BUDGET) ed.msg = `Thiếu ${fateCost([...c.fate, id]) - FATE_BUDGET} điểm. Giữ một quẻ nghịch để được trả thêm điểm.`; else c.fate = [...c.fate, id]; ctx.change(!ed.msg); };
  return [h('div', { className: 'fatebar' }, h('span', {}, h('b', {}, `${c.fate.length}/${FATE_PICK}`), ' quẻ'), h('span', {}, h('b', {}, left), ' điểm còn lại'), h('button', { onclick: () => { ed.msg = ''; ed.roll = [...c.fate, ...rollFates()].filter((x, i, a) => a.indexOf(x) === i).slice(0, 9); ed.fresh = true; ctx.change(false); } }, 'Gieo lại')),
    h('p', { className: 'note' + (ed.msg ? ' warn' : ''), role: 'status' }, ed.msg || 'Giữ ba quẻ trong chín quẻ. Gieo lại bao nhiêu lần cũng được, quẻ đang giữ không mất.'), h('div', { className: 'cards' + (ed.fresh ? (ed.fresh = false, ' fresh') : '') }, ed.roll.map(id => fateCard(id, c.fate.includes(id), () => toggle(id))))];
}
// Khí vận của nhân vật đã vào đời, chỉ để xem
export function lifeView(c) {
  return [h('div', { className: 'two' }, h('div', {}, h('h3', {}, 'Xuất thân'), c.birth ? h('div', { className: 'card' }, h('b', {}, BIRTHS[c.birth].name), h('span', {}, BIRTHS[c.birth].desc), h('span', { className: 'good' }, BIRTHS[c.birth].good)) : h('p', { className: 'note' }, 'Chưa rõ.')), radar(c)),
    h('h3', {}, 'Tiên thiên khí vận'), h('div', { className: 'cards' }, c.fate.map(id => fateCard(id))), h('h3', {}, 'Nghịch thiên cải mệnh'), c.menh.length ? h('div', { className: 'cards' }, c.menh.map(id => menhCard(id))) : h('p', { className: 'note' }, 'Mỗi lần đột phá được chọn một.')];
}
export const menhCard = (id, go) => h(go ? 'button' : 'div', { className: 'card menh', onclick: go }, icon(MENHS[id].icon, '#ffc65c'), h('b', {}, MENHS[id].name), h('span', {}, MENHS[id].desc));

// ---------- Cảnh giới ----------
export function realmView(c, face, acts) {
  const R = REALMS[c.realm], top = c.realm >= TOP_REALM, ready = canBreak(c), next = REALMS[c.realm + 1];
  return [h('div', { className: 'realm' }, h('div', { className: 'halo' + (ready ? ' ready' : ''), style: `--v:${top ? 1 : c.tv / R.need}` }, face), h('div', { className: 'rinfo' }, h('b', {}, R.name), h('small', {}, top ? 'Đã tới đỉnh của bản này' : `Tu vi ${c.tv}/${R.need}`), meter(c.tv, R.need, 'jade'),
      h('p', {}, top ? 'Mọi lựa chọn đều đã mở.' : ready ? `Tu vi đã đầy. Vượt thiên kiếp để lên ${next.name}.` : `Còn ${R.need - c.tv} tu vi nữa. Đấu 1v1, tỉ thí trên bản đồ hoặc làm cốt truyện để tích.`), h('button', { className: 'go' + (ready ? ' ready' : ''), hidden: top, onclick: ready ? acts.breakUp : acts.fight }, ready ? 'Độ kiếp' : 'Đi đấu')), radar(c)),
    h('div', { className: 'steps' }, REALMS.map((r, i) => h('div', { className: i < c.realm ? 'past' : i === c.realm ? 'now' : '' }, h('i'), h('b', {}, r.name), h('small', {}, r.opens)))),
    h('p', { className: 'note' }, 'Lên cảnh giới là mở thêm lựa chọn. Khi đấu, đối thủ máy luôn cùng cảnh giới với bạn.')];
}

