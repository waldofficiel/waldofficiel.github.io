# 51 ÉVOLIX (renard-écureuil), 52 FLAMÉVO (lion à crinière de flammes), 53 AQUÉVO (long et bas, nageoires), 54 FEUÉVO (cerf fin, bois feuillus), 55 VOLTÉVO (lévrier épineux, queue-brosse)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def evo(st):
    M = Mon(st, seed=st)
    if st == 51: P = dict(L=.45, H=.62, W=.22, leg=.075, head=.36, hy=.5, hz=.25, snout=.35, snoutTip=.38, neckR=.17, tail=[(0, .7, -.42), (0, 1.0, -.62), (0, 1.3, -.58), (0, 1.45, -.38), (0, 1.4, -.2)], tailR=[.12, .2, .22, .18, .08]); col = (lin('#c8844a'), lin('#8a5428'), lin('#fff0d8'))
    elif st == 52: P = dict(L=.6, H=.88, W=.3, leg=.095, head=.32, hy=.42, hz=.3, snout=.35, snoutTip=.4, neckR=.26, chestR=.42, tail=[(0, .95, -.6), (0, 1.1, -.95), (0, 1.15, -1.25)], tailR=[.07, .05, .04]); col = (lin('#ff8a30'), lin('#d05a10'), lin('#ffe0a0'))
    elif st == 53: P = dict(L=.85, H=.62, W=.24, leg=.07, head=.3, hy=.35, hz=.3, snout=.35, snoutTip=.38, neckR=.18, tail=[(0, .65, -.8), (0, .55, -1.2), (0, .45, -1.6), (0, .4, -1.95)], tailR=[.16, .12, .08, .04]); col = (lin('#5ab8f0'), lin('#2a78c0'), lin('#e0f4ff'))
    elif st == 54: P = dict(L=.55, H=1.05, W=.2, leg=.06, head=.27, hy=.55, hz=.25, snout=.45, snoutTip=.32, neckR=.14, tail=[(0, 1.1, -.5), (0, 1.05, -.65)], tailR=[.08, .05]); col = (lin('#c8b070'), lin('#8a7440'), lin('#f4ecd0'))
    else: P = dict(L=.65, H=.95, W=.2, leg=.065, head=.27, hy=.42, hz=.3, snout=.55, snoutTip=.3, neckR=.14, tail=[(0, 1.0, -.6), (0, 1.05, -.95), (0, 1.15, -1.25)], tailR=[.06, .05, .04]); col = (lin('#ffd030'), lin('#d09a10'), lin('#fff4c0'))
    HC, HR = quad(M, P)
    ea = ears(M, HC, HR, 34, 44, .42 if st in (51, 55) else .26, .14 if st == 51 else .11, tip=(.08, 0, -.04))
    if st == 52:  # crinière (touffes en couronne)
        for q in range(22):
            a = q / 22 * 6.283; base = V(HC) + V((math.cos(a) * HR[0] * .95, math.sin(a) * HR[1] * .95, -HR[2] * .45))
            tuftC(M, 'b', tuple(base), (math.cos(a) * .7, math.sin(a) * .7, -.5), .3, .1, 'neck')
    if st == 55:
        for q in range(14):
            a = q / 14 * 6.283; base = V(HC) + V((math.cos(a) * HR[0] * .8, math.sin(a) * HR[1] * .8 - .1, -HR[2] * .5)); tuftC(M, 'b', tuple(base), (math.cos(a), math.sin(a) * .8, -.4), .22, .06, 'neck')
        for q in range(6): tuftC(M, 'b', (0, P['H'] + .2, .3 - q * .18), (0, 1, -.3), .18, .05, 'spine')
    if st == 51:
        for q in range(6): tuftC(M, 'b', (0, P['H'] + .1, P['L'] * .75 + .15), (math.cos(q) * .3, -.4, 1), .14, .06, 'chest')
    c1, c2, c3 = col
    def pc(x, y, z, v):
        c = mix(c1, c2, sstep(0, -.4, z) * .5 + sstep(.8, 1.4, y) * .1)
        if z > .25 and y < P['H'] + .15 and abs(x) < .2: c = mix(c, c3, .8)
        if st == 51 and z < -.4 and y > .9: c = mix(c, c3, sstep(1.3, 1.45, y) * .8)
        if st == 53 and abs(math.sin(z * 12)) < .1 and y > .7: c = mix(c, c2, .5)
        return c
    M.body('b', pc, voxel=.012, smooth=10, target=12000)
    for sd, (p, t) in zip((-1, 1), ea):
        o = ellN('ein%d' % sd, p.lerp(t, .38) + V((0, 0, .04)), (.05, (t - p).length * .28, .02), V((sd * .25, .1, 1)), up=tuple((t - p).normalized())); M.X(o, 'ein', c3, 'ear1' + ('L' if sd < 0 else 'R'))
    eyeS(M, HC, 32, 14, (.1, .11, .055) if st == 51 else (.075, .08, .045), sink=.3, tilt=(0 if st == 51 else 10))
    S1 = P['_snout']; M.X(ellN('nose', (0, S1[1] + .02, S1[2] + .06), (.045, .033, .033), V((0, .3, 1))), 'nose', lin('#1a1014'), 'head')
    arcS(M, 'mouth', (0, S1[1] - .04, S1[2] - .1), -24, 24, -20, -20, .01, 'mouth', (.15, .03, .05))
    if st == 52:
        FL = [flame('mf%d' % q, tuple(V(HC) + V((math.cos(q * .75) * .35, math.sin(q * .75) * .33 + .02, -.15))), .3, .1, lean=(math.cos(q * .75) * .25, math.sin(q * .75) * .1, -.15)) for q in range(9)]
        tl = M.B['tail2'][1]; FL.append(flame('tf', tuple(tl), .4, .12, lean=(0, 0, -.1)))
        XW(M, join(FL, 'mane'), 'flame', fire_col(HC[1] - .3, HC[1] + .5), ['head', 'neck', 'tail2'], .2)
    if st == 53:
        for sd in (-1, 1):
            a, t = M.B['ear1' + ('L' if sd < 0 else 'R')]; M.X(ellN('earf%d' % sd, (a + t) / 2 + V((sd * .05, 0, 0)), (.03, .16, .1), V((sd, 0, 0)), up=tuple((t - a).normalized())), 'fin', lin('#a8e0ff'), 'ear1' + ('L' if sd < 0 else 'R'))
        M.X(ellN('dorsal', (0, P['H'] + .3, 0), (.025, .22, .2), V((1, 0, 0)), up=(0, 1, -.4)), 'fin', lin('#a8e0ff'), 'spine')
        M.X(ellN('tfin', (0, .4, -2.05), (.3, .03, .16), V((0, 1, 0))), 'fin', lin('#a8e0ff'), 'tail3')
        M.X(tor('collar', (0, P['H'] + .2, P['L'] * .75 + .1), .2, .04, (0, .4, 1)), 'fin', lin('#e0f4ff'), 'chest')
    if st == 54:
        AN = []
        for sd in (-1, 1):
            b0 = V(onE(HC, HR, sd * 28, 55, -.02)[0]); AN.append(skin('an%d' % sd, [tuple(b0), tuple(b0 + V((sd * .12, .3, -.05))), tuple(b0 + V((sd * .28, .5, -.1)))], [.03, .025, .015], sub=1))
            AN.append(skin('anb%d' % sd, [tuple(b0 + V((sd * .12, .3, -.05))), tuple(b0 + V((sd * .02, .5, -.12)))], [.02, .01], sub=1))
            for q in range(3): AN.append(leaf('al%d%d' % (sd, q), tuple(b0 + V((sd * (.1 + q * .08), .3 + q * .08, -.08))), (sd * .5, 1, -.2), (0, 0, 1), .16, .07))
        M.X(join(AN, 'antlers'), 'antler', lambda x, y, z, v: leaf_col()(x, y, z, v) if False else mix(lin('#8a6a40'), lin('#5aa040'), sstep(.3, .6, abs(x))), 'head')
        LV = [leaf('bl%d' % q, (0, P['H'] + .22, .3 - q * .22), (math.cos(q * 2) * .5, 1, -.3), (0, 0, 1), .2, .08) for q in range(5)]
        M.X(join(LV, 'back'), 'leaf', leaf_col(), 'spine')
        for sd in (-1, 1):
            for fn in ('f', 'h'):
                bn = fn + 'paw' + ('L' if sd < 0 else 'R'); a, t = M.B[bn]; M.X(ellN('hoof' + fn + str(sd), (a.x, .04, a.z + .05), (.07, .045, .08), V((0, 1, 0))), 'hoof', lin('#3a2a20'), bn)
    if st == 55:
        tl = M.B['tail2'][1]; SP = [cone('ts%d' % q, tuple(tl), tuple(tl + V((math.cos(q * 1.26) * .15, .25 + math.sin(q * 1.26) * .1, -.15))), .05) for q in range(5)]
        M.X(join(SP, 'brush'), 'spark', lin('#fff070'), 'tail2', smooth=False)
    M.finish(idle_gen(dict(head=6, tail=16, ear=10)), attack_gen('lunge'))
for st in (51, 52, 53, 54, 55): evo(st)
