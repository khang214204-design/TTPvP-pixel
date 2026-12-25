"""Nhạc nền của game. Chạy: python3 tools/audio/compose.py [tên bài ...]  -> assets/audio/music/*.mp3
Mọi giai điệu ở đây đều tự viết, không chép từ bài có sẵn. Muốn sửa bài thì sửa dòng ký âm số rồi chạy lại."""
import glob, json, os, re, subprocess, sys
from multiprocessing import Pool
import numpy as np
from engine import *

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); OUT = os.path.join(ROOT, 'assets/audio/music')
Z, A, I, M = 'Chordophones/Zithers/', 'Aerophones/Edge-blown Aerophones/', 'Idiophones/Struck Idiophones/', 'Membranophones/Struck Membranophones/'
def zones(folder, rx, up=12, skip=()):
    out = {}
    for p in sorted(glob.glob(os.path.join(VCSL, folder, '*.wav'))):
        g = re.search(rx, os.path.basename(p))
        if g and os.path.basename(p) not in skip: out.setdefault(midi(g.group(1)) + up, []).append(p)
    for k in out: out[k].sort(key=lambda p: ['mf', 'v2', 'f', 'v3', 'ff'].index(next((q for q in ('ff', 'mf', 'v2', 'v3') if f'_{q}_' in p), 'f')))
    return out
def gm(prog, lo, hi, step=3, **k): return Inst(fluid(prog, range(lo, hi + 1, step), k.pop('dur', 5.)), **k)

def band():
    """Dàn nhạc dùng chung."""
    nasal = np.concatenate([sos('high', 260), peak(850, 1.1, 5), peak(2600, 1.2, -4), sos('low', 6500)])
    bamboo = np.concatenate([sos('high', 380), peak(2600, 1.3, 4), sos('low', 9500)])
    B = dict(
        tranh=Inst(zones(Z + 'Dan Tranh/Normal', r'^([A-Gab]#?\d)_'), 1., .5, -.18, .8),
        tranhV=Inst(zones(Z + 'Dan Tranh/Vibrato', r'^([A-G]#?\d)_'), 1., .6, -.1, .8),
        tranhT=Inst(zones(Z + 'Dan Tranh/Tremolo', r'^([A-G]#?\d)_'), .8, .4, -.2, .8),
        tieu=Inst(zones(A + 'Baroque Tenor Recorder/SusVib', r'_([A-G]#?\d)_'), 1., .16, .12, .7, eq=np.concatenate([sos('low', 5200), peak(500, .8, 2)])),
        harp=Inst(zones('Chordophones/Composite Chordophones/Folk Harp', r'_([A-G]#?\d)_'), .9, .9, .25, 1.),
        glass=Inst({k + 12: v[0] for k, v in {63: glob.glob(f'{VCSL}/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/glass1*'), 66: glob.glob(f'{VCSL}/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/glass2*'), 74: glob.glob(f'{VCSL}/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/glass4*')}.items()}, .8, 1.2, .1, 1.),
        sao=gm(73, 66, 93, gain=.9, release=.1, pan=.1, eq=bamboo), xich=gm(77, 57, 87, gain=.95, release=.22, pan=.08),
        nhi=gm(110, 55, 88, gain=.95, release=.14, pan=-.06, eq=nasal), tyba=gm(106, 45, 84, gain=.9, release=.3, pan=.3, dur=3.),
        duong=gm(15, 48, 86, gain=.85, release=.6, pan=.32, dur=4.), str=gm(48, 36, 79, gain=.8, release=.7), cello=gm(42, 33, 60, gain=.9, release=.25, pan=.12), bass=gm(43, 28, 48, gain=1., release=.2),
        stac=gm(48, 33, 67, gain=1., release=.09, eq=np.concatenate([sos('high', 70), peak(1800, 1, 3)])), choir=gm(52, 43, 76, gain=.8, release=.9), brass=gm(61, 40, 72, gain=.85, release=.2, pan=-.1), chuong=gm(14, 60, 84, gain=.7, release=2.2, pan=.2),
    )
    for k in ('choir', 'str', 'stac', 'brass'): B[k].fix = _Zero()
    return type('Band', (), B)
class _Zero(dict):   # dàn hợp âm nhiều bè nên không đo lệch từng mẫu
    def __contains__(s, k): return True
    def __getitem__(s, k): return 0.

