// Màn hình tạo và sửa nhân vật, cùng bảng chọn vũ khí và chiêu dùng lại trong menu tạm dừng.
import { ELEMENTS, OPTS, PATHS, RACES, decodeChar, defaultChar, encodeChar, pathOf, randomChar, randomLook, randomName, skillPool, slotsOf } from './chars.js';
import { COMMON, MOVES, WEAPONS } from './moves.js';
import { MAPS } from './maps.js';
import { SIGNS } from './origins.js';
import { buildLook } from './look.js';
import { portrait } from './rig.js';
import { drawIcon, icon, skillColor } from './icons.js';

export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in props) { const v = props[k]; if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e[k] = v; else if (k === 'style' || k.includes('-') || k === 'role' || k === 'for') e.setAttribute(k, v === true ? '' : v); else e[k] = v; }
  e.append(...kids.flat(9).filter(k => k !== null && k !== undefined && k !== false)); return e;
}
export function face(look, cls = '') { const cv = h('canvas', { width: 80, height: 88, className: 'face ' + cls }); portrait(look, cv); return cv; }
export const describe = c => [RACES[c.race].name, pathOf(c).name, ELEMENTS[c.el]?.name].filter(Boolean).join(' · ');
const WCOL = '#f3cfa8';

const bars = st => h('span', { className: 'bars' }, ['Công', 'Nhanh', 'Tầm'].map((n, i) => h('span', {}, n, h('i', { style: `--n:${st[i]}` }))));
const KIND = m => m.use === 'buff' ? 'Bổ trợ' : m.use === 'heal' ? 'Hồi máu' : m.use === 'move' ? 'Di chuyển' : m.use === 'summon' ? 'Triệu hồi' : [m.hits, m.shots, m.zones, m.waves].flat().some(x => x?.kind === 'red') ? 'Chiêu đỏ' : 'Chiêu xanh';

// Bảng vũ khí và chiêu. ed giữ ô đang sửa để vẽ lại không bị mất chỗ.
export function weaponPicker(c, ed, change, demo) {
  ed.w ??= 0;
  const slot = i => h('button', { className: 'slot' + (ed.w === i ? ' sel' : ''), onclick: () => { ed.w = i; change(false); } }, icon(c.weapons[i], WCOL), h('span', {}, h('small', {}, i ? 'Vũ khí phụ' : 'Vũ khí chính'), WEAPONS[c.weapons[i]].name));
  return [h('div', { className: 'slots two' }, slot(0), slot(1)), h('p', { className: 'note' }, 'Mang hai vũ khí và đổi qua lại ngay trong trận. Mỗi vũ khí có chuỗi đánh thường và hai chiêu riêng.'),
    h('div', { className: 'cards' }, Object.entries(WEAPONS).map(([id, w]) => h('button', { className: 'card' + (c.weapons[ed.w] === id ? ' sel' : ''), 'aria-pressed': c.weapons[ed.w] === id, onclick: () => {
      const o = 1 - ed.w; if (c.weapons[o] === id) c.weapons[o] = c.weapons[ed.w]; c.weapons[ed.w] = id; change(true); demo?.(w.combo, id);
    } }, icon(id, WCOL), h('b', {}, w.name), h('span', {}, w.desc), bars(w.stat), h('small', {}, w.skills.map(s => MOVES[s].short).join(', '))))),
    h('h3', {}, 'Chiêu của ' + WEAPONS[c.weapons[ed.w]].name.toLowerCase()), skillRows(WEAPONS[c.weapons[ed.w]].skills, id => demo?.(id, c.weapons[ed.w]))];
}
const skillRows = (ids, go, sel = () => null) => h('div', { className: 'rows' }, ids.map(id => { const m = MOVES[id], n = sel(id); return h('button', { className: 'row' + (n ? ' sel' : ''), onclick: () => go(id) }, icon(m.icon, skillColor(id)), h('span', {}, h('b', {}, m.name), h('small', {}, ` ${m.type === 'ult' ? 'Tuyệt kỹ' : KIND(m) + ', hồi ' + Math.round(m.cd / 60) + ' giây'}`), h('span', { className: 'd' }, m.desc)), n && h('em', {}, n)); }));
export function skillPicker(c, ed, change, demo) {
  ed.s ??= 0; const sl = slotsOf(c);
  return [h('div', { className: 'slots' }, sl.map((id, i) => h('button', { className: 'slot' + (ed.s === i ? ' sel' : ''), onclick: () => { ed.s = i; change(false); } }, icon(MOVES[id].icon, skillColor(id)), h('span', {}, h('small', {}, 'Ô ' + (i + 1)), MOVES[id].short)))),
    h('p', { className: 'note' }, 'Chọn một ô rồi chọn chiêu để đặt vào. Hai chiêu theo vũ khí và tuyệt kỹ luôn có sẵn, không chiếm ô.'),
    [c.path && ['Bộ chiêu ' + PATHS[c.path].name, PATHS[c.path].skills], ['Chiêu nhập môn, ai cũng dùng được', COMMON]].filter(Boolean).map(([t, ids]) => [h('h3', {}, t), skillRows(ids, id => {
      const s = [...slotsOf(c)], at = s.indexOf(id); if (at >= 0 && at !== ed.s) s[at] = s[ed.s]; s[ed.s] = id; c.slots = s; change(true); demo?.(id);
    }, id => { const i = sl.indexOf(id); return i < 0 ? null : 'Ô ' + (i + 1); })]),
    h('h3', {}, 'Tuyệt kỹ'), skillRows([pathOf(c).ult], id => demo?.(id))];
}

