# 10 PIOUPIOU (boule de plumes à houppette), 11 PIAFOU (crête, écharpe rouge), 12 AIGLATOR (aigle à tête blanche, bec crochu doré, grandes ailes, serres)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def build(st):
    M = Mon(st, seed=st); b = M.bone
    BR = lin('#9a6a3a'); BR2 = lin('#6a4224'); CRE = lin('#fff0d0'); CRE2 = lin('#f0d8a8'); OR = lin('#ffa020'); WH = lin('#fbfaf6')
    if st == 10: body_c = (0, .56, 0); body_r = (.47, .45, .45); HC = (0, 1.02, .12); HR = (.36, .34, .34); wing_s = .55; leg_y = .2
    elif st == 11: body_c = (0, .78, -.02); body_r = (.36, .42, .38); HC = (0, 1.4, .18); HR = (.3, .29, .3); wing_s = .75; leg_y = .36
    else: body_c = (0, 1.0, -.05); body_r = (.4, .52, .4); HC = (0, 1.86, .28); HR = (.24, .22, .27); wing_s = 1.15; leg_y = .5
    b('root', (0, body_c[1] - body_r[1] * .4, -.05), (0, body_c[1] + body_r[1] * .2, 0)); b('chest', (0, body_c[1] + body_r[1] * .2, 0), (0, body_c[1] + body_r[1] * .7, .06), 'root')
    nk0 = (0, body_c[1] + body_r[1] * .6, .06); b('neck', nk0, (0, HC[1] - HR[1] * .5, HC[2] - .03), 'chest'); b('head', (0, HC[1] - HR[1] * .5, HC[2] - .03), (0, HC[1] + HR[1], HC[2]), 'neck')
    M.E('b', body_c, body_r, 'chest' if st > 10 else 'root', rot=(-12 if st > 10 else 0, 0, 0))
    if st > 10:
        M.E('b', (0, body_c[1] + body_r[1] * .35, .1), (body_r[0] * .9, body_r[1] * .6, body_r[2] * .8), 'chest')
        M.T('b', [nk0, (0, HC[1] - HR[1] * .4, HC[2] - .02)], [body_r[0] * .55, HR[0] * .75], 'neck')
    M.E('b', HC, HR, 'head')
    if st == 12:
        for sd in (-1, 1): M.Mu('b', (sd * .03, HC[1] + .14, HC[2] + .22), (sd * .19, HC[1] + .13, HC[2] + .02), .055, .05, 'head')  # sourcils (air féroce)
    sh = {}; 
    for sd, n in ((-1, 'L'), (1, 'R')):
        S_ = V((sd * body_r[0] * .8, body_c[1] + body_r[1] * .45, -.05)); E_ = S_ + V((sd * .3 * wing_s, .18 * wing_s, -.04)); W_ = E_ + V((sd * .36 * wing_s, -.1 * wing_s, 0))
        if st == 10: S_ = V((sd * body_r[0] * .9, body_c[1] + body_r[1] * .25, .02)); E_ = S_ + V((sd * .05, -.12, -.1)); W_ = E_ + V((sd * .04, -.12, -.1))
        b('wing1' + n, tuple(S_), tuple(E_), 'chest'); b('wing2' + n, tuple(E_), tuple(W_), 'wing1' + n); b('wing3' + n, tuple(W_), tuple(W_ + V((sd * .5 * wing_s, .2 * wing_s, -.05))), 'wing2' + n)
        (st == 10 and M.E('b', tuple(S_ + V((sd * -.04, -.1, -.08))), (.1, .19, .22), 'wing1' + n, rot=(25, 0, sd * -12))) or M.T('b', [tuple(S_ - V((sd * .1, 0, 0))), tuple(E_)], [.09 * wing_s + .02, .06 * wing_s], 'wing1' + n); sh[sd] = (S_, E_, W_)
        hp = (sd * body_r[0] * .4, body_c[1] - body_r[1] * .55, .05); an = (sd * body_r[0] * .42, .1, .1)
        b('leg1' + n, hp, (hp[0], leg_y * .55 + .05, .1), 'root'); b('leg2' + n, (hp[0], leg_y * .55 + .05, .1), an, 'leg1' + n)
        if st == 12: M.Mu('b', (hp[0], hp[1] + .1, hp[2]), (hp[0], leg_y + .02, .1), .16, .17, 'leg1' + n)  # cuisses emplumées
    M.chain('tail', [(0, body_c[1] - body_r[1] * .2, -body_r[2] * .8), (0, body_c[1] - body_r[1] * .5, -body_r[2] * 1.6)], 'root')
    hcol = WH if st == 12 else BR
    def pc(x, y, z, v):
        c = mix(BR, BR2, sstep(.0, -.4, z) * .6)
        if z > .05 and y < body_c[1] + body_r[1] * .6: c = mix(c, CRE, sstep(.05, .25, z) * .9)
        if y > HC[1] - HR[1] * (1.4 if st == 12 else .6): c = mix(c, hcol, sstep(HC[1] - HR[1] * (1.4 if st == 12 else .6), HC[1] - HR[1] * (1.2 if st == 12 else .4), y))
        if st == 10 and y > HC[1] - .1 and z > HC[2] + .15: c = mix(c, CRE, .6)
        if st == 11 and y > HC[1] - .15 and z > HC[2] + .18 and abs(x) < .2: c = mix(c, CRE, .7)
        c = mix(c, [q * .94 for q in c], nz(x, y, z, 3) * .5 + .5)
        return c
    M.body('b', pc, voxel=.012, smooth=8, target=8000)
    # manteau de plumes : poitrail crème (écailles), dos brun, tête
    coat(body_c, (body_r[0] * 1.0, body_r[1] * 1.0, body_r[2] * 1.0), math.radians(-12 if st > 10 else 0), .7, 2.2, -1.0, 1.0, 6, 8, .13 * (1 if st < 12 else 1.2), .055, CRE2, CRE, seed=1)
    coat(body_c, (body_r[0] * 1.01, body_r[1] * 1.01, body_r[2] * 1.01), math.radians(-12 if st > 10 else 0), .3, 2.0, 2.2, 4.1, 6, 8, .15, .06, BR, BR2, back=True, seed=2)
    bf = feather_mesh('bodyF', .006); XW(M, bf, 'feaB', None, ['root', 'chest'])
    # ailes
    for sd, n in ((-1, 'L'), (1, 'R')):
        S_, E_, W_ = sh[sd]
        if st == 10: folded_wing(sd, S_, E_, W_, .3, (BR2, lin('#4a2c18')), (BR2, BR), (BR, BR2), (BR, CRE2), nprim=6, nsec=5)
        else: bird_wing(sd, S_, E_, W_, wing_s * .9, (BR2, lin('#3a2414')), (BR2, BR), (BR, BR2), (CRE2, BR), nprim=9 if st == 11 else 10, nsec=9, rows=3)
    wf = feather_mesh('wingF', .007)
    def wcol(x, y, z, v): return (1, 1, 1)
    XW(M, wf, 'feaW', None, ['wing1L', 'wing2L', 'wing3L', 'wing1R', 'wing2R', 'wing3R', 'chest'], sig=.08)
    # queue en éventail
    nt = 5 if st == 10 else (7 if st == 11 else 11)
    for q in range(nt):
        a = (q - (nt - 1) / 2) * .16; feather((0, body_c[1] - body_r[1] * .3, -body_r[2] * .75), (math.sin(a), -.35, -1), (0, 1, -.3), (.2 if st == 10 else (.5 if st == 11 else .75)) - abs(q - (nt - 1) / 2) * .02, .08, BR2, lin('#3a2414') if st < 12 else WH, None, bend=.05)
    tf = feather_mesh('tailF', .007); XW(M, tf, 'feaW', None, ['tail1'])
    # houppette / crête
    if st < 12:
        for q in range(5 if st == 10 else 7):
            a = (q - 2) * .3; feather(tuple(onE(HC, HR, a * 20, 70, -.02)[0]), (math.sin(a) * .3, 1, .2 - q * .05), (0, 0, 1), .2 if st == 10 else .26, .05, BR, lin('#d04020') if st == 11 else BR2, None, bend=-.12)
        cf = feather_mesh('crestF', .006); XW(M, cf, 'feaC', None, ['head'])
    else:  # collerette de plumes blanches + plumes de cuisses
        coat((0, HC[1] - HR[1] * .7, HC[2] - .1), (.26, .2, .26), 0, 1.4, 2.6, -3.1, 3.1, 3, 12, .14, .05, WH, lin('#e8e4dc'), seed=7)
        for sd in (-1, 1): coat((sd * .17, leg_y + .12, .08), (.15, .17, .16), 0, .9, 2.6, -3.1, 3.1, 3, 9, .12, .05, BR, BR2, seed=8 + sd)
        hf = feather_mesh('headF', .006); XW(M, hf, 'feaB', None, ['neck', 'head', 'root', 'leg1L', 'leg1R'], sig=.05)
    # visage
    ey = 14 if st == 10 else (12 if st == 11 else 14); ew = 34 if st == 10 else (38 if st == 11 else 46)
    esz = (.11, .12, .06) if st == 10 else ((.08, .085, .05) if st == 11 else (.06, .05, .04))
    M.eye(HC, HR, ew, ey, esz, sink=.3, lid=(0 if st < 12 else .25), lidcol=lin('#f4f0e8'), tilt=(0 if st < 12 else 18))
    bp, bn = onE(HC, HR, 0, -10 if st < 12 else -5, -.02)
    if st < 12:
        M.X(cone('beak', tuple(bp), tuple(bp + V((0, -.03, .16 if st == 10 else .2))), .07, bend=(0, -.01, 0)), 'beak', OR, 'head')
        M.X(cone('beakl', tuple(bp + V((0, -.05, -.02))), tuple(bp + V((0, -.07, .1))), .045), 'beak', lin('#e07a10'), 'head')
    else:
        M.X(cone('beak', tuple(bp + V((0, .02, 0))), tuple(bp + V((0, -.16, .3))), .1, bend=(0, .02, .1)), 'beak', lin('#ffc030'), 'head')
        M.X(cone('beakl', tuple(bp + V((0, -.06, -.02))), tuple(bp + V((0, -.09, .14))), .05), 'beak', lin('#e8a020'), 'head')
    if st == 10:
        for sd in (-1, 1):
            p_, nn_ = onE(HC, HR, sd * 50, -22, 0); M.X(ellN('chk%d' % sd, p_, (.07, .05, .015), nn_), 'cheek', lin('#ff9aa8'), 'head')
    if st == 11:  # écharpe rouge
        M.X(tor('scarf', (0, body_c[1] + body_r[1] * .62, .05), body_r[0] * .62, .055, (0, 1, .25)), 'cloth', lin('#e02a3a'), 'chest')
        sc = skin('scarf2', [(.08, body_c[1] + body_r[1] * .55, -body_r[2] * .55), (.2, body_c[1] + body_r[1] * .4, -body_r[2] * 1.0), (.32, body_c[1] + body_r[1] * .5, -body_r[2] * 1.4)], [(.06, .015), (.06, .015), (.04, .01)], sub=1)
        XW(M, sc, 'cloth', lin('#e02a3a'), ['chest', 'tail1'])
    # pattes : tarse écailleux + 3 doigts devant + 1 derrière
    LG = []
    for sd in (-1, 1):
        x0 = sd * body_r[0] * .42; LG.append(skin('tars%d' % sd, [(x0, leg_y + .05, .1), (x0, .06, .12)], [.045 if st < 12 else .06, .04 if st < 12 else .05], sub=1))
        for q, a in enumerate((-.5, 0, .5, 3.14)):
            Lq = (.13 if st < 12 else .22) * (1 if q < 3 else .6); tip = (x0 + math.sin(a) * Lq, .03, .12 + math.cos(a) * Lq)
            LG.append(skin('toe%d%d' % (sd, q), [(x0, .06, .12), tip], [.03 if st < 12 else .045, .025], sub=1))
            if st == 12: M.X(cone('tal%d%d' % (sd, q), tip, (tip[0] + math.sin(a) * .07, -.01, tip[2] + math.cos(a) * .07), .028, bend=(0, -.03, 0)), 'talon', lin('#1c1824'), 'leg2' + ('L' if sd < 0 else 'R'))
        XW(M, join(LG, 'legs%d' % sd), 'scale', OR if st < 12 else lin('#f0b020'), ['leg2' + ('L' if sd < 0 else 'R')]); LG = []
    M.finish(idle_gen(dict(head=7, tail=6, wing=6 if st < 12 else 8, bob=.03 if st == 10 else 0)), attack_gen('flap'))

