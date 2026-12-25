// Màn hình tạo và sửa nhân vật, màn chọn đường tu, và danh sách nhân vật.
import { ELEMENTS, OPTS, PATHS, RACES, decodeChar, defaultChar, encodeChar, randomChar, randomLook, randomName, skillPool, slotsOf } from './chars.js';
import { BIRTHS, FATES, FATE_PICK, STEPS, TAMS, randomFates, rarityOf } from './cultivate.js';
import { MOVES } from './moves.js';
import { MAPS } from './maps.js';
import { SIGNS } from './origins.js';
import { buildLook } from './look.js';
import { portrait } from './rig.js';
import { icon, skillColor } from './icons.js';
import { birthView, describe, fateView, h, radar, skillView, tamView, weaponView } from './sheet.js';

export { describe, h };
export function face(look, cls = '') { const cv = h('canvas', { width: 80, height: 88, className: 'face ' + cls }); portrait(look, cv); return cv; }
const skillRows = (ids, go) => h('div', { className: 'rows' }, ids.map(id => { const m = MOVES[id]; return h('button', { className: 'row', onclick: () => go(id) }, icon(m.icon, skillColor(id)), h('span', {}, h('b', {}, m.name), h('span', { className: 'd' }, m.desc))); }));

const chips = (names, at, set) => h('div', { className: 'chips' }, names.map((n, i) => h('button', { className: i === at ? 'sel' : '', 'aria-pressed': i === at, onclick: () => set(i) }, n)));
const dots = (cols, at, set) => h('div', { className: 'dots' }, cols.map((n, i) => h('button', { className: i === at ? 'sel' : '', style: `--c:${n}`, 'aria-label': 'Màu ' + (i + 1), 'aria-pressed': i === at, onclick: () => set(i) })));
const FIELDS = {
  dang: [['body', 'Giới tính'], ['build', 'Vóc dáng'], ['tall', 'Chiều cao'], ['skin', 'Màu da']],
  mat: [['face', 'Khuôn mặt'], ['eyes', 'Mắt'], ['eyeCol', 'Màu mắt'], ['brow', 'Lông mày'], ['mouth', 'Miệng'], ['mark', 'Dấu trên mặt'], ['markCol', 'Màu dấu'], ['beard', 'Râu']],
  toc: [['hair', 'Kiểu tóc'], ['hairCol', 'Màu tóc']],
  yphuc: [['outfit', 'Kiểu áo'], ['coat', 'Màu áo'], ['sash', 'Màu đai'], ['acc', 'Phụ kiện']],
};
const PARTS = [['mau', 'Mẫu sẵn'], ['dang', 'Dáng'], ['mat', 'Mặt'], ['toc', 'Tóc'], ['yphuc', 'Y phục']];
// Lúc tạo nhân vật: tộc, dung mạo, xuất thân, khí vận, tên. Đường tu, linh căn, vũ khí, công pháp thì chọn trong game, ở Ngã Bảy.
const TABS = [['race', 'Tộc'], ['look', 'Dung mạo'], ['birth', 'Xuất thân'], ['fate', 'Khí vận'], ['name', 'Đạo hiệu']];
const TU = [['path', 'Kiểu tu'], ['el', 'Linh căn'], ['wp', 'Vũ khí'], ['sk', 'Công pháp'], ['tam', 'Tâm pháp']];