const chips = (names, at, set) => h('div', { className: 'chips' }, names.map((n, i) => h('button', { className: i === at ? 'sel' : '', 'aria-pressed': i === at, onclick: () => set(i) }, n)));
const dots = (cols, at, set) => h('div', { className: 'dots' }, cols.map((n, i) => h('button', { className: i === at ? 'sel' : '', style: `--c:${n}`, 'aria-label': 'Màu ' + (i + 1), 'aria-pressed': i === at, onclick: () => set(i) })));
const FIELDS = {
  dang: [['body', 'Giới tính'], ['build', 'Vóc dáng'], ['tall', 'Chiều cao'], ['skin', 'Màu da']],
  mat: [['face', 'Khuôn mặt'], ['eyes', 'Mắt'], ['eyeCol', 'Màu mắt'], ['brow', 'Lông mày'], ['mouth', 'Miệng'], ['mark', 'Dấu trên mặt'], ['markCol', 'Màu dấu'], ['beard', 'Râu']],
  toc: [['hair', 'Kiểu tóc'], ['hairCol', 'Màu tóc']],
  yphuc: [['outfit', 'Kiểu áo'], ['coat', 'Màu áo'], ['sash', 'Màu đai'], ['acc', 'Phụ kiện']],
};
// Lúc tạo nhân vật chỉ chọn tộc, ngoại hình và tên. Đường tu, linh căn, vũ khí, chiêu thì chọn trong game, ở Ngã Bảy.
const TABS = [['race', 'Tộc', 1], ['dang', 'Dáng'], ['mat', 'Mặt'], ['toc', 'Tóc'], ['yphuc', 'Y phục'], ['name', 'Tên']];
const TU = [['path', 'Kiểu tu'], ['el', 'Linh căn'], ['wp', 'Vũ khí'], ['sk', 'Chiêu']];