D = {k: v for k, v in dict(
    big='Bass Drum 2/bassdrum_hit_f.wav', boom='Bass Drum 2/bassdrum_hit_ff.wav', soft='Bass Drum 2/bassdrum_hit_mp1.wav', fl='Frame Drum/HDrumL_Hit_v3_rr1_Sum.wav', fl2='Frame Drum/HDrumL_Hit_v2_rr1_Sum.wav', fm='Frame Drum/HDrumL_HitMuted_v3_rr1_Sum.wav',
    fs='Frame Drum/HDrumS_Hit_v3_rr1_Sum.wav', fs2='Frame Drum/HDrumS_Hit_v2_rr2_Sum.wav', hand='Frame Drum/HDrumS_Hand_v1_rr1_Sum.wav', tom='Tom 1/Mallet/TomH_HitM_v4_rr1_Mid.wav', tom2='Tom 1/Mallet/TomH_HitM_v3_rr2_Mid.wav', rim='Tom 1/TomH_rimS_v4_rr1_Mid.wav').items()}
D = {k: M + v for k, v in D.items()} | {k: I + v for k, v in dict(gong='Gong 1/gong_f.wav', gongs='Gong 1/gong_p.wav', gong2='Gong 1/gong_2_mp.wav', crash='Clash Cymbals 1/cymbal_crash1_mf1.wav', crashf='Clash Cymbals 1/cymbal_crash1_ff2.wav', choke='Clash Cymbals 1/cymbal_crash1_short1.wav', swell='Suspended Cymbal 1/susCymb1_cresc_2s.wav', swell4='Suspended Cymbal 1/susCymb1_cresc_4s.wav',
    wood='Woodblock/wood_click_mp.wav', woodf='Woodblock/wood_click_f_rr1.wav', clave='Claves/Claves1_Hit_v2_rr1_Mid.wav', slitH='Slit Drum/LogDrumHi_MedM_v2_rr1_Sum.wav', slitL='Slit Drum/LogDrumLo_MedM_v2_rr1_Sum.wav', hb1='Hand Bells, Nepalese/HB_1.wav', hb2='Hand Bells, Nepalese/HB_2.wav', hb3='Hand Bells, Nepalese/HB_3.wav', fing='Finger Cymbals/Fing_Cymb.wav',
    anvil='Anvil/Anvil_Hit1_v3_rr1_Mid.wav', anvil2='Anvil/Anvil_Hit2_v2_rr1_Mid.wav', brake='Brake Drum/BrakeDrum1_Hammer_v3_rr1_Mid.wav', rat='Ratchet/Ratchet1_Crank_rr1_Mid.wav', tree='Bell Tree/Stroke/BellTree_Stroke_3_Mid.wav', chime='Mark Trees/Legacy/windchimes_slowDesc1.wav').items()}

def grid(tr, bars, pats, per=16):
    """pats: {trống: (mẫu, độ to, chỉnh)}; X mạnh, x vừa, - nhẹ, . nghỉ; mỗi ký tự là 1/per ô nhịp"""
    for bar in bars:
        for d, (pt, v, *o) in pats.items():
            for i, c in enumerate(pt):
                if c != '.': tr.hit(D[d], bar * tr.beats + i * tr.beats / per, v * {'X': 1, 'x': .68, '-': .38}[c] * tr.rng.uniform(.92, 1.05), rate=tr.rng.uniform(.985, 1.015), **(o[0] if o else {}))

CH = {'1': (0, 7, 12, 16, 19, 24), '6': (-3, 4, 9, 12, 16, 21), '4': (-7, 0, 5, 9, 12, 21), '5': (-5, 2, 7, 14, 19, 26), '2': (2, 9, 14, 17, 21, 26), '3': (4, 11, 16, 19, 23, 28), '7b': (-2, 5, 10, 14, 17, 22),
      '1m': (0, 7, 12, 15, 19, 24), '2b': (1, 8, 13, 17, 20, 25), '6b': (-4, 3, 8, 12, 15, 20), '4m': (-7, 0, 5, 8, 12, 17), '5s': (-5, 2, 7, 12, 14, 19), '1s': (0, 7, 12, 14, 19, 24)}
def pad(tr, inst, chords, bars=1, idx=(0, 1, 3), vel=.45, oct=-12, at=0, bus='pad', wet=.3, over=1.06):
    for i, c in enumerate(chords.split()):
        if c != '0':
            for j in idx: tr.note(inst, tr.key + CH[c][j] + oct, (at + i * bars) * tr.beats, bars * tr.beats * over, vel, bus, wet, hum=.02)