// show: hàm của game để cập nhật người mẫu (nhân vật, đổi map) và diễn thử chiêu
export function openCreator(root, { char, editing, tu, show, demo, done, cancel, sfx }) {
  const c = editing ? structuredClone(char) : char || Object.assign(defaultChar(), { look: { ...randomLook('nhan'), acc: 0 } }), ed = {}; let tab = tu ? 'path' : editing ? 'look' : 'race', part = 'mau', named = editing || !!c.name;
  if (!named) c.name = randomName(c.look.body);
  const tabs = tu ? TU : TABS.filter(t => !editing || ['look', 'name'].includes(t[0]) || t[0] === 'birth' && !char.birth || t[0] === 'fate' && !char.fate.length), big = h('canvas', { width: 80, height: 88, className: 'face' }), who = h('div', { className: 'who' }), body = h('div', { className: 'cbody' }), nav = h('div', { className: 'ctabs', role: 'tablist' });
  const refresh = (kind) => { portrait(buildLook(c), big); who.replaceChildren(h('b', {}, c.name || 'Chưa đặt tên'), h('span', {}, describe(c))); show(c, kind); };
  const setLook = (k, i) => { c.look[k] = i; if (k === 'body' && !named) c.name = randomName(i); if (k === 'body' && i === 1) c.look.beard = 0; draw(true); refresh('look'); };
  const change = real => { draw(true); if (real) refresh('kit'); }, ctx = { free: false, change };
  const presets = () => ed.pre ??= Array.from({ length: 8 }, () => ({ ...randomLook(c.race), body: c.look.body }));
  const views = {
    race: () => [h('p', { className: 'note' }, 'Tộc quyết định nơi câu chuyện mở đầu, một điểm mạnh và một điểm yếu.'), h('div', { className: 'cards' }, Object.entries(RACES).map(([id, r]) => h('button', { className: 'card' + (c.race === id ? ' sel' : ''), 'aria-pressed': c.race === id, onclick: () => { if (c.race === id) return; c.race = id; c.look.feat = 0; ed.pre = null; const l = randomLook(id); c.look.skin = l.skin; draw(true); refresh('race'); } }, h('b', {}, r.name), h('span', {}, r.desc), h('span', { className: 'good' }, r.good), h('span', { className: 'bad' }, r.bad), h('small', {}, 'Bắt đầu ở ' + r.start)))),
      RACES[c.race].feats && [h('h3', {}, 'Đặc điểm ' + RACES[c.race].name), chips(RACES[c.race].feats, c.look.feat, i => setLook('feat', i))]],
    path: () => [h('p', { className: 'note' }, 'Bảy tấm biển, bảy đường tu. Mỗi đường cho ba chiêu và một thần thông. Bấm vào chiêu để xem diễn thử, sau này vẫn đổi được.'), h('div', { className: 'cards' }, Object.entries(PATHS).map(([id, p]) => h('button', { className: 'card' + (c.path === id ? ' sel' : ''), 'aria-pressed': c.path === id, onclick: () => { if (c.path === id) return; c.path = id; c.slots = null; change(true); demo(PATHS[id].skills[0], c.weapons[0]); } }, h('b', {}, p.name), h('q', {}, SIGNS[id]), h('span', {}, p.desc), h('span', { className: 'good' }, p.good), h('small', {}, p.sect + ', thí luyện ở ' + MAPS[p.map].name)))),
      c.path && [h('h3', {}, 'Bộ chiêu ' + PATHS[c.path].name), skillRows([...PATHS[c.path].skills, PATHS[c.path].ult], id => demo(id, c.weapons[0]))]],
    el: () => [h('p', { className: 'note' }, 'Viên đá đổi màu theo tay người chạm. Linh căn đổi màu chiêu và thêm một hiệu ứng khi chiêu trúng, mỗi giây một lần.'), h('div', { className: 'cards' }, Object.entries(ELEMENTS).map(([id, e]) => h('button', { className: 'card el' + (c.el === id ? ' sel' : ''), 'aria-pressed': c.el === id, style: `--c:${e.col}`, onclick: () => { c.el = id; change(true); demo(slotsOf(c)[0], c.weapons[0]); } }, h('b', {}, e.name), h('span', {}, e.effect))))],
    birth: () => birthView(c, ctx), fate: () => fateView(c, ed, ctx),
    wp: () => weaponView(c, ed, { ...ctx, demo }), sk: () => skillView(c, ed, { ...ctx, demo: (id, w) => demo(id, w ?? c.weapons[0]) }), tam: () => tamView(c, ed, ctx),
    name: () => { const inp = h('input', { type: 'text', maxLength: 18, value: c.name, id: 'cname', autocomplete: 'off', spellcheck: false, oninput: e => { named = true; c.name = e.target.value; who.firstChild.textContent = c.name || 'Chưa đặt tên'; } }), code = h('p', { className: 'note', role: 'status' }), r = RACES[c.race];
      return [h('label', { for: 'cname' }, 'Đạo hiệu của nhân vật'), h('div', { className: 'inrow' }, inp, h('button', { onclick: () => { named = true; c.name = inp.value = randomName(c.look.body); who.firstChild.textContent = c.name; } }, 'Gợi ý tên')),
        h('div', { className: 'two' }, h('dl', {}, [['Tộc', `${r.name}. ${r.good}. ${r.bad}.`], c.birth && ['Xuất thân', `${BIRTHS[c.birth].name}. ${BIRTHS[c.birth].good}.`], c.fate.length && ['Khí vận', c.fate.map(id => h('span', { className: 'ftag', style: `--c:${rarityOf(FATES[id]).col}` }, FATES[id].name))], ['Mở đầu', r.start + '.'], !c.path && ['Vào game', 'Kiểu tu, linh căn, vũ khí và công pháp chọn trong game, sau đó đổi lúc nào cũng được.']].filter(Boolean).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), radar(c)), code]; },
  };
  const partView = () => part === 'mau' ? [h('h3', {}, 'Giới tính'), chips(OPTS.body, c.look.body, i => { ed.pre = null; setLook('body', i); }), h('h3', {}, 'Chọn một gương mặt rồi chỉnh tiếp'), h('div', { className: 'presets' }, presets().map(l => h('button', { 'aria-label': 'Gương mặt mẫu', className: Object.keys(l).every(k => l[k] === c.look[k]) ? 'sel' : '', onclick: () => { c.look = { ...l }; draw(true); refresh('look'); } }, face(buildLook({ ...c, look: l })))))] : lookView(part);
  views.look = () => [h('div', { className: 'chips parts' }, PARTS.map(([k, t]) => h('button', { className: k === part ? 'sel' : '', 'aria-pressed': k === part, onclick: () => { part = k; draw(false); show(c, 'tab', k); } }, t))), partView()];
  const lookView = k => FIELDS[k].filter(([f]) => !(f === 'beard' && c.look.body) && !(f === 'markCol' && !c.look.mark) && !(f === 'hairCol' && c.look.hair === 10 && !c.look.beard)).map(([f, t]) => [h('h3', {}, t), typeof OPTS[f][0] === 'string' && OPTS[f][0][0] === '#' ? dots(OPTS[f], c.look[f], i => setLook(f, i)) : chips(OPTS[f], c.look[f], i => setLook(f, i))]);
  const ready = () => tu ? c.path && c.el : editing || c.birth && c.fate.length === FATE_PICK;
  function draw(keep) {
    const y = body.scrollTop; body.replaceChildren(...[(views[tab] || (() => lookView(tab)))()].flat(9).filter(Boolean)); body.scrollTop = keep ? y : 0;
    [...nav.children].forEach(b => { const on = b.dataset.t === tab; b.classList.toggle('sel', on); b.setAttribute('aria-selected', on); });
    const i = tabs.findIndex(t => t[0] === tab); const need = tab === 'path' && !c.path ? 'Chọn một đường' : tab === 'el' && !c.el ? 'Chọn linh căn' : tab === 'birth' && !c.birth ? 'Chọn xuất thân' : tab === 'fate' && c.fate.length < FATE_PICK ? 'Giữ đủ ba quẻ' : ''; next.disabled = !!need; quick.hidden = i === tabs.length - 1 || !ready(); next.textContent = need || (i < tabs.length - 1 ? 'Tiếp: ' + tabs[i + 1][1] : tu ? 'Quyết định' : editing ? 'Lưu' : 'Vào đời');
  }
  const go = t => { tab = t; draw(false); show(c, 'tab', t === 'look' ? part : t); const b = nav.querySelector('.sel'); nav.scrollLeft = b.offsetLeft - nav.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2; };
  const finish = () => { if (tu && !c.path) return go('path'); if (tu && !c.el) return go('el'); if (!ready()) return go(!c.birth ? 'birth' : 'fate'); c.name = c.name.replace(/\s+/g, ' ').trim() || randomName(c.look.body); done(c); };
  const next = h('button', { className: 'main', onclick: () => { sfx('ui'); const i = tabs.findIndex(t => t[0] === tab); i < tabs.length - 1 ? go(tabs[i + 1][0]) : finish(); } });
  nav.append(...tabs.map(([id, t]) => h('button', { role: 'tab', 'data-t': id, onclick: () => { sfx('ui'); go(id); } }, t)));
  const pickOpen = l => { const k = Object.keys(l).filter(id => l[id].realm <= c.realm); return k[Math.random() * k.length | 0]; };
  const quick = h('button', { onclick: () => { sfx('ui'); finish(); } }, editing ? 'Lưu' : 'Xong ngay');
  const rnd = h('button', { onclick: () => { sfx('ui'); const r = randomChar(); if (tu) { if (tab === 'path') { c.path = r.path; c.slots = null; } else if (tab === 'el') c.el = r.el; else if (tab === 'tam') c.tam = [pickOpen(TAMS)]; else { c.weapons = r.weapons; c.slots = skillPool(c.path).sort(() => Math.random() - .5).slice(0, 3); c.step = pickOpen(STEPS); } draw(true); refresh('kit'); } else if (tab === 'birth') { c.birth = r.birth; if (!c.path) c.weapons = [...BIRTHS[r.birth].weapons]; draw(true); refresh('kit'); } else if (tab === 'fate') { c.fate = randomFates(); ed.roll = null; ed.fresh = true; ed.msg = ''; draw(true); refresh('kit'); } else if (editing || tab === 'look') { ed.pre = null; c.look = randomLook(c.race); draw(true); refresh('look'); } else { ed.roll = ed.pre = null; ed.msg = ''; Object.assign(c, { race: r.race, look: r.look, birth: r.birth, weapons: [...BIRTHS[r.birth].weapons], fate: r.fate, name: named ? c.name : r.name }); draw(true); refresh('race'); } } }, 'Ngẫu nhiên');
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
