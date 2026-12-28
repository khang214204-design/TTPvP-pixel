// Cổng vào game: Màn chính, rồi Tạo nhân vật (nếu chưa có truyện đang chơi), rồi mới mở map. Hai màn đó nằm trong khung con, xong thì gỡ hẳn cho nhẹ máy.
// Cong.mo() trả về { che: 'truyen' | 'thu', moi: { nv, ten } | undefined, tap: vào thẳng sân tập }. Hai màn là bản chép của giao-dien/man-chinh/trang và giao-dien/tao-nhan-vat/trang (bo-ve/chep_man.sh).
window.Cong = (() => {
  function khung(duong, nhan) { // mở một màn con; nhan(viec, dữ liệu) trả về khác undefined thì đóng màn đó
    return new Promise((r, k) => {
      const f = document.createElement('iframe'); f.src = duong + '/index.html#choi'; f.title = duong === 'man-chinh' ? 'Màn chính' : 'Tạo nhân vật'; f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:50;background:#0c1024';
      const nghe = async e => { if (e.source !== f.contentWindow || e.data?.man !== duong) return; const v = await nhan(e.data.viec, e.data, f.contentWindow); if (v !== undefined) { removeEventListener('message', nghe); f.remove(); r(v); } };
      addEventListener('message', nghe); f.onerror = k; document.body.append(f); f.focus();
    });
  }
  async function hinhNguoi(nv) { // hai dải hình đứng (mặt trước, quay ngang) của người đang chơi, cho màn chính vẽ
    try { await Tao.dat(nv); const c = await Tao.hinhDi(nv.ao); return { xuong: await createImageBitmap(c, 0, 0, 1248, 176), ngang: await createImageBitmap(c, 0, 176, 1248, 176) }; } catch (e) { console.error(e); return null; }
  }
  async function mo() {
    for (;;) {
      const st = Truyen.daLuu(), viec = await khung('man-chinh', async (v, d, cua) => {
        if (v === 'san') { const nguoi = st && await hinhNguoi({ ...st.nv, ao: st.phai || st.nv.ao }); cua.postMessage({ man: 'game', ten: st?.ten, canh: st?.phai ? 'Luyện Khí' : 'Phàm nhân', coTruyen: !!st, tin: st && Truyen.tomTat(st), linhThach: window.DanhTieng?.xem('thanh').linhThach || 0, am: window.Am?.co, nguoi }, '*'); document.getElementById('tai').hidden = true; return; }
        if (v === 'am') { window.Am?.dat(d.k, d.bat); return; } if (v === 'lam-lai') { Truyen.xoa(); return v; } if (v === 'vao' || v === 'di-thu' || v === 'luyen-tap') return v;
      });
      if (viec === 'di-thu') return { che: 'thu' }; if (viec === 'luyen-tap') return { che: 'thu', tap: true }; if (viec === 'vao' && !!Truyen.daLuu() !== !!st) continue; /* thẻ khác vừa tạo hoặc vừa xoá truyện: mở lại sảnh cho đúng, đừng ghi đè */ const cu = viec === 'vao' && st; if (cu && Tao.TOC_CHOI.includes(st.nv.toc_nguoi)) return { che: 'truyen' };
      const moi = await khung('tao-nhan-vat', (v, d) => v === 'xong' && d.nv && typeof d.ten === 'string' ? { nv: d.nv, ten: d.ten.slice(0, 24) } : v === 've' ? null : undefined); if (moi && !!Truyen.daLuu() !== !!cu) continue; if (moi && cu) { Truyen.doiNguoi(moi); return { che: 'truyen' }; } if (moi) return { che: 'truyen', moi }; // cu: đang chơi dở bằng tộc không còn chọn được thì chỉ tạo lại người, giữ nguyên truyện
    }
  }
  return { mo };
})();
