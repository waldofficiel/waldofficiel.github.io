# 10 PIOUPIOU (boule de plumes à houppette), 11 PIAFOU (crête, écharpe rouge), 12 AIGLATOR (aigle à tête blanche, bec crochu doré, grandes ailes, serres)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def build(st):
    M = Mon(st, seed=st); b = M.bone
    BR = lin('#9a6a3a'); BR2 = lin('#6a4224'); CRE = lin('#fff0d0'); CRE2 = lin('#f0d8a8'); OR = lin('#ffa020'); WH = lin('#fbfaf6')
    if st == 10: body_c = (0, .62, 0); body_r = (.5, .52, .5); HC = (0, .78, .22); HR = (.4, .38, .38); wing_s = .55; leg_y = .2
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
        if st == 10: E_ = S_ + V((sd * .18, -.05, -.02)); W_ = E_ + V((sd * .16, -.1, 0))
        b('wing1' + n, tuple(S_), tuple(E_), 'chest'); b('wing2' + n, tuple(E_), tuple(W_), 'wing1' + n); b('wing3' + n, tuple(W_), tuple(W_ + V((sd * .5 * wing_s, .2 * wing_s, -.05))), 'wing2' + n)
        M.T('b', [tuple(S_ - V((sd * .1, 0, 0))), tuple(E_)], [.09 * wing_s + .02, .06 * wing_s], 'wing1' + n); sh[sd] = (S_, E_, W_)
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
        if st == 10: bird_wing(sd, S_, E_, W_, .32, (BR2, BR), (BR, BR2), (BR, CRE2), nprim=6, nsec=5, rows=2)
        else: bird_wing(sd, S_, E_, W_, wing_s * .9, (BR2, lin('#3a2414')), (BR2, BR), (BR, BR2), (CRE2, BR), nprim=9 if st == 11 else 10, nsec=9, rows=3)
    wf = feather_mesh('wingF', .007)
    def wcol(x, y, z, v): return (1, 1, 1)
    XW(M, wf, 'feaW', None, ['wing1L', 'wing2L', 'wing3L', 'wing1R', 'wing2R', 'wing3R', 'chest'], sig=.08)
    # queue en éventail
    nt = 5 if st == 10 else (7 if st == 11 else 11)
    for q in range(nt):
        a = (q - (nt - 1) / 2) * .16; feather((0, body_c[1] - body_r[1] * .3, -body_r[2] * .75), (math.sin(a), -.35, -1), (0, 1, -.3), (.3 if st == 10 else (.5 if st == 11 else .75)) - abs(q - (nt - 1) / 2) * .02, .08, BR2, lin('#3a2414') if st < 12 else WH, None, bend=.05)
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
for st in (10, 11, 12): build(st)
