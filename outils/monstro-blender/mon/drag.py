# 37 DRAGOUILLE (bébé dans sa coquille), 38 DRAGONNET (quadrupède, crête, petites ailes), 39 DRACOMISTRO (debout, grandes ailes, flamme au bout de la queue), 72 FUMARÉON (dragon toxique à cheminées qui fument)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def head_dragon(M, HC, HR, snoutL, bone='head', g='b'):
    M.E(g, HC, HR, bone); s0 = (0, HC[1] - HR[1] * .25, HC[2] + HR[2] * .6); s1 = (0, HC[1] - HR[1] * .35, HC[2] + HR[2] * (.6 + snoutL))
    M.T(g, [s0, s1], [HR[0] * .62, HR[0] * .42], bone); M.E(g, (0, s1[1] - HR[1] * .15, s1[2] - .02), (HR[0] * .42, HR[1] * .3, HR[0] * .4), bone)
    for sd in (-1, 1): M.Mu(g, (sd * HR[0] * .3, HC[1] + HR[1] * .55, HC[2] + HR[2] * .35), (sd * HR[0] * .75, HC[1] + HR[1] * .45, HC[2] - HR[2] * .1), HR[0] * .18, HR[0] * .15, bone)
    return s1
def belly(M, c, sc, bone, n=6, col=None):
    for q in range(n):
        y = c[1] - q * .13 * sc; M.X(ellN('bp%d' % q, (c[0], y, c[2] + .02 * math.sin(q)), (.16 * sc * (1 - q * .05), .05 * sc, .04 * sc), V((0, .15, 1))), 'plate', col or lin('#ffe0a0'), bone)