def folded_wing(sd, S_, E_, W_, sc, prim, sec, cov, cov2, nprim=9, nsec=8):
    # aile REPLIÉE le long du flanc : rémiges qui filent vers l'arrière et croisent au-dessus de la queue
    S_ = V(S_); E_ = V(E_); W_ = V(W_)
    for k in range(nprim):
        t = k / max(1, nprim - 1); base = W_ + V((sd * .012 * k, .012 * k, .02 * k)); d = V((sd * (.05 - t * .05), -.32 - t * .05, -1))
        feather(base, d, (sd, .15, 0), (.62 + t * .1 - (t ** 3) * .2) * sc, .085 * sc, prim[0], prim[1], None, bend=.04)
    for k in range(nsec):
        t = k / max(1, nsec - 1); base = E_.lerp(W_, t) + V((sd * .01, .02, 0)); d = V((sd * .04, -.55, -1))
        feather(base, d, (sd, .1, 0), (.42 + t * .06) * sc, .08 * sc, sec[0], sec[1], None, bend=.05)
    for row in range(4):
        nn = 9 - row
        for k in range(nn):
            t = k / (nn - 1); P = S_.lerp(E_, t * 2) if t < .5 else E_.lerp(W_, (t - .5) * 2)
            base = P + V((sd * (.03 + row * .008), .06 * sc - row * .06 * sc, .05 * sc - row * .02 * sc)); d = V((sd * .05, -.7, -.7))
            cc = cov if row < 2 else cov2
            feather(base, d, (sd, .2, .1), (.13 + row * .06) * sc, .06 * sc, cc[0], cc[1], None, bend=.1)

