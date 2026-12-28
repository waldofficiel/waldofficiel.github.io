# 70 VASEGUEULE (vase de boue à gueule ouverte vers le ciel), 76 AJOLITO / 77 AJOLOTÓN (axolotls), 78 COLIBRILLO (colibri irisé), 80 NOPALOU / 81 NOPALAZO (raquettes de cactus, figues)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def vase():
    M = Mon(70, seed=70); b = M.bone; BR = lin('#6a5a3a'); BR2 = lin('#4a3a24'); PU = lin('#8a4ac0')
    b('root', (0, .1, 0), (0, .6, 0)); b('chest', (0, .6, 0), (0, 1.0, 0), 'root'); b('head', (0, .9, 0), (0, 1.4, .1), 'chest'); b('jaw', (0, .9, .2), (0, 1.3, .5), 'chest')
    va = lathe('vase', [(.001, 0), (.35, 0), (.55, .25), (.62, .55), (.55, .85), (.32, 1.05), (.26, 1.15), (.34, 1.25), (.3, 1.28), (.001, 1.2)], c=(0, 0, 0), seg=40)
    def vc(x, y, z, v):
        c = mix(lin('#c8703a'), lin('#9a4a24'), sstep(.2, .9, y) * .5)
        if abs(y - .55) < .05 or abs(y - .9) < .03: c = lin('#ffd060')
        if nz(x, y, z, 5) > .35 and y > .8: c = mix(c, BR, .9)  # boue qui coule
        if y > 1.0 and abs(math.sin(math.atan2(x, z) * 7)) < .5: c = mix(c, BR, .8)
        return c
    M.X(va, 'body', vc, 'chest'); M.done_objs = [va]
    for sd, n in ((-1, 'L'), (1, 'R')):
        M.bone('foot' + n, (sd * .3, .1, 0), (sd * .32, .0, .2), 'root'); M.X(ellN('ft%d' % sd, (sd * .3, .05, .12), (.14, .07, .16), V((0, 1, 0))), 'body', lin('#9a4a24'), 'foot' + n)
    mo = V((0, 1.27, .0)); M.X(ellN('mouth', mo, (.27, .27, .04), V((0, 1, .1))), 'mouth', lin('#2a0a1a'), 'head')
    M.X(ellN('tongue', mo + V((0, .02, .05)), (.15, .1, .05), V((0, 1, .4))), 'tongue', lin('#e85a7a'), 'head')
    for q in range(10):
        a = q / 10 * 6.283; p = V(mo) + V((math.cos(a) * .26, 0, math.sin(a) * .26))
        M.X(cone('t%d' % q, tuple(p), tuple(p + V((-math.cos(a) * .03, .12, -math.sin(a) * .03))), .03), 'tooth', lin('#f4ecd8'), 'head', smooth=False)
    eyeS(M, (0, .7, 0), 28, 5, (.11, .12, .06), sink=.3)
    arcS(M, 'smile', (0, .7, 0), -22, 22, -10, -10, .014, 'mouth', (.15, .03, .05))
    BU = [ellN('bu%d' % q, (math.cos(q * 2.2) * .5, .5 + q * .15, math.sin(q * 2.2) * .5), (.05,) * 3, V((0, 1, 0))) for q in range(5)]
    M.X(join(BU, 'bub'), 'toxic', lin('#c080ff'), 'root')
    def idle(t, pb): rot(pb, 'head', x=-6 * S(t)); pb['chest'].scale = (1 + .04 * S(t * 2), 1 - .03 * S(t * 2), 1 + .04 * S(t * 2))
    def att(t, pb): r = math.sin(t * math.pi); rot(pb, 'chest', x=-20 * r); rot(pb, 'head', x=-20 * r)
    M.finish(idle, att)