// show: hàm của game để cập nhật người mẫu (nhân vật, đổi map) và diễn thử chiêu
export function openCreator(root, { char, editing, tu, show, demo, done, cancel, sfx }) {
  const c = editing ? structuredClone(char) : char || Object.assign(defaultChar(), { look: { ...randomLook('nhan'), acc: 0 } }), ed = {}; let tab = tu ? 'path' : editing ? 'dang' : 'race', named = editing || !!c.name;
  if (!named) c.name = randomName(c.look.body);
  const tabs = tu ? TU : TABS.filter(t => !editing || !t[2]), big = h('canvas', { width: 80, height: 88, className: 'face' }), who = h('div', { className: 'who' }), body = h('div', { className: 'cbody' }), nav = h('div', { className: 'ctabs', role: 'tablist' });
  const refresh = (kind) => { portrait(buildLook(c), big); who.replaceChildren(h('b', {}, c.name || 'Chưa đặt tên'), h('span', {}, describe(c))); show(c, kind); };
  const setLook = (k, i) => { c.look[k] = i; if (k === 'body' && !named) c.name = randomName(i); if (k === 'body' && i === 1) c.look.beard = 0; draw(true); refresh('look'); };
  const change = real => { draw(true); if (real) refresh('kit'); };
  const views = {
    race: () => [h('p', { className: 'note' }, 'Tộc quyết định map mở đầu câu chuyện, một điểm mạnh và một điểm yếu.'), h('div', { className: 'cards' }, Object.entries(RACES).map(([id, r]) => h('button', { className: 'card' + (c.race === id ? ' sel' : ''), 'aria-pressed': c.race === id, onclick: () => { if (c.race === id) return; c.race = id; c.look.feat = 0; const l = randomLook(id); c.look.skin = l.skin; draw(true); refresh('race'); } }, h('b', {}, r.name), h('span', {}, r.desc), h('span', { className: 'good' }, r.good), h('span', { className: 'bad' }, r.bad), h('small', {}, 'Bắt đầu ở ' + r.start)))),
      RACES[c.race].feats && [h('h3', {}, 'Đặc điểm ' + RACES[c.race].name), chips(RACES[c.race].feats, c.look.feat, i => setLook('feat', i))]],
    path: () => [h('p', { className: 'note' }, 'Bảy tấm biển, bảy đường tu. Mỗi đường cho ba chiêu và một tuyệt kỹ. Bấm vào chiêu để xem diễn thử, sau này vẫn đổi được.'), h('div', { className: 'cards' }, Object.entries(PATHS).map(([id, p]) => h('button', { className: 'card' + (c.path === id ? ' sel' : ''), 'aria-pressed': c.path === id, onclick: () => { if (c.path === id) return; c.path = id; c.slots = null; change(true); demo(PATHS[id].skills[0], c.weapons[0]); } }, h('b', {}, p.name), h('q', {}, SIGNS[id]), h('span', {}, p.desc), h('span', { className: 'good' }, p.good), h('small', {}, p.sect + ', thí luyện ở ' + MAPS[p.map].name)))),
      c.path && [h('h3', {}, 'Bộ chiêu ' + PATHS[c.path].name), skillRows([...PATHS[c.path].skills, PATHS[c.path].ult], id => demo(id, c.weapons[0]))]],
    el: () => [h('p', { className: 'note' }, 'Viên đá đổi màu theo tay người chạm. Linh căn đổi màu chiêu và thêm một hiệu ứng khi chiêu trúng, mỗi giây một lần.'), h('div', { className: 'cards' }, Object.entries(ELEMENTS).map(([id, e]) => h('button', { className: 'card el' + (c.el === id ? ' sel' : ''), 'aria-pressed': c.el === id, style: `--c:${e.col}`, onclick: () => { c.el = id; change(true); demo(slotsOf(c)[0], c.weapons[0]); } }, h('b', {}, e.name), h('span', {}, e.effect))))],
    wp: () => weaponPicker(c, ed, change, demo), sk: () => skillPicker(c, ed, change, id => demo(id, c.weapons[0])),
    name: () => { const inp = h('input', { type: 'text', maxLength: 18, value: c.name, id: 'cname', autocomplete: 'off', spellcheck: false, oninput: e => { named = true; c.name = e.target.value; who.firstChild.textContent = c.name || 'Chưa đặt tên'; } }), code = h('p', { className: 'note', role: 'status' }), r = RACES[c.race];
      return [h('label', { for: 'cname' }, 'Tên nhân vật'), h('div', { className: 'inrow' }, inp, h('button', { onclick: () => { named = true; c.name = inp.value = randomName(c.look.body); who.firstChild.textContent = c.name; } }, 'Gợi ý tên')),
        h('dl', {}, [['Tộc', `${r.name}. ${r.good}. ${r.bad}.`], ['Mở đầu', r.start + '.'], !c.path && ['Vào game', 'Vũ khí chọn ngay ở phần khởi đầu. Kiểu tu, linh căn và chiêu chọn ở Ngã Bảy, sau đó đổi lúc nào cũng được.']].filter(Boolean).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), code]; },
  };
  const lookView = k => FIELDS[k].filter(([f]) => !(f === 'beard' && c.look.body) && !(f === 'markCol' && !c.look.mark) && !(f === 'hairCol' && c.look.hair === 10 && !c.look.beard)).map(([f, t]) => [h('h3', {}, t), typeof OPTS[f][0] === 'string' && OPTS[f][0][0] === '#' ? dots(OPTS[f], c.look[f], i => setLook(f, i)) : chips(OPTS[f], c.look[f], i => setLook(f, i))]);
  function draw(keep) {
    const y = body.scrollTop; body.replaceChildren(...[(views[tab] || (() => lookView(tab)))()].flat(9).filter(Boolean)); body.scrollTop = keep ? y : 0;
    [...nav.children].forEach(b => { const on = b.dataset.t === tab; b.classList.toggle('sel', on); b.setAttribute('aria-selected', on); });
    const i = tabs.findIndex(t => t[0] === tab); const need = tu && (tab === 'path' && !c.path ? 'Chọn một đường' : tab === 'el' && !c.el ? 'Chọn linh căn' : ''); next.disabled = !!need; quick.hidden = i === tabs.length - 1 || tu && !(c.path && c.el); next.textContent = need || (i < tabs.length - 1 ? 'Tiếp: ' + tabs[i + 1][1] : tu ? 'Quyết định' : editing ? 'Lưu' : 'Vào đời');
  }
  const go = t => { tab = t; draw(false); show(c, 'tab', t); const b = nav.querySelector('.sel'); nav.scrollLeft = b.offsetLeft - nav.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2; };
  const finish = () => { if (tu && !c.path) return go('path'); if (tu && !c.el) return go('el'); c.name = c.name.replace(/\s+/g, ' ').trim() || randomName(c.look.body); done(c); };
  const next = h('button', { className: 'main', onclick: () => { sfx('ui'); const i = tabs.findIndex(t => t[0] === tab); i < tabs.length - 1 ? go(tabs[i + 1][0]) : finish(); } });
  nav.append(...tabs.map(([id, t]) => h('button', { role: 'tab', 'data-t': id, onclick: () => { sfx('ui'); go(id); } }, t)));
  const quick = h('button', { onclick: () => { sfx('ui'); finish(); } }, editing ? 'Lưu' : 'Xong ngay');
  const rnd = h('button', { onclick: () => { sfx('ui'); const r = randomChar(); if (tu) { if (tab === 'path') { c.path = r.path; c.slots = null; } else if (tab === 'el') c.el = r.el; else { c.weapons = r.weapons; c.slots = skillPool(c.path).sort(() => Math.random() - .5).slice(0, 3); } draw(true); refresh('kit'); } else if (editing || !['race', 'name'].includes(tab)) { c.look = randomLook(c.race); draw(true); refresh('look'); } else { Object.assign(c, { race: r.race, look: r.look, name: named ? c.name : r.name }); draw(true); refresh('race'); } } }, 'Ngẫu nhiên');
  root.replaceChildren(h('div', { className: 'chead' }, big, who), nav, body, h('div', { className: 'cfoot' }, h('button', { onclick: () => { sfx('ui'); cancel(); } }, tu && char.path ? 'Quay lại' : 'Thoát'), rnd, quick, next));
  draw(false); refresh('race');
}