def arp(tr, inst, chords, pat, unit=.5, vel=.5, oct=0, at=0, ring=3., bus='arp', wet=.25):
    for i, c in enumerate(chords.split()):
        for j, p in enumerate(pat.split()):
            if p != '.': tr.note(inst, tr.key + CH[c][int(p[0])] + oct + 12 * p.count("'"), (at + i) * tr.beats + j * unit, unit * ring, vel * (1.15 if j == 0 else tr.rng.uniform(.8, 1.)), bus, wet)
def bars_of(text): return len([b for b in text.split('|') if b.strip()])
def line(tr, inst, text, at=0, **k): play(tr, inst, text, at=at * tr.beats, repeat_check=bars_of(text) * tr.beats, **k)

# ---------- Sáu vực ----------
def trung(b):
    """Vân Trung Châu: làng quê, chợ, sáng sủa."""
    t = Track('trung', 84, 16, key=62, reverb=(1.9, 1., .02))
    P = "3- 5- 6_ 5_ 3 2- | /3 5 6- 5--- | 6- 1'- 6_ 5_ 3 5- | 2----- 3_ 5_ 0 | 3- /5- 6_ 1'_ 6 5- | 3 2 1- 2-- 3 | 6,- 1- 2_ 3_ 5 3- | 1------ 0"
    Q = "1'- 1'_ 2'_ 6 5- 6- | /3'- 2'_ 1'_ 2' 1'--- | 6- 5_ 6_ 1' 6_ 5_ 3 2- | 3--- 5--- | 6- /1'- 2'_ 1'_ 6 5- | 3 5 6 1' 5--- | 3- 2_ 3_ 5 3_ 2_ 1 6,- | 1------ 0"
    line(t, b.sao, P, tr_oct=1, vel=.62, vib=.16); line(t, b.nhi, Q, at=8, vel=.6, vib=.22)
    line(t, b.sao, "0------- | 0--- 5'- 6'- | 0------- | 0- 3'_ 5'_ 6' 5'--- | 0------- | 0--- 3' 5' 3'- | 0------- | 0--- 5- 3-", at=8, vel=.38, vib=.1)
    ch = '1 6 4 5 1 6 5s 1 6 1 4 5 6 1 5s 1'
    arp(t, b.tranh, ch, '0 1 2 3 4 3 2 1', vel=.5, ring=3.5); line(t, b.tranh, P, vel=.42, legato=2.6, bus='arp', tr_oct=1); pad(t, b.str, ch, vel=.4, idx=(0, 1, 2, 3)); pad(t, b.cello, ch, idx=(0,), vel=.45)
    grid(t, range(16), {'fl2': ('x.....-.x...-...', .30), 'fs2': ('....-.......-.-.', .2, dict(p=.3)), 'wood': ('....-.......-...', .07, dict(p=-.4))}); grid(t, range(8, 16), {'hand': ('..-..-....-..-..', .16, dict(p=.4))})
    for q in (0, 32): t.hit(D['fing'], q, .1, p=.4, wet=.4)
    return t.mix(dict(lead=1.05, arp=.8, pad=.5, drum=1))