def snapS(M, p, n, lift=.012, far=.4, maxd=.16):  # projette un point sur la surface du corps LA PLUS PROCHE (le long de la normale, dans les deux sens)
    p = V(p); n = V(n).normalized(); best = None
    for o in getattr(M, 'done_objs', []):
        for sgn in (1, -1):
            org = p + n * far * sgn; dd = -n * sgn; ok, loc, nor, idx = o.ray_cast(G(*org), G(*dd) - G(0, 0, 0))
            if ok:
                q = V(J(loc)); nq = V(J(nor)).normalized()
                if nq.dot(n) < .2: continue
                if (q - p).length < maxd and (best is None or (q - p).length < (best[0] - p).length): best = (q, nq)
    if not best: return p, n
    return best[0] + best[1] * lift, best[1]
def coatS(M, c, r, rx, th0, th1, ph0, ph1, rows, cols, L, w, c0, c1, c2=None, back=False, seed=1, maxd=.16):  # comme coat, mais chaque plume part de la VRAIE peau
    rnd = random.Random(seed)
    for i in range(rows):
        th = th0 + (th1 - th0) * i / max(1, rows - 1); nc = max(2, round(cols * math.sin(th)))
        for j in range(nc):
            ph = ph0 + (ph1 - ph0) * (j + (i % 2) * .5) / nc
            if ph > ph1: continue
            p, n = ell_pt(c, r, rx, th, ph); p2, _ = ell_pt(c, r, rx, th + .05, ph); d = (p2 - p)
            if back: d = V((0, -.35, -1))
            q, nn = snapS(M, p, n, maxd=maxd)
            d = (V(d) - nn * V(d).dot(nn)).normalized()   # la plume reste couchée sur la peau
            k = 1 + (rnd.random() - .5) * .2
            feather(q, d, nn, L * k, w * k, c0, c1, c2, bend=.12)