def drag(st):
    M = Mon(st, seed=st); b = M.bone
    GN = lin('#6ac85a'); GN2 = lin('#3a8a3a'); CR = lin('#ffe8b0'); OR = lin('#ff8a20')
    if st == 72: GN = lin('#8a6ab8'); GN2 = lin('#4a3a78'); CR = lin('#c8e890')
    if st == 39: GN = lin('#5a8ae0'); GN2 = lin('#2a4aa0'); CR = lin('#ffe0a0')
    if st == 37:
        b('root', (0, .45, 0), (0, .7, 0)); b('chest', (0, .7, 0), (0, .85, .05), 'root'); b('neck', (0, .85, .05), (0, .92, .1), 'chest'); HC = (0, 1.1, .15); HR = (.36, .33, .33); b('head', (0, .92, .1), (0, 1.4, .2), 'neck')
        M.E('b', (0, .62, 0), (.33, .3, .3), 'chest'); head_dragon(M, HC, HR, .25)
        for sd, n in ((-1, 'L'), (1, 'R')):
            sh = (sd * .25, .72, .08); ha = (sd * .4, .6, .25); b('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.08, .06], 'arm1' + n)
        tp = [(0, .5, -.25), (.15, .4, -.45), (.35, .4, -.5)]; M.chain('tail', tp, 'root'); M.T('b', tp, [.1, .07, .03], ['tail1', 'tail2'])
    elif st == 38:
        P = dict(L=.6, H=.55, W=.32, leg=.105, head=.33, HR=(.3, .28, .34), hy=.5, hz=.32, snout=0, neckR=.2, chestR=.34, belly=1, torsoT=1, tail=[(0, .6, -.6), (0, .52, -1.0), (0, .4, -1.35), (0, .3, -1.65)], tailR=[.17, .12, .08, .035])
        HC, HR = quad(M, P); head_dragon(M, HC, HR, .55)
    else:
        b('root', (0, .9, -.05), (0, 1.3, 0)); b('spine', (0, 1.3, 0), (0, 1.7, .12), 'root'); b('chest', (0, 1.7, .12), (0, 1.95, .2), 'spine')
        b('neck', (0, 1.95, .2), (0, 2.25, .35), 'chest'); HC = (0, 2.45, .45); HR = (.32, .29, .33); b('head', (0, 2.25, .35), (0, 2.75, .5), 'neck')
        M.T('b', [(0, .72, -.1), (0, .95, -.06), (0, 1.3, .02), (0, 1.65, .1), (0, 1.9, .16)], [(.36, .32), (.43, .38), (.41, .37), (.37, .31), (.3, .25)], ['root', 'root', 'spine', 'chest'])
        M.E('b', (0, 1.22, .14), (.33, .38, .26), 'spine')
        M.T('b', [(0, 1.85, .16), (0, 2.1, .27), (0, 2.32, .38)], [.3, .26, .23], 'neck'); head_dragon(M, HC, HR, 1.0)
        for sd, n in ((-1, 'L'), (1, 'R')):
            sh = (sd * .35, 1.85, .15); el = (sd * .55, 1.5, .3); ha = (sd * .5, 1.25, .45)
            b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n); M.Mu('b', sh, el, .17, .18, 'arm1' + n); M.T('b', [el, ha], [.15, .12], 'arm2' + n); M.E('b', ha, (.13, .11, .14), 'arm2' + n)
            hp = (sd * .28, .9, -.05); kn = (sd * .38, .55, .25); an = (sd * .34, .15, -.05)
            b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n); M.Mu('b', hp, kn, .26, .28, 'leg1' + n); M.T('b', [kn, an], [.14, .1], 'leg2' + n); M.E('b', (sd * .35, .08, .15), (.15, .08, .26), 'leg2' + n)
        tp = [(0, .9, -.4), (0, .7, -.85), (.15, .45, -1.25), (.35, .3, -1.55), (.6, .3, -1.7)]; M.chain('tail', tp, 'root'); M.T('b', tp, [.22, .16, .11, .07, .04], ['tail1', 'tail2', 'tail3', 'tail4'])
    def pc(x, y, z, v):
        c = mix(GN, GN2, sstep(.0, -.4, z) * .6 + sstep(.6, 2.0, y) * .2)
        if z > .05 and y > .4 and y < (1.95 if st > 38 else 1.0):
            k_ = sstep(.27, .12, abs(x)) * sstep(.05, .22, z) * sstep(.4, .6, y)
            c = mix(c, CR, k_ * .95)
            if st > 38 and abs(math.sin(y * 24)) < .12: c = mix(c, GN2, .45)
        c = mix(c, [q * .9 for q in c], sstep(.6, .9, nz(x, y, z, 14)) * .4)  # écailles
        return c
    M.body('b', pc, voxel=.012, smooth=10, target=12000)
    ys = [2.0 - q * .17 for q in range(7)] if st > 38 else ([1.05 - q * .05 for q in range(6)] if st == 38 else [1.3, 1.22])
    for q, y in enumerate(ys):  # épines dorsales posées sur le dos
        c0 = (0, y, .1 - (q * .18 if st == 38 else 0)) ; p, nn = surf(M, c0, 180, 25 if st == 38 else 0)
        M.X(cone('sp%d' % q, tuple(p - nn * .02), tuple(p + nn * .16 + V((0, .05, -.04))), .06), 'horn', lin('#f4e8c8') if st != 72 else lin('#a0ff60'), 'spine' if 'spine' in M.B else 'chest')
    eyeS(M, HC, 34 if st < 39 else 40, 14 if st < 39 else 22, (.1, .11, .055) if st < 39 else (.07, .07, .045), sink=.3, tilt=(0 if st < 39 else 14), lid=(0 if st < 39 else .15), lidcol=GN2)
    arcS(M, 'mouth', (0, HC[1] - .05, HC[2] + .2), -30, 30, -18 if st < 39 else -12, -18 if st < 39 else -12, .012, 'mouth', (.15, .03, .05))
    for sd in (-1, 1):  # cornes
        p, nn = surf(M, HC, sd * 34, 50); M.X(cone('horn%d' % sd, tuple(p), tuple(p + V((sd * .08, .22 if st > 37 else .1, -.16))), .06 if st > 37 else .04, bend=(0, .03, -.03)), 'horn', lin('#f4e8c8'), 'head')
        if st > 37: p, nn = surf(M, (0, HC[1] - .05, HC[2] + .4), sd * 30, -30); M.X(cone('fang%d' % sd, tuple(p), tuple(p + V((0, -.06, .01))), .018), 'tooth', lin('#ffffff'), 'head')
    if st == 37:  # coquille d'œuf
        sh = lathe('egg', [(.42, 0), (.5, .15), (.5, .35), (.45, .42), (.001, .42)], c=(0, 0, 0)); bm = bmesh.new(); bm.from_mesh(sh.data)
        for v in bm.verts:
            if J(v.co)[1] > .3: v.co.z += .06 * math.sin(math.atan2(v.co.x, v.co.y) * 9)
        bm.to_mesh(sh.data); bm.free(); M.X(sh, 'shell', lambda x, y, z, v: lin('#8ad070') if nz(x, y, z, 9) > .62 else mix(lin('#fff8ec'), lin('#e8d8c0'), sstep(.0, .4, y)), 'root')
        cap = lathe('cap', [(.001, .16), (.18, .12), (.24, 0)], c=(0, 1.34, .12)); M.X(cap, 'shell', lin('#fff8ec'), 'head')
    else:
        for sd, n in ((-1, 'L'), (1, 'R')):
            if st == 38: bat_wing(M, sd, n, (sd * .18, 1.0, .25), (sd * .4, 1.2, .15), (sd * .55, 1.15, .05), .4, GN2, GN2, par='chest', fingers=3)
            else: bat_wing(M, sd, n, (sd * .3, 1.85, -.05), (sd * .75, 2.25, -.15), (sd * 1.15, 2.2, -.2), 1.0, mix(GN2, CR, .2) if st == 39 else GN2, GN2, par='chest')
    if st == 39:
        tl = M.B['tail4'][1]; M.X(join([flame('tf%d' % q, (tl.x + .05, tl.y, tl.z), .45 - q * .1, .14 - q * .03, lean=(.1 * q, 0, -.1)) for q in range(3)], 'tflame'), 'flame', fire_col(tl.y, tl.y + .45), 'tail4')
    if st == 72:
        for sd in (-1, 1):
            base = V((sd * .22, 1.9, -.15)); M.X(lathe('chim%d' % sd, [(.07, 0), (.07, .3), (.1, .32), (.1, .38), (.06, .38)], c=tuple(base)), 'steel', lin('#4a4a52'), 'chest')
            M.X(join([ellN('sm%d%d' % (sd, q), base + V((sd * q * .05, .5 + q * .16, -q * .04)), (.08 + q * .03,) * 3, V((0, 1, 0))) for q in range(4)], 'smoke%d' % sd), 'smoke', lin('#a8e070'), 'chest')
    M.finish(idle_gen(dict(head=6, tail=12, arm=5, wing=8 if st > 37 else 0, bob=.02)), attack_gen('roar'))
for st in (38,): drag(st)