// Danh sách nhân vật đã lưu
export function rosterBody(roster, { pick, edit, redraw, max }) {
  const msg = h('p', { className: 'note', role: 'status' }), cur = roster.cur; let armed = null;
  const inp = h('input', { type: 'text', placeholder: 'Dán mã nhân vật vào đây', 'aria-label': 'Mã nhân vật', autocomplete: 'off', spellcheck: false });
  return [h('div', { className: 'roster' }, roster.list.map(c => h('div', { className: 'pc' + (c === cur ? ' sel' : '') }, h('button', { className: 'pick', onclick: () => pick(c) }, face(buildLook(c)), h('span', {}, h('b', {}, c.name), h('small', {}, describe(c)), h('small', {}, ['Chưa bắt đầu cốt truyện', 'Xong phần khởi đầu', 'Đã nhập môn', 'Xong chương 1'][c.stage]))),
    h('div', { className: 'tools' }, h('button', { onclick: () => edit(c) }, 'Sửa'), h('button', { onclick: async () => { const s = encodeChar(c); try { await navigator.clipboard.writeText(s); msg.textContent = 'Đã chép mã của ' + c.name + '.'; } catch { inp.value = s; inp.select(); msg.textContent = 'Không tự chép được, hãy chép mã trong ô bên dưới.'; } } }, 'Chép mã'), h('button', { onclick: e => { if (armed !== c) { armed = c; e.target.textContent = 'Xoá thật?'; return; } roster.remove(c); redraw(); } }, 'Xoá'))))),
    !roster.list.length && h('p', {}, 'Chưa có nhân vật nào.'),
    h('div', { className: 'inrow' }, inp, h('button', { onclick: () => { const c = decodeChar(inp.value); if (!c) { msg.textContent = 'Mã này không đọc được. Kiểm tra lại xem có thiếu ký tự không.'; return; } if (!roster.add(c)) { msg.textContent = `Chỉ lưu được ${max} nhân vật, hãy xoá bớt.`; return; } redraw(); } }, 'Nhập mã')), msg];
}
export { drawIcon };