def bac(b):
    """Hàn Uyên Bắc Cảnh: tuyết, mênh mông, rất thưa."""
    t = Track('bac', 60, 12, key=67, reverb=(4.2, .9, .04))
    line(t, b.xich, "/6----- 5_ 6_ 0 | 3------- | 5-- 6 1'-- 6 | 5- 3----- | /2-- 3 5-- 3 | 2- 1- 6,--- | 3-- 5 /6--- | 0------- | 6- 1'- /2'-- 1' | 6- 5- 3--- | 2- 3- 5- 2- | 6,-------", vel=.62, vib=.18, wet=.55)
    ch = '6 6 4 1 2 6 1 5 4 1 5 6'
    pad(t, b.str, ch, vel=.42, idx=(0, 1, 2)); pad(t, b.bass, ch, idx=(0,), vel=.4, oct=-24)
    arp(t, b.harp, ch, '0 . 2 . 4 . . 3', vel=.42, ring=6, wet=.5); arp(t, b.tranhV, ch.split()[0] + ' 6 6 6', '. . . . 5 . . .', vel=.3, ring=5, wet=.5, at=7)
    for q, m in ((4, 74), (12, 76), (20, 71), (28, 74), (36, 76), (44, 74)): t.note(b.glass, m, q, 5, .4, 'glass', .6)
    for q in (0, 16, 32): t.hit(D['soft'], q, .3, wet=.5); t.hit(D['hb' + str(q // 16 + 1)], q + 2, .1, wet=.7, p=.3, to=(64, 71, 64)[q // 16])
    t.hit(D['gongs'], 28, .16, wet=.4, to=64)
    return t.mix(dict(lead=.95, pad=.6, arp=1.4, glass=.45, drum=.8))
def dong(b):
    """Thanh Mộc Đông Vực: rừng trúc, hồ sen, nhịp ba chậm."""
    t = Track('dong', 72, 20, beats=3, key=65, reverb=(3., 1., .03))
    line(t, b.tieu, "5-- 6 1'- | /2'--- 1'- | 6- 1' 6 5- | 5----- | 3-- 5 6- | 1'- 6- 5- | 2-- 3 5_ 3_ 2 | 2----- | 5-- 6 1'- | 2'- /3'- 2'- | 1'- 6 1' 6 5 | 6----- | 1'-- 6 5- | 3- 5- 2- | 1- 2- 3 2 | 5,----- | 6,- 1- 2- | 3- 5 3 2- | /5-- 6 5- | 5-----", vel=.66, vib=.08, wet=.45)
    ch = '1 5 6 1 6 4 2 5 1 5 4 6 6 1 2 5 4 1 5s 1'
    arp(t, b.tranh, ch, "0 2 3 4 3 2", vel=.45, ring=4, wet=.35); arp(t, b.harp, ch, ". . . . . . 4 . 3 . 5 .", unit=.25, vel=.3, oct=12, ring=8, wet=.5)
    pad(t, b.str, ch, vel=.36, idx=(0, 1, 3)); pad(t, b.cello, ch, idx=(0,), vel=.5); pad(t, b.bass, ch, idx=(0,), vel=.4, oct=-24)
    line(t, b.nhi, "3'----- | 2'----- | 1'--- 6- | 5-----", at=15, vel=.3, vib=.18, wet=.5)
    for q in range(0, 60, 12): t.hit(D['slitL'], q, .16, wet=.4, p=-.3); t.hit(D['slitH'], q + 4.5, .09, wet=.4, p=.3)
    for q in (9, 33, 57): t.hit(D['chime'], q, .06, wet=.5, p=.4)
    return t.mix(dict(lead=.8, arp=1.25, pad=.95, drum=1.3))
def tay(b):
    """Kim Thạch Tây Mạc: đá, gió, xưởng cơ quan, có nhịp."""
    t = Track('tay', 96, 20, key=60, reverb=(1.5, .9, .015))
    r1, r2 = '2 2_ 2_ 5 6 5 3 2 1', "2 2_ 2_ 5 6 1' 6 5 3"
    line(t, b.tyba, ' | '.join([r1, r2] * 10), vel=.6, legato=1.4, bus='riff', wet=.15); line(t, b.duong, ' | '.join(['0------- '] * 4 + ["2' 0 6 0 5 0 6 0", "2' 0 1' 0 6 0 5 0"] * 8), vel=.4, legato=2, bus='riff', wet=.25)
    line(t, b.nhi, "2--- 5- 6_ 5_ 3 | /2------ 0 | 5-- 6 1'- 6- | \\5------ 0 | 6- 6_ 1'_ 2' 1' 6 5- | 3- 5- 6-- 5 | 3 2 1 2 3- 5- | /2------ 0", at=4, tr_oct=1, vel=.62, vib=.24)
    line(t, b.sao, "2'-- 1' 6- 1'- | 5-- 6 5--- | 3- 5_ 6_ 1' 6- 5- | /6------ 0 | 5- 3_ 5_ 6 5 3 2- | 1- 2_ 3_ 5 3--- | 2- 1_ 2_ 6, 5,- 1- | 2------ 0", at=12, tr_oct=1, vel=.56, vib=.14)
    ch = '2 2 2 2 ' + '2 2 5 5 6 3 1 2 ' + '2 5 1 6 5 1 5 2'
    pad(t, b.cello, ch, idx=(0, 1), vel=.42); pad(t, b.str, ch, idx=(2, 3), vel=.3, at=0)
    grid(t, range(20), {'fl': ('X.....x...x.....', .5), 'fs': ('....x..-....x.-.', .3, dict(p=.25)), 'woodf': ('..-...-...-...--', .09, dict(p=-.45)), 'slitL': ('x..-..x...-.x...', .16, dict(p=-.2))}); grid(t, range(3, 20, 4), {'rat': ('........x.......', .07, dict(p=.5)), 'anvil2': ('............-...', .1, dict(p=.4, wet=.3))}); grid(t, range(12, 20), {'big': ('x.......x.......', .34)})
    return t.mix(dict(lead=1., riff=.75, pad=.5, drum=1))
def nam(b):
    """Xích Diễm Nam Cương: dung nham, ma tộc, nặng và gằn."""
    t = Track('nam', 76, 16, key=62, reverb=(2.8, .7, .03))
    line(t, b.nhi, "0------- | 1--- /2b- 1- | 5,------- | 0--- 5,- 1- | 2b--- 4- 2b- | \\1------- | 5-- 6b 5- 4- | 2b- 1----- | 5- 6b- /1'--- | 6b- 5_ 6b_ 5 4--- | 4-- 5 4- 2b- | \\1------- | 1'-- 2b' 1'- 6b- | 5--- 4- 2b- | 4- 2b- 1- 2b- | 1-------", vel=.66, vib=.28, wet=.4)
    ch = '1m 1m 1m 2b 2b 1m 6b 1m 1m 6b 4m 1m 6b 1m 2b 1m'
    pad(t, b.choir, ch, vel=.36, idx=(1, 2, 3)); pad(t, b.str, ch, vel=.42, idx=(0, 1, 2)); 
    line(t, b.cello, ' | '.join(["1 0 1 1 0 1 2b 1", "1 0 1 1 0 5, 6b, 5,"] * 8), tr_oct=-1, vel=.6, legato=.8, bus='riff', wet=.12); line(t, b.bass, ' | '.join(['1-- 1-- 1-'] * 16), tr_oct=-2, vel=.55, bus='riff', wet=.1)
    line(t, b.tranh, ' | '.join(["0------- | 0--- 0 1' 2b' 1' | 0------- | 0--- 5 4 2b 1"] * 4), vel=.5, legato=3, bus='riff', wet=.4)
    grid(t, range(16), {'boom': ('X.........x.....', .55), 'fl': ('....x.....-...x.', .34), 'tom2': ('............x.-.', .26, dict(p=-.3))}); grid(t, range(8, 16), {'fs': ('..-...-...-...-.', .16, dict(p=.35)), 'brake': ('....x.......x...', .07, dict(p=.4, wet=.3))})
    for q in (0, 32): t.hit(D['gong'], q, .34, wet=.3, to=62)
    t.hit(D['swell4'], 28, .14); t.hit(D['swell4'], 60, .14)
    return t.mix(dict(lead=1., pad=.62, riff=.72, drum=1))
def minh(b):
    """U Minh Hải: bến đò người chết, lạnh và vắng."""
    t = Track('minh', 54, 12, key=60, reverb=(5., .7, .05))
    line(t, b.tranhV, "6,-- /1 3--- | 2-- 1 6,--- | 5,-- 6, 2--- | 3------- | 6-- 5 3--- | 2- 3- 1--- | 2-- 3 5- 3- | 6,------- | 6,-- 1 3--- | 5- /6- 3--- | 2- 1- 2- 3- | 6,-------", vel=.6, legato=2, wet=.5)
    line(t, b.nhi, "0--- 3--- | 2- 3_ 2_ 1 6,--- ", at=2, tr_oct=1, vel=.42, vib=.3, wet=.7); line(t, b.nhi, "0--- /6--- | 5- 6_ 5_ 3 \\2---", at=6, tr_oct=1, vel=.42, vib=.3, wet=.7); line(t, b.nhi, "3--- 2- 1- | \\6,-------", at=10, tr_oct=1, vel=.42, vib=.3, wet=.7)
    ch = '6 6 5 3 6 4 5 6 6 1 5 6'; ch = ch.replace('3', '6')
    pad(t, b.choir, ch, vel=.34, idx=(1, 2, 3), wet=.5); pad(t, b.bass, ch, idx=(0,), vel=.4, oct=-24); pad(t, b.str, ch, idx=(0, 1), vel=.3)
    for q, m in ((6, 81), (15, 76), (22, 84), (31, 76), (38, 81), (46, 79)): t.note(b.chuong, m, q, 3, .4, 'bell', .7)
    for q in (0, 12, 24, 36): t.hit(D['gongs'], q, .11, wet=.6, rate=.8, to=69); t.hit(D['soft'], q + 2, .22, wet=.6); t.hit(D['soft'], q + 2.7, .13, wet=.6)
    return t.mix(dict(lead=1.25, pad=.65, bell=.8, drum=.8))

# ---------- Giao đấu ----------
def dau(b):
    """Đấu tay đôi, hướng 1: căng, ít nốt, chừa chỗ cho tiếng kiếm."""
    t = Track('dau', 96, 20, key=65, reverb=(2.4, .9, .025))
    line(t, b.tranh, ' | '.join(["6, 0 0 6,_ 6,_ 0 3 0 5,", "6, 0 0 6,_ 6,_ 0 2 1 0"] * 10), vel=.5, legato=1.6, bus='riff', wet=.25)
    line(t, b.xich, "/6----- 5- | 3------- | 0- 5- 6- 1'- | /2'---- 1'_ 6_ 0- | /6------- | 0--- 3- 5- | 6- 5_ 3_ 2--- 3 | 6,-------", at=4, vel=.58, vib=.2, wet=.45)
    line(t, b.nhi, "0- 3- 5- 6- | /1'----- 6- | 5- 3- 2--- | 3------- | 0- 6- 1'- 2'- | /3'---- 2'_ 1'_ 6- | 5- 6- 1'_ 6_ 5 3- | /6-------", at=12, vel=.52, vib=.24, wet=.4)
    ch = '6 6 6 6 6 6 4 5 6 6 4 6 6 4 5 6 6 4 5 6'
    pad(t, b.str, ch, idx=(0, 1), vel=.34); pad(t, b.bass, ch, idx=(0,), vel=.42, oct=-24)
    grid(t, range(20), {'soft': ('x..-......x.....', .34), 'fm': ('......-.....-...', .2, dict(p=.2)), 'wood': ('....-.......-..-', .05, dict(p=-.4))}); grid(t, range(12, 20), {'fs2': ('..-...-...-...-.', .1, dict(p=.35))}); grid(t, (3, 11, 19), {'tom2': ('..........x.-.x.', .16, dict(p=-.2))})
    t.hit(D['gongs'], 0, .14, wet=.4, to=62)
    return t.mix(dict(lead=1., riff=.95, pad=.7, drum=.9), lufs=-21.)
def dau2(b):
    """Đấu tay đôi, hướng 2: thanh thoát, sáo và đàn tranh chảy đều."""
    t = Track('dau2', 112, 24, key=65, reverb=(2.2, 1., .02))
    P = "6-- 1' 2'- 1'_ 6_ 5 | 6-- 5 6- 1'- | /3'-- 2' 1'- 6- | 2'------ 0 | 3'-- 2'_ 3'_ 2' 1' 6- | 1'-- 6 5- 3- | 5- 6- 1'- 2'_ 1'_ 6 | /6------ 0"
    Q = "3--- 5- 6- | 1'--- 6--- | 2'-- 1' 6- 5- | 3------ 0 | 3--- 5- 6- | /2'--- 1'- 6- | 5- 3_ 5_ 6- 1'- 5 | 6------ 0"
    ch = '6 4 1 5 6 4 5 6 ' * 3
    line(t, b.sao, P, vel=.56, vib=.14, wet=.3); line(t, b.nhi, Q, at=8, vel=.54, vib=.24, wet=.35); line(t, b.sao, P, at=16, vel=.56, vib=.14, wet=.3); line(t, b.nhi, Q, at=16, vel=.34, vib=.2, wet=.35)
    arp(t, b.tranh, ch, "0 2 3 4 3 2 1 2", vel=.44, ring=3, wet=.3); arp(t, b.harp, ch, "4 . . 5 . . 3 .", vel=.26, ring=5, wet=.4)
    pad(t, b.str, ch, idx=(0, 1, 3), vel=.36); pad(t, b.cello, ch, idx=(0,), vel=.4)
    grid(t, range(24), {'soft': ('x.....-.x.......', .34), 'fs2': ('....x.......x.-.', .14, dict(p=.3)), 'wood': ('..-...-...-...-.', .04, dict(p=-.4))})
    return t.mix(dict(lead=1., arp=.95, pad=.7, drum=.95), lufs=-20.5)
def dau3(b):
    """Đấu tay đôi, hướng 3: võ hiệp dứt khoát, tỳ bà với trống da, không có trống trầm dồn."""
    t = Track('dau3', 124, 24, key=65, reverb=(1.5, .95, .015))
    r = ["6, 6,_ 6,_ 0 5, 6, 0 1 2", "6, 6,_ 6,_ 0 3 2 0 1 5,"]
    line(t, b.tyba, ' | '.join(r * 12), vel=.52, legato=1.2, bus='riff', wet=.18)
    M1 = "/6- 6_ 5_ 6 3 5- 5 | 6------ 0 | 1'- 1'_ 6_ 1' 2' 3'- 3' | /2'------ 0 | 3'- 2'_ 1'_ 2' 6 1'- 2' | 6- 5_ 3_ 5---- | 2- 3_ 5_ 6 5 3 2 1 | 3------ 0"
    line(t, b.nhi, M1, at=4, vel=.56, vib=.22, wet=.28)
    line(t, b.sao, "3'-- 2' 1'- 6- | 1'------ 0 | 2'- 1'_ 6_ 5- 6- 1' | /3'------ 0 | 5'-- 3' 2'- 1'- | 2'- 1'_ 6_ 1'---- | 6- 5_ 6_ 1' 2' 1' 6 5 | 6------ 0", at=12, vel=.52, vib=.14, wet=.28)
    ch = '6 6 6 6 6 6 4 5 6 5 4 6 6 4 5 6 1 4 5 6 6 6 4 5'
    pad(t, b.cello, ch, idx=(0, 1), vel=.4); pad(t, b.str, ch, idx=(1, 3), vel=.28)
    grid(t, range(24), {'fl2': ('X.....x...x.....', .34), 'fs': ('....x..-....x.-.', .22, dict(p=.25)), 'clave': ('..-...-...-...-.', .05, dict(p=-.4))}); grid(t, (3, 11, 19, 22, 23), {'hand': ('........x.x.x.xx', .2, dict(p=.35))})
    return t.mix(dict(lead=1., riff=.9, pad=.6, drum=.95), lufs=-20.5)
def boss(b):
    """Boss chung: tà khí, dồn dập, có hợp xướng."""
    t = Track('boss', 150, 32, key=60, reverb=(1.8, .8, .015))
    r = {'i': "1 1 2b 1 1 1 3b 2b", 'v': "1 1 2b 1 5 4 3b 2b", 'b': "6b, 6b, 1 6b, 6b, 6b, 3b 1", 'n': "2b 2b 4 2b 2b 2b 5 4"}
    prog = 'i v i v i b n i i b n i i b n i i b n v'.split() + 'i i b n'.split() + 'i b n i i b n v'.split()
    line(t, b.stac, ' | '.join(r[c] for c in prog), tr_oct=-1, vel=.8, legato=.75, bus='riff', wet=.1); line(t, b.cello, ' | '.join(r[c] for c in prog), tr_oct=-2, vel=.75, legato=.8, bus='riff', wet=.06)
    line(t, b.brass, "1--- 5--- | 6b--- 5--- | 4- 3b- 2b- 4- | 1------- | 1--- 5--- | 1'--- 6b--- | 5- 4- 2b- 4- | 5-------", at=4, vel=.62, wet=.25, tr_oct=-1, bus='brass')
    E = "1- 2b 1 5- 4- | /6b--- 5--- | 4 5 6b 5 4- 2b- | \\1------- | 5- 6b 5 1'- 7b- | 6b--- 5--- | 4- 2b- 4- 5- | /1'-------"
    line(t, b.nhi, E, at=12, tr_oct=1, vel=.7, vib=.28, wet=.25); line(t, b.nhi, E, at=24, tr_oct=1, vel=.66, vib=.28, wet=.25); line(t, b.brass, "1--- 5--- | 1'--- 6b--- | 5- 4- 2b- 4- | 1------- | 1--- 5--- | 1'--- 6b--- | 5- 4- 2b- 4- | 5-------", at=24, vel=.55, wet=.25, tr_oct=-1, bus='brass')
    ro = {'i': '1m', 'v': '1m', 'b': '6b', 'n': '2b'}
    pad(t, b.choir, ' '.join(['0'] * 12 + [ro[c] for c in prog[12:]]), idx=(1, 2, 3), vel=.45, oct=0)
    line(t, b.tranh, ' | '.join(["1'_ 1'_ 1'_ 1'_ 2b'_ 1'_ 6b_ 5_ 1'_ 1'_ 1'_ 1'_ 5_ 6b_ 5_ 4_"] * 4), at=20, vel=.62, legato=1.6, bus='riff', wet=.15)
    base = {'boom': ('X.....X...x.....', .72), 'tom': ('....x.......x.xx', .4, dict(p=-.25)), 'fl': ('x.x.X.x.x.x.X.x.', .4, dict(p=.2)), 'fs': ('.-.-.-.-.-.-.-.-', .2, dict(p=.35))}
    grid(t, [*range(0, 20), *range(24, 32)], base); grid(t, range(20, 24), {'boom': ('X.......x..x....', .8), 'rim': ('....X.......X...', .24), 'fl': ('..x...x...x...xx', .3)}); grid(t, (3, 11, 19, 23, 31), {'tom': ('....x.x.x.xxxxxx', .45), 'big': ('........x...x.x.', .5)})
    for q in (0, 48, 96): t.hit(D['gong'], q, .4, to=60); t.hit(D['crashf'], q, .22, p=.2)
    t.hit(D['gong2'], 80, .4, to=60); t.hit(D['swell'], 90.5, .24); t.hit(D['swell'], 122.5, .22); t.hit(D['choke'], 78, .2)
    return t.mix(dict(lead=1.2, riff=.75, brass=1.2, pad=.95, drum=.68), lufs=-15., wet=.8)
def nang(b):
    """Boss đá, rối gỗ, dung nham: chậm, nặng, có tiếng đe và bánh răng."""
    t = Track('nang', 108, 24, key=64, reverb=(1.7, .8, .015))
    r = {'a': "1 0 1 1 2b- 0 1", 'b': "1 0 1 1 5, 0 6b, 5,", 'c': "4 0 4 4 6b- 0 5", 'd': "2b 0 2b 2b 4- 3b 2b"}; prog = list('abab' + 'abcdabcd' + 'aaaa' + 'abcdabcb')
    for ins, o, v in ((b.stac, -1, .85), (b.stac, -2, .8), (b.bass, -2, .8)): line(t, ins, ' | '.join(r[c] for c in prog), tr_oct=o, vel=v, legato=.85, bus='riff', wet=.1)
    G = "1----- 5,- | 1-- 2b 1--- | 4----- 5- | 6b- 5- 4- 2b- | 1----- 5- | /6b-- 5 1--- | 4- 5- 6b- 4- | 2b--- 1---"
    line(t, b.brass, G, at=4, vel=.7, wet=.25, tr_oct=-1, bus='brass'); line(t, b.brass, G, at=16, vel=.66, wet=.25, tr_oct=-1, bus='brass'); line(t, b.xich, "5- 6b- 5--- | /1'--- 6b- 5- | 4-- 5 6b- 4- | 2b- 4- 5--- | 5- 6b- 1'--- | /2b'--- 1'- 5- | 6b- 5- 4- 2b- | 1-------", at=16, vel=.6, vib=.2, wet=.3)
    pad(t, b.choir, '0 0 0 0 1m 1m 4m 2b 1m 1m 4m 2b 1m 1m 2b 1m 1m 1m 4m 2b 1m 1m 4m 1m', idx=(1, 2, 3), vel=.45, oct=-12)
    grid(t, range(24), {'boom': ('X..x..X...x.....', .8), 'tom': ('....X.......X...', .5, dict(p=-.2)), 'brake': ('....x.......x.-.', .12, dict(p=.3, wet=.25)), 'fl': ('..x...x.x...x.xx', .32, dict(p=.2))})
    grid(t, range(0, 24, 2), {'anvil': ('........x.......', .16, dict(p=.35, wet=.35))}); grid(t, range(12, 16), {'rat': ('x.......x.......', .12, dict(p=-.4)), 'slitL': ('x.xx.x.xx.xx.x.x', .24), 'slitH': ('.x..x.x..x..x.x.', .16, dict(p=.4))}); grid(t, (3, 11, 15, 23), {'tom': ('........x.x.xxxx', .46), 'big': ('........x...x...', .5)})
    for q in (0, 16, 64): t.hit(D['gong'], q, .42, to=64); t.hit(D['crash'], q, .2)
    t.hit(D['swell'], 60.4, .22)
    return t.mix(dict(lead=1.35, riff=.7, brass=1.05, pad=.8, drum=.66), lufs=-15., wet=.8)

TRACKS = dict(trung=trung, bac=bac, dong=dong, tay=tay, nam=nam, minh=minh, dau=dau, dau2=dau2, dau3=dau3, boss=boss, nang=nang)
PRE, POST, RATE = .12, .25, 64   # đệm hai đầu để vòng lặp không dính khoảng lặng mà bộ nén mp3 chèn vào

def make(name):
    y = TRACKS[name](band()); L = len(y); a, z = int(PRE * SR), int(POST * SR)
    x = np.concatenate([y[-a:], y, y[:z]]).astype(np.float32); os.makedirs(OUT, exist_ok=True); p = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{RATE}k', '-ar', '32000', '-joint_stereo', '1', p], input=x.tobytes(), check=True)
    np.save(os.path.join(CACHE, name + '.npy'), y.astype(np.float32))
    return name, round(L / SR, 5)

if __name__ == '__main__':
    names = sys.argv[1:] or list(TRACKS); band()
    with Pool(4) as p: got = dict(p.imap_unordered(make, names))
    f = os.path.join(OUT, 'loops.json'); old = json.load(open(f)) if os.path.exists(f) else {}
    json.dump({k: v for k, v in sorted((old | got).items())}, open(f, 'w'), indent=1); print(got)