def build2(st):
    M = Mon(st, seed=st); b = M.bone
    BR = lin('#9a6a3a'); BR2 = lin('#6a4224'); CRE = lin('#fff0d0'); CRE2 = lin('#f0d8a8'); OR = lin('#ffa020'); WH = lin('#fbfaf6'); DK = lin('#3a2414')
    A = st == 12; k = 1.35 if A else 1.0
    if A: BR = lin('#7a4a22'); BR2 = lin('#4a2a12')
    dy = .14 if A else .05
    def P(x, y, z): return (x * k, (y - dy) * k, z * k)
    CH = P(0, .95, .12); CHR = (.3 * k, .36 * k, .3 * k); BE = P(0, .72, .04); BK = P(0, .94, -.12); RU = P(0, .68, -.3)
    HC = P(0, 1.38, .22) if not A else P(0, 1.42, .27); HR = (.22 * k, .2 * k, .25 * k) if not A else (.17 * k, .15 * k, .24 * k)
    leg_y = .27 * k if not A else .26 * k
    b('root', P(0, .6, -.05), P(0, .85, 0)); b('chest', P(0, .85, 0), P(0, 1.12, .12), 'root')
    nk0 = P(0, 1.08, .13); b('neck', nk0, (0, HC[1] - HR[1] * .5, HC[2] - .03), 'chest'); b('head', (0, HC[1] - HR[1] * .5, HC[2] - .03), (0, HC[1] + HR[1], HC[2]), 'neck')
    M.E('b', CH, CHR, 'chest', rot=(-30, 0, 0)); M.E('b', BE, (.27 * k, .27 * k, .28 * k), 'root'); M.E('b', BK, (.28 * k, .25 * k, .3 * k), 'chest', rot=(-20, 0, 0)); M.E('b', RU, (.18 * k, .16 * k, .26 * k), 'root', rot=(-32, 0, 0))
    for sd in (-1, 1): M.E('b', P(sd * .24, 1.02, -.04), (.13 * k, .12 * k, .15 * k), 'chest')
    M.T('b', [nk0, (0, HC[1] - HR[1] * .3, HC[2] - .02)], [.2 * k, (.17 if not A else .13) * k], 'neck')
    M.E('b', HC, HR, 'head')
    if A:
        M.E('b', (0, HC[1] + .05 * k, HC[2] - .06 * k), (.14 * k, .08 * k, .19 * k), 'head')
        M.E('b', (0, HC[1] - .05 * k, HC[2] + .05 * k), (.15 * k, .1 * k, .15 * k), 'head')
        for sd in (-1, 1): M.Mu('b', (sd * .025 * k, HC[1] + .085 * k, HC[2] + .2 * k), (sd * .15 * k, HC[1] + .08 * k, HC[2] + .03 * k), .045 * k, .04 * k, 'head')
    else:
        M.E('b', (0, HC[1] - .06, HC[2] + .05), (.2, .14, .2), 'head')
        for sd in (-1, 1): M.Mu('b', (sd * .04, HC[1] + .14, HC[2] + .2), (sd * .17, HC[1] + .15, HC[2] + .05), .035, .03, 'head')
    sh = {}
    for sd, n in ((-1, 'L'), (1, 'R')):
        S_ = V(P(sd * .28, 1.04, -.02)); E_ = S_ + V((sd * .05 * k, -.2 * k, -.15 * k)); W_ = E_ + V((sd * .02 * k, .05 * k, -.32 * k))
        b('wing1' + n, tuple(S_), tuple(E_), 'chest'); b('wing2' + n, tuple(E_), tuple(W_), 'wing1' + n); b('wing3' + n, tuple(W_), tuple(W_ + V((sd * .02, -.15 * k, -.45 * k))), 'wing2' + n)
        M.T('b', [tuple(S_ - V((sd * .06 * k, 0, 0))), tuple(E_)], [.11 * k, .07 * k], 'wing1' + n); sh[sd] = (S_, E_, W_)
        hp = P(sd * .13, .6, .03); an = (sd * .14 * k, .1 * k, .08 * k)
        b('leg1' + n, hp, (hp[0], leg_y + .05, .06 * k), 'root'); b('leg2' + n, (hp[0], leg_y + .05, .06 * k), an, 'leg1' + n)
        M.Mu('b', (hp[0], hp[1] + .05 * k, hp[2]), (hp[0], leg_y + .02, .07 * k), (.14 if A else .09) * k, (.15 if A else .1) * k, 'leg1' + n)
    M.chain('tail', [P(0, .66, -.42), P(0, .58, -.7)], 'root')
    hcol = WH if A else BR
    hy0 = HC[1] - HR[1] * (1.7 if A else .5)
    def pc(x, y, z, v):
        c = mix(BR, BR2, sstep(.0, -.35 * k, z) * .6)
        if z > .02 * k and y < HC[1] - HR[1]: c = mix(c, CRE, sstep(.02 * k, .2 * k, z) * .9)
        if y > hy0: c = mix(c, hcol, sstep(hy0, hy0 + .1 * k, y))
        if not A and y > HC[1] - .15 and z > HC[2] + .16 and abs(x) < .2: c = mix(c, CRE, .7)
        c = mix(c, [q * .93 for q in c], nz(x, y, z, 3) * .5 + .5)
        return c
    M.body('b', pc, voxel=.012, smooth=8, target=9000)
    rx = math.radians(-30)
    coatS(M, CH, (CHR[0] * 1.0, CHR[1] * 1.0, CHR[2] * 1.0), rx, .55, 2.3, -1.05, 1.05, 8, 9, .12 * k, .048 * k, CRE2, CRE, seed=1)
    coatS(M, BK, (.29 * k, .26 * k, .31 * k), math.radians(-20), .25, 2.2, 2.2, 4.1, 6, 8, .14 * k, .055 * k, BR, BR2, back=True, seed=2)
    coatS(M, (0, HC[1] - HR[1] * .9, HC[2] - .06 * k), (.2 * k, .17 * k, .2 * k), 0, 1.3, 2.6, -3.1, 3.1, 3, 12, .12 * k, .045 * k, hcol, WH if A else BR2, seed=7, maxd=.04)
    for sd in (-1, 1): coatS(M, (sd * .13 * k, leg_y + (.14 if A else .1) * k, .06 * k), ((.15 if A else .12) * k, (.18 if A else .14) * k, (.15 if A else .13) * k), 0, .9, 2.7, -3.1, 3.1, 3, 9, .1 * k, .04 * k, BR, BR2 if A else CRE2, seed=8 + sd, maxd=.05)
    bf = feather_mesh('bodyF', .006); XW(M, bf, 'feaB', None, ['root', 'chest', 'neck', 'leg1L', 'leg1R'], sig=.05)
    for sd, n in ((-1, 'L'), (1, 'R')):
        S_, E_, W_ = sh[sd]
        folded_wing(sd, S_, E_, W_, k, (BR2, DK), (BR2, BR), (BR, BR2), (CRE2 if not A else BR, BR), nprim=10 if A else 8, nsec=8)
    wf = feather_mesh('wingF', .007)
    XW(M, wf, 'feaW', None, ['wing1L', 'wing2L', 'wing3L', 'wing1R', 'wing2R', 'wing3R', 'chest'], sig=.08)
    nt = 9 if A else 7
    for q in range(nt):
        a = (q - (nt - 1) / 2) * .11; feather(P(0, .66, -.4), (math.sin(a), -.42, -1), (0, 1, -.35), (.62 if A else .55) * k - abs(q - (nt - 1) / 2) * .02, .085 * k, WH if A else BR2, WH if A else DK, None, bend=.05)
    tf = feather_mesh('tailF', .007); XW(M, tf, 'feaW', None, ['tail1'])
    if not A:
        for q in range(7):
            a = (q - 3) * .28; feather(tuple(onE(HC, HR, a * 18, 72, -.02)[0]), (math.sin(a) * .3, 1, .1 - q * .06), (0, 0, 1), .3 - abs(q - 3) * .02, .055, BR, lin('#e03a20'), None, bend=-.14)
        cf = feather_mesh('crestF', .006); XW(M, cf, 'feaC', None, ['head'])
    else:
        for q in range(9):
            a = (q - 4) * .3; feather(tuple(onE(HC, HR, 180 + a * 22, 10, -.01)[0]), (math.sin(a) * .5, -.3, -1), (0, 1, 0), .2 * k, .05 * k, WH, lin('#e8e4dc'), None, bend=.1)
        hf = feather_mesh('headF', .006); XW(M, hf, 'feaB', None, ['head', 'neck'], sig=.05)
    if A: M.eye(HC, HR, 44, 14, (.05 * k, .04 * k, .035 * k), sink=.3, lid=.3, lidcol=lin('#f4f0e8'), tilt=16)
    else: M.eye(HC, HR, 36, 12, (.08, .085, .05), sink=.3, lid=.34, lidcol=BR, tilt=8)
    bp, bn = onE(HC, HR, 0, -6 if A else -10, -.02)
    if A:
        M.X(cone('beak', tuple(bp + V((0, .03, -.02))), tuple(bp + V((0, -.14 * k, .15 * k))), .11 * k, bend=(0, .04, .12)), 'beak', lin('#ffc030'), 'head')
        M.X(cone('beakl', tuple(bp + V((0, -.06 * k, -.02))), tuple(bp + V((0, -.09 * k, .13 * k))), .05 * k), 'beak', lin('#e8a020'), 'head')
        M.X(ellN('cere', tuple(bp + V((0, .02, .0))), (.07 * k, .045 * k, .05 * k), (0, .3, 1)), 'beak', lin('#ffd860'), 'head')
    else:
        M.X(cone('beak', tuple(bp), tuple(bp + V((0, -.04, .2))), .07, bend=(0, -.01, 0)), 'beak', OR, 'head')
        M.X(cone('beakl', tuple(bp + V((0, -.05, -.02))), tuple(bp + V((0, -.07, .1))), .045), 'beak', lin('#e07a10'), 'head')
        nkc = (0, HC[1] - HR[1] * .95, HC[2] - .03)
        M.X(tor('scarf', nkc, .19, .06, (0, 1, .3)), 'cloth', lin('#e02a3a'), 'neck')
        RB = []
        for sdr, off in ((1, .03),):
            vs = []; fs = []; NR = 7
            for i in range(NR + 1):
                t = i / NR; y = nkc[1] - .02 - t * .42; x = off + sdr * .05 * t
                q, nn = snapS(M, (x, y, -.3), (x * .3, .15, -1), lift=.02, far=.6, maxd=.5); side = V((1, 0, 0)) * (.055 - .015 * t)
                vs += [G(*(q - side)), G(*(q + side))]
                if i: a0 = (i - 1) * 2; fs.append((a0, a0 + 1, a0 + 3, a0 + 2))
            o = mesh_obj('rib%d' % sdr, vs, fs); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .012; apply_all(o); RB.append(o)
        XW(M, join(RB, 'scarf2'), 'cloth', lin('#e02a3a'), ['neck', 'chest'])
    LG = []
    for sd in (-1, 1):
        x0 = sd * .14 * k; tw_ = (.05 if not A else .045) * k
        LG.append(skin('tars%d' % sd, [(x0, leg_y + .03, .07 * k), (x0, .06 * k, .1 * k)], [tw_, tw_ * .85], sub=1))
        for q, a in enumerate((-.5, 0, .5, 3.14)):
            Lq = (.13 * k if not A else .17 * k) * (1 if q < 3 else .6); tip = (x0 + math.sin(a) * Lq, .03, .1 * k + math.cos(a) * Lq)
            LG.append(skin('toe%d%d' % (sd, q), [(x0, .06 * k, .1 * k), tip], [.028 * k, .022 * k], sub=1))
            if A: M.X(cone('tal%d%d' % (sd, q), tip, (tip[0] + math.sin(a) * .07, -.01, tip[2] + math.cos(a) * .07), .026, bend=(0, -.03, 0)), 'talon', lin('#1c1824'), 'leg2' + ('L' if sd < 0 else 'R'))
        XW(M, join(LG, 'legs%d' % sd), 'scale', OR if not A else lin('#f0b020'), ['leg2' + ('L' if sd < 0 else 'R')]); LG = []
    M.finish(idle_gen(dict(head=8, tail=6, wing=4)), attack_gen('flap'))

import sys as _s
for st in [int(a) for a in _s.argv[1:]] or (10, 11, 12): build(st) if st == 10 else build2(st)
