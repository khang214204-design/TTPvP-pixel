"""Tư thế gọi vật bay, nhảy lên, đứng trên vật bay và đáp đất, dùng chung cho mọi áo và mọi vật bay.
Lúc gọi và lúc đáp đất người luôn quay mặt về người chơi, nên các thế đó chỉ có ở hướng xuong."""
import phi_kiem as pk

# chỗ của từng dáng trong tấm 8 cột, 6 hàng: {hướng: {dáng: [hàng, cột, số khung]}}
CHO = dict(xuong=dict(bay=[0, 0, 8], an=[3, 0, 2], chi=[3, 2, 2], hai=[3, 4, 2], tung=[3, 6, 1], nhay=[3, 7, 1], dap=[4, 0, 3]),
           ngang=dict(bay=[1, 0, 8], nhay=[4, 3, 1], dap=[4, 4, 3]),
           len=dict(bay=[2, 0, 8], nhay=[5, 0, 1], dap=[5, 1, 3]))
BEP = (7, 4, 1)  # gối chùng xuống lúc đáp rồi đứng thẳng dần


def ngoi(h):
    """Ngồi cưỡi trên vật bay: tay gần đặt trên đùi, tay kia bắt quyết trước ngực; 8 khung như lúc đứng."""
    A = []
    for q in pk.the(h):
        q = dict(q, ngoi=h, feet=(0, 0, 0, 0))
        b = q['bob']
        if h == 'ngang':
            q.update(near=(57, 77 + b), nel=(43, 71 + b), far=(68, 65 + b), fel=(61, 71 + b), lean=.6)
        else:
            q.update(tay=(11, 6, 5), phu=(5.4, 13, 20) if h == 'xuong' else (11, 6, 5))
        A.append(q)
    return A


def bang(h, ao=''):
    """{dáng: [khung]}. an: bắt quyết; chi: chỉ tay lên trời; hai: hai tay chắp trước ngực; tung: vung tay ném ra."""
    bay = [dict(q) for q in pk.the(h)]
    if ao == 'phat-mon':  # Phật môn chắp tay cả lúc bay
        for q in bay:
            if h == 'ngang':
                q.update(near=(61, 64 + q['bob']), nel=(49, 72 + q['bob']), far=(63, 63 + q['bob']), fel=(60, 72 + q['bob']))
            elif h == 'xuong':
                q.update(tay=(4.6, 13, 20), phu=(4.6, 13, 24))
    if h == 'ngang':
        N = dict(co_vk=False, ang=0)
        return dict(bay=bay, nhay=[N | dict(near=(34, 64), nel=(36, 60), far=(69, 58), fel=(62, 64), lean=2, sway=8, hem=4.6, feet=(-4, -7, 6, -3), bob=0)],
                    dap=[N | dict(near=(36, 74), nel=(35, 66), far=(68, 78), fel=(62, 72), lean=3, sway=6, hem=5, bob=b, feet=(-6, 0, 7, 0)) for b in BEP])
    T = lambda **q: dict(vk=None, bob=0) | q
    o = dict(bay=bay, nhay=[T(tay=(20, -4, 16), phu=(20, -4, 16), hem=4, feet=(-2, -6, 2, -3), sway=5)],
             dap=[T(tay=(20, 2, 12), phu=(16, 8, 4), hem=4, bob=b, feet=(-3, 0, 3, 0), sway=2) for b in BEP])
    if h == 'xuong':
        o |= dict(an=[T(tay=(8, -13, 6), phu=(5, 13, 24 + i), sway=2 + i * 2, hem=1 + i) for i in (0, 1)],
                  chi=[T(tay=(9, -10, 6), phu=(17, 4, 44 + i * 2), sway=1 + i * 2, hem=1 + i) for i in (0, 1)],
                  hai=[T(tay=(4.6, 13, 20 + i), phu=(4.6, 13, 24 + i), sway=(-3, 3)[i], hem=2.4 + i * 1.6) for i in (0, 1)],
                  tung=[T(tay=(24, -6, 14), phu=(8, -13, 6), sway=3, hem=2)])
    return {k: o[k] for k in CHO[h]}
