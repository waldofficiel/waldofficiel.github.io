# 91 SERPLUMA (spirale au sol), 92 QUETZALITO (en S, collerette de plumes, petites ailes), 93 QUETZALDRAK (ondule dans les airs, grandes ailes, coiffe, anneaux d'or), 87 MARÉVIATHAN (serpent des mers à bosses, crête de nageoires, cornes)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def serp(st):
    M = Mon(st, seed=st); b = M.bone
    GN = lin('#30b890'); GN2 = lin('#1a7a60'); GO = lin('#ffc830'); RED = lin('#e02a3a'); CR = lin('#fff0c0')
    if st == 87: GN = lin('#2a5aa0'); GN2 = lin('#16306a'); CR = lin('#a8d8e8')
    N = 14; pts = []
    for i in range(N + 1):
        t = i / N
        if st == 91:
            a = t * 9.5; r = .6 - t * .45
            p = (math.cos(a) * r, .12 + max(0, (t - .72)) * 3.2, math.sin(a) * r) if t < .75 else (math.cos(a) * .15 * 0 + .0, .12 + (t - .72) * 3.0, .15 + (t - .75) * .6)
        elif st == 92: p = (math.sin(t * 6.0) * .25 * (1 - t * .3), .1 + t * 2.0, -.3 + math.cos(t * 6) * .2 + t * .3)
        elif st == 93: p = (0, 1.4 + math.sin(t * 9) * .3 + t * .5, -1.6 + t * 3.0)
        else: p = (math.sin(t * 2) * .1, .25 + max(0, math.sin(t * 14)) * .55 * (t < .78) + (t > .78) * (t - .78) * 6.0, -2.0 + t * 3.0)
        pts.append(p)
    pts.reverse()  # tête en premier
    names = ['head', 'neck'] + ['body%d' % i for i in range(N - 2)]
    b('head', pts[1], pts[0])
    b('neck', pts[2], pts[1], 'head') if False else None
    # chaîne : racine au milieu du corps
    mid = N // 2; b('root', pts[mid], pts[mid - 1])
    prev = 'root'; bn = {}
    for i in range(mid - 1, 0, -1): n = 'chest' if i == mid - 1 else ('neck' if i == 1 else 'sp%d' % i); b(n, pts[i + 1] if False else pts[i], pts[i - 1], prev) if False else None
    # plus simple : os successifs de la queue vers la tête
    M.bones = []; M.B = {}
    b('root', pts[mid], pts[mid - 1]); prev = 'root'
    for i in range(mid - 1, 1, -1): n = 'chest' if i == mid - 1 else 'sp%d' % i; b(n, pts[i], pts[i - 1], prev); bn[i] = n; prev = n
    b('neck', pts[1], pts[0], prev); bn[1] = 'neck'
    HC = V(pts[0]) + (V(pts[0]) - V(pts[1])).normalized() * .12; HR = (.24, .2, .26) if st != 93 else (.3, .25, .32)
    if st == 87: HR = (.3, .24, .34)
    b('head', tuple(V(pts[0])), tuple(V(pts[0]) + (V(pts[0]) - V(pts[1])).normalized() * .4 + V((0, .05, 0))), 'neck')
    tail_names = M.chain('tail', [pts[i] for i in range(mid, N + 1)], 'root')
    rad = []
    for i in range(N + 1):
        t = i / N; rad.append((.22 if st in (93, 87) else .17) * (1 - t * .85) + .02)
    segb = []
    for i in range(N):
        if i == 0: segb.append('neck')
        elif i < mid: segb.append(bn.get(i, 'chest'))
        else: segb.append(tail_names[min(i - mid, len(tail_names) - 1)])
    M.T('b', pts, rad, segb)
    M.E('b', tuple(HC), HR, 'head'); d = (V(pts[0]) - V(pts[1])).normalized(); sn = HC + d * HR[2] * .9 + V((0, -.03, 0))
    M.T('b', [tuple(HC + d * HR[2] * .3), tuple(sn)], [HR[0] * .7, HR[0] * .45], 'head')
    def pc(x, y, z, v):
        c = mix(GN, GN2, sstep(.0, .5, abs(math.sin(z * 10 + x * 10))) * .5)
        if v.normal.z < -.3 if False else False: pass
        c = mix(c, CR, .0)
        if st != 87 and abs(math.sin(z * 18 + y * 9)) < .15: c = mix(c, GO, .7)
        return c
    M.body('b', pc, voxel=.012, smooth=8, target=11000)
    eyeS(M, tuple(HC), 50, 16, (.07, .075, .045), sink=.3, tilt=10 if st in (93, 87) else 0, lid=.12 if st in (93, 87) else 0, lidcol=GN2)
    arcS(M, 'mouth', tuple(HC + d * .1), -40, 40, -18, -18, .01, 'mouth', (.15, .03, .05))
    if st in (92, 93):  # collerette de plumes
        for q in range(14):
            a = q / 14 * 6.283; base = V(pts[2]) + V((math.cos(a) * rad[2], math.sin(a) * rad[2], 0))
            feather(tuple(base), (math.cos(a), math.sin(a), -.3), (0, 0, 1), .3 if st == 92 else .45, .08, GN, [RED, GO, lin('#2a6ad8')][q % 3], None, bend=.05)
        cf = feather_mesh('collar', .007); M.X(cf, 'feaC', None, bn.get(2, 'neck'))
        for sd, n in ((-1, 'L'), (1, 'R')):
            k = 4 if st == 92 else 5; S_ = V(pts[k]) + V((sd * rad[k], .05, 0)); E_ = S_ + (V((sd * .3, .2, -.05)) if st == 92 else V((sd * .5, .55, -.1))); W_ = E_ + (V((sd * .35, -.05, -.05)) if st == 92 else V((sd * .6, .45, -.12)))
            M.bone('wing1' + n, tuple(S_), tuple(E_), bn.get(k, 'chest')); M.bone('wing2' + n, tuple(E_), tuple(W_), 'wing1' + n)
            bird_wing(sd, S_, E_, W_, .5 if st == 92 else 1.1, (GN2, GN), (GN, GN2), (GN, GO), (RED, GO), tipc=GO, nprim=7 if st == 92 else 10, nsec=6 if st == 92 else 9, rows=2 if st == 92 else 3)
        wf = feather_mesh('wf', .007); XW(M, wf, 'feaW', None, ['wing1L', 'wing2L', 'wing1R', 'wing2R'] + list(set(bn.values())), .1)
    if st == 93:
        for q in range(9): feather(tuple(V(HC) + V(((q - 4) * .05, HR[1] * .8, -.05))), ((q - 4) * .15, 1, -.5), (0, 0, 1), .5 - abs(q - 4) * .04, .08, GO, [RED, lin('#2a6ad8'), GN][q % 3], None, bend=-.1)
        hf = feather_mesh('crest', .007); M.X(hf, 'feaC', None, 'head')
        for i in (4, 6, 8, 10): M.X(tor('ring%d' % i, pts[i], rad[i] + .02, .025, tuple(V(pts[i - 1]) - V(pts[i + 1]))), 'gold', GO, segb[i])
        tl = V(pts[-1])
        for q in range(7): feather(tuple(tl), (math.sin((q - 3) * .25), -.2, -1), (0, 1, 0), .6, .09, GN, [RED, GO][q % 2], None, bend=.05)
        tf = feather_mesh('tailf', .007); M.X(tf, 'feaW', None, tail_names[-1])
    if st == 91:
        for q in range(8): feather(tuple(V(HC) + V(((q - 3.5) * .04, HR[1] * .7, -.05))), ((q - 3.5) * .2, 1, -.6), (0, 0, 1), .22, .05, GN, RED, None, bend=-.08)
        hf = feather_mesh('crest', .006); M.X(hf, 'feaC', None, 'head')
    if st == 87:
        for i in range(2, N - 1):
            p = V(pts[i]); M.X(ellN('fin%d' % i, p + V((0, rad[i] * .9, 0)), (.02, .15 * (1 - i / N) + .04, .14), V((1, 0, 0)), up=(0, 1, -.3)), 'fin', lin('#60c0e0'), segb[i])
        for sd in (-1, 1):
            p, nn = surf(M, tuple(HC), sd * 30, 50); M.X(cone('horn%d' % sd, tuple(p), tuple(p + V((sd * .08, .25, -.15))), .05, bend=(0, .03, -.05)), 'horn', lin('#e8e0c8'), 'head')
            p, nn = surf(M, tuple(HC + d * .2), sd * 40, -20); M.X(skin('barb%d' % sd, [tuple(p), tuple(p + V((sd * .1, -.15, .05))), tuple(p + V((sd * .12, -.32, 0)))], [.02, .015, .005], sub=1), 'fin', lin('#60c0e0'), 'head')
    def idle(t, pb):
        k = 0
        for n in ['neck'] + ['sp%d' % i for i in range(2, N)] + ['chest'] + ['tail%d' % i for i in range(1, N)]:
            if n in pb: rot(pb, n, z=5 * S(t - k * .07), x=3 * S(t * 2 - k * .05)); k += 1
        rot(pb, 'head', x=4 * S(t + .2))
        for sd, sg in (('L', 1), ('R', -1)): rot(pb, 'wing1' + sd, y=sg * 18 * S(t)); rot(pb, 'wing2' + sd, y=sg * 12 * S(t - .08))
        if st == 93 and 'root' in pb: pb['root'].location = (0, .08 * S(t), 0)
    def att(t, pb):
        r = math.sin(t * math.pi); rot(pb, 'neck', x=-25 * r); rot(pb, 'head', x=15 * r)
        for sd, sg in (('L', 1), ('R', -1)): rot(pb, 'wing1' + sd, y=sg * 40 * S(t * 2))
    M.finish(idle, att)
for st in (91, 92, 93, 87): serp(st)