def ajolo(st):
    M = Mon(st, seed=st); b = M.bone; big = st == 77; PK = lin('#ffa8c8'); PK2 = lin('#ff7aa8'); GL = lin('#ff4a8a')
    if not big:
        P = dict(L=.42, H=.42, W=.24, leg=.06, head=.36, hy=.25, hz=.3, snout=.0, neckR=.2, tail=[(0, .45, -.4), (0, .45, -.75), (0, .42, -1.05)], tailR=[.18, .12, .05])
        HC, HR = quad(M, P)
    else:
        b('root', (0, .8, 0), (0, 1.2, .02)); b('chest', (0, 1.2, .02), (0, 1.5, .05), 'root'); HC = (0, 1.82, .1); HR = (.38, .3, .32); b('neck', (0, 1.5, .05), (0, 1.6, .08), 'chest'); b('head', (0, 1.6, .08), (0, 2.1, .1), 'neck')
        M.E('b', (0, .85, 0), (.36, .32, .3), 'root'); M.E('b', (0, 1.3, .03), (.32, .34, .26), 'chest'); M.T('b', [(0, 1.45, .05), (0, 1.65, .08)], [.18, .18], 'neck'); M.E('b', HC, HR, 'head')
        for sd, n in ((-1, 'L'), (1, 'R')):
            sh = (sd * .3, 1.45, .05); ha = (sd * .5, 1.35, .35); b('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.08, .06], 'arm1' + n)
            hp = (sd * .2, .8, 0); an = (sd * .22, .08, .05); b('leg1' + n, hp, an, 'root'); M.T('b', [hp, (sd * .24, .45, .1), an], [.13, .1, .08], 'leg1' + n); M.E('b', (sd * .22, .06, .15), (.11, .06, .16), 'leg1' + n)
        tp = [(0, .8, -.3), (0, .55, -.7), (0, .35, -1.05)]; M.chain('tail', tp, 'root'); M.T('b', tp, [.2, .13, .05], ['tail1', 'tail2'])
    M.body('b', lambda x, y, z, v: mix(PK, lin('#fff0f6'), sstep(0, .25, z) * sstep(1.4 if big else .5, .3, y) * .7), voxel=.012, smooth=10, target=9000)
    eyeS(M, HC, 46, 10, (.06, .065, .04), sink=.3)
    arcS(M, 'mouth', HC, -40, 40, -10, -10, .01, 'mouth', (.3, .05, .15))
    for sd in (-1, 1):  # branchies en plumes (3 de chaque côté)
        for q in range(3):
            base = V(HC) + V((sd * HR[0] * .85, HR[1] * (.2 - q * .3), -HR[2] * .25)); d = V((sd * 1, .6 - q * .5, -.4))
            for k in range(3): feather(tuple(base + d.normalized() * k * .06), tuple(d), (0, 0, 1), .26 if big else .2, .06, PK2, GL, None, bend=.05)
    gf = feather_mesh('gills', .01); M.X(gf, 'gill', None, 'head')
    tl = M.B['tail2' if big else 'tail2'][1]; M.X(ellN('tfin', V(M.B['tail1'][1]), (.025, .2, .4), V((1, 0, 0))), 'fin', lin('#ffd0e4'), 'tail1')
    if big: M.X(ellN('bubble', (.5, 1.6, .4), (.18, .18, .18), V((0, 1, 0))), 'water', lin('#a0e0ff'), 'arm1R')
    M.finish(idle_gen(dict(head=5, tail=14, arm=6)), attack_gen('lunge', .7))
def colib():
    M = Mon(78, seed=78); b = M.bone; GN = lin('#30d090'); GN2 = lin('#2a80c0'); PK = lin('#ff3a8a')
    b('root', (0, .9, -.2), (0, 1.0, 0)); b('chest', (0, 1.0, 0), (0, 1.2, .15), 'root'); b('neck', (0, 1.2, .15), (0, 1.3, .22), 'chest'); HC = (0, 1.42, .3); HR = (.22, .2, .21); b('head', (0, 1.3, .22), (0, 1.7, .32), 'neck')
    M.E('b', (0, 1.0, 0), (.24, .26, .34), 'chest', rot=(-25, 0, 0)); M.E('b', HC, HR, 'head')
    M.body('b', lambda x, y, z, v: mix(mix(GN, GN2, .5 + .5 * math.sin(x * 12 + z * 8)), PK, sstep(1.25, 1.15, y) * sstep(.2, .3, z)), voxel=.01, smooth=8, target=6000)
    eyeS(M, HC, 40, 10, (.07, .075, .045), sink=.3)
    p, nn = surf(M, HC, 0, -5); M.X(skin('beak', [tuple(p), tuple(p + V((0, -.05, .45)))], [.025, .006], sub=1), 'beak', lin('#2a2a30'), 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        S_ = V((sd * .2, 1.15, 0)); E_ = S_ + V((sd * .25, .15, -.05)); W_ = E_ + V((sd * .3, .05, -.05))
        M.bone('wing1' + n, tuple(S_), tuple(E_), 'chest'); M.bone('wing2' + n, tuple(E_), tuple(W_), 'wing1' + n)
        bird_wing(sd, S_, E_, W_, .65, (GN2, GN), (GN, GN2), (GN, GN2), nprim=7, nsec=5, rows=2)
    for q in range(5): feather((0, .9, -.3), (math.sin((q - 2) * .2), -.3, -1), (0, 1, 0), .35, .07, GN2, GN, None, bend=.05)
    wf = feather_mesh('wf', .006); XW(M, wf, 'feaW', None, ['wing1L', 'wing2L', 'wing1R', 'wing2R', 'root'], .08)
    def idle(t, pb):
        pb['root'].location = (0, .05 * S(t), 0); rot(pb, 'head', z=6 * S(t))
        for sd, sg in (('L', 1), ('R', -1)): rot(pb, 'wing1' + sd, y=sg * 40 * S(t * 6)); rot(pb, 'wing2' + sd, y=sg * 30 * S(t * 6 - .05))
    M.finish(idle, attack_gen('flap'))
def nopal(st):
    M = Mon(st, seed=st); b = M.bone; big = st == 81; GN = lin('#5ab048'); GN2 = lin('#3a8034')
    def pad(name, c, r, n, bone):  # raquette plate
        o = ellN(name, c, (r[0], r[1], r[2]), V(n), up=(0, 1, 0), seg=32); return o
    b('root', (0, .1, 0), (0, .6, 0)); b('chest', (0, .6, 0), (0, 1.2 if big else .9, 0), 'root'); b('head', (0, .9 if not big else 1.4, 0), (0, 1.5 if not big else 2.1, 0), 'chest')
    main = (0, .6 if not big else 1.0, 0); mr = (.45, .55, .14) if not big else (.55, .8, .16)
    M.E('b', main, mr, 'chest')
    M.E('b', (0, main[1] + mr[1] + (.25 if not big else .35), 0), (.3, .35, .11) if not big else (.4, .45, .13), 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        c = (sd * (.48 if not big else .62), main[1] + (.25 if not big else .45), 0); b('arm1' + n, (sd * .3, main[1], 0), c, 'chest'); M.E('b', c, (.22, .26, .09) if not big else (.3, .36, .11), 'arm1' + n, rot=(0, 0, sd * -35))
        b('foot' + n, (sd * .15, .15, 0), (sd * .18, .02, .15), 'root'); M.E('b', (sd * .17, .1, .05), (.13, .12, .12), 'foot' + n); M.T('b', [(sd * .15, main[1] - mr[1] * .8, 0), (sd * .17, .1, .03)], [.1, .1], 'foot' + n)
    def pc(x, y, z, v):
        c = mix(GN2, GN, .5 + .5 * nz(x, y, z, 5))
        if math.sin(x * 22) * math.sin(y * 22) > .85: c = mix(c, lin('#c8e8a0'), .8)  # aréoles
        return c
    M.body('b', pc, voxel=.011, smooth=8, target=9000)
    for sd in (-1, 1): eyeS(M, (sd * .17, main[1] + .12, 0), 0, 0, (.11, .13, .06) if not big else (.1, .11, .06), sink=.3, tilt=(0 if not big else 10), only=sd, bone='chest')
    pts = []
    for q in range(9):
        t = q / 8; p, nn = surf(M, ((t - .5) * .3, main[1] - .08 - .05 * math.sin(t * math.pi), 0), 0, 0); pts.append(tuple(p + nn * .005))
    M.X(skin('mouth', pts, [.012] * 9, sub=1), 'mouth', (.15, .03, .05), 'chest')
    SP = []; rnd = random.Random(st)
    for q in range(40):
        x = rnd.uniform(-1, 1) * (.6 if big else .5); y = rnd.uniform(.2, 2.0 if big else 1.4); z = (1 if q % 2 else -1)
        p, nn = surf(M, (x, y, 0), 0 if z > 0 else 180, 0)
        if abs(p.x - x) > .2 or abs(p.y - y) > .2 or abs(p.z) > .3: continue
        SP.append(cone('sp%d' % q, tuple(p), tuple(p + nn * .06), .007))
    M.X(join(SP, 'spines'), 'spine', lin('#fff8e0'), 'chest', smooth=False)
    FG = []
    top = main[1] + mr[1] + (.25 if not big else .35) + (.35 if not big else .45)
    for q in range(3 if not big else 5): FG.append(ellN('fig%d' % q, ((q - (1 if not big else 2)) * .15, top - abs(q - (1 if not big else 2)) * .05, 0), (.07, .09, .07), V((0, 1, 0))))
    M.X(join(FG, 'figs'), 'fig', lin('#e02a5a'), 'head')
    M.finish(idle_gen(dict(head=4, arm=8, breath=.02)), attack_gen('punch' if big else 'lunge'))
vase(); ajolo(76); ajolo(77); colib(); nopal(80); nopal(81)
