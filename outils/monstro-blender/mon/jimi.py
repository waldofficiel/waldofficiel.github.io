# 1 PIXOU, 2 PIXFLAM, 3 JIMIPIX : lignée suricate de feu (masque « lunettes », flammes, pull orange, vraies lunettes + barbe au stade final)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def build(st):
    k = (st - 1) / 2.0  # 0 bébé -> 1 adulte
    M = Mon(st, seed=st)
    L = lambda a, b: a + (b - a) * k
    hy = L(1.56, 2.22); hr = (L(.37, .3), L(.34, .3), L(.33, .3)); HC = (0, hy, L(.1, .14))
    tor0 = L(.52, .78); tor1 = L(.82, 1.25); ch = L(1.08, 1.62); nk = L(1.32, 1.95)
    b = M.bone; b('root', (0, tor0, 0), (0, tor1, 0)); b('spine', (0, tor1, 0), (0, ch, .03), 'root'); b('chest', (0, ch, .03), (0, ch + .17, .05), 'spine')
    b('neck', (0, ch + .17, .05), (0, nk, .08), 'chest'); b('head', (0, nk, .08), (0, hy + hr[1], HC[2]), 'neck')
    M.E('b', (0, tor0, -.02), (L(.33, .3), L(.31, .36), L(.3, .28)), 'root'); M.E('b', (0, tor1, .02), (L(.29, .26), L(.33, .42), L(.26, .24)), 'spine'); M.E('b', (0, ch, .04), (L(.23, .24), L(.2, .26), L(.21, .2)), 'chest')
    M.T('b', [(0, ch + .07, .04), (0, nk, .08)], [L(.17, .14), L(.19, .15)], 'neck')
    M.E('b', HC, hr, 'head'); sn = (0, hy - L(.09, .08), HC[2] + hr[2] * L(.82, 1.0)); M.E('b', sn, (L(.15, .13), L(.12, .1), L(.14, .17)), 'head')
    M.E('b', (0, hy + .04, HC[2] + hr[2] * .7), (L(.2, .17), .14, .14), 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        M.E('b', (sd * L(.17, .14), hy - .1, HC[2] + hr[2] * .65), (L(.13, .11), .11, .11), 'head')
        ex_ = sd * (hr[0] * .88); b('ear1' + n, (ex_, hy + .06, HC[2] - .08), (ex_ * 1.25, hy + .12, HC[2] - .1), 'head'); M.E('b', (ex_ * 1.05, hy + .08, HC[2] - .08), (.09, .1, .055), 'ear1' + n, rot=(0, 0, sd * 20))
        tuftC(M, 'b', (sd * hr[0] * .8, hy - .1, HC[2] + .1), (sd * .8, -.2, .3), L(.14, .12), .05, 'head')
        tuftC(M, 'b', (sd * hr[0] * .7, hy - .16, HC[2] + .04), (sd * .9, -.4, .1), .12, .045, 'head')
        sh = (sd * L(.2, .2), ch + .04, .08); el = (sd * L(.29, .3), ch - L(.17, .28), L(.24, .2)); ha = (sd * L(.15, .14), ch - L(.22, .38), L(.36, .38))
        b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
        M.T('b', [sh, el], [L(.095, .085), L(.072, .062)], 'arm1' + n); M.T('b', [el, ha], [L(.072, .062), L(.06, .05)], 'arm2' + n); M.E('b', ha, (L(.07, .06), L(.06, .06), L(.065, .06)), 'arm2' + n)
        for q in range(3): M.E('b', (ha[0] + sd * (q - 1) * .033, ha[1] - .045, ha[2] + .04), (.024, L(.03, .04), .024), 'arm2' + n)
        hp = (sd * .17, tor0, 0); kn = (sd * .22, L(.38, .5), .22); an = (sd * .2, .09, L(.15, .1)); to = (sd * .2, .04, .42)
        b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n); b('foot' + n, an, to, 'leg2' + n)
        M.E('b', (sd * .2, L(.4, .5), .08), (L(.17, .16), L(.2, .27), .24), 'leg1' + n); M.T('b', [kn, an], [L(.09, .08), .065], 'leg2' + n); M.E('b', (sd * .2, .05, .26), (.1, .055, .17), 'foot' + n)
        for q in range(3): M.E('b', (sd * .2 + (q - 1) * .045, .035, .42), (.03, .03, .035), 'foot' + n)
    for q in range(4): tuftC(M, 'b', ((q - 1.5) * .05, ch + .05, .2), (0, -.6, .8), .1, .04, 'chest')
    tp = [(0, tor0 - .08, -.22), (0, .22, -.5), (0, .09, -.8), (0, .06, -1.1 - .25 * k)]
    M.chain('tail', tp, 'root'); M.T('b', tp, [.08, .06, .045, .03], ['tail1', 'tail2', 'tail3'])
    if st == 3:  # barbe
        for q in range(11):
            a = (q - 5) * 14; p, nn = onE(sn, (.13, .1, .17), a, -50, -.015); M.C('b', tuple(p), tuple(p + V((nn.x * .06, -.17 - (5 - abs(q - 5)) * .022, nn.z * .05))), .05, 'head')
        for sd in (-1, 1):
            for q in range(3): p, nn = onE(HC, hr, sd * (50 + q * 12), -30 - q * 6, -.01); M.C('b', tuple(p), tuple(p + V((nn.x * .05, -.12, nn.z * .03))), .045, 'head')
    EYE = {sd: onE(HC, hr, sd * L(27, 25), L(8, 8))[0] for sd in (-1, 1)}
    SAND = lin('#e8bd7c'); CRE = lin('#fbe7c0'); DK = lin('#4a2a18'); BR = lin('#a8703c'); PINK = lin('#ff9aa0'); OR = lin('#ff8a1c'); OR2 = lin('#d0560e')
    def pc(x, y, z, v):
        c = mix(SAND, BR, sstep(.1, -.3, z) * sstep(.6, 1.3 + k * .6, y) * .5)
        c = mix(c, CRE, sstep(-.05, .22, z) * sstep(ch + .2, .4, y) * sstep(.26, .02, abs(x)) * .9)
        for sd in (-1, 1):
            d = (V((x, y, z)) - EYE[sd]).length; c = mix(c, DK if st < 3 else BR, sstep(.17 - .02 * k, .11 - .02 * k, d) * (1 if st < 3 else .7))
            if st > 1 and abs(y - EYE[sd].y) < .03 and abs(x) < .1 and z > HC[2] + .2: c = mix(c, DK, .9)  # pont des « lunettes »
            if abs(x - sd * .2) < .1 and abs(y - (hy - .14)) < .05 and z > HC[2] + .2: c = mix(c, PINK, .35 * sstep(.1, .02, abs(x - sd * .2)))
        if abs(x) > hr[0] * .8 and y > hy: c = mix(c, DK, .8)
        if z < -.9: c = mix(c, DK, sstep(-.9, -1.1, z))
        if st == 3 and y < hy - .08 and y > hy - .6 and z > HC[2] - .1 and abs(x) < .3: c = mix(c, lin('#5a3418'), sstep(hy - .1, hy - .2, y) * .9)  # barbe
        if st > 1 and y > tor1 - .1 - .1 * k and y < ch + .24 and abs(x) < .4:  # pull orange
            cc = mix(OR, OR2, sstep(.55, .95, math.sin(x * 40) * .5 + .5) * .35)
            if y > ch + .16: cc = mix(cc, OR2, .5)
            c = mix(c, cc, sstep(tor1 - .14 - .1 * k, tor1 - .06 - .1 * k, y))
        c = mix(c, [q * .94 for q in c], nz(x, y, z, 3) * .5 + .5)
        return c
    M.body('b', pc, voxel=.013, smooth=10, target=10000)
    M.eye(HC, hr, L(27, 26), 8, (L(.085, .075), L(.1, .088), .06), sink=.32, lid=(.0 if st < 3 else .08), lidcol=lin('#4a2a18'), tilt=0)
    M.X(ellN('nose', (0, sn[1] + .03, sn[2] + L(.15, .17) * .95), (.05, .035, .035), V((0, .2, 1))), 'nose', lin('#2a1810'), 'head')
    M.smile(sn, (L(.15, .13), L(.12, .1), L(.14, .17)), w=30, pitch=-35, curve=8, rad=.01)
    fy = hy + hr[1] - .06; fs = L(1, 1.6)
    FL = [flame('f0', (0, fy, HC[2] - .02), .42 * fs, .12 * fs, lean=(0, 0, -.14 * fs)), flame('f1', (-.09, fy, HC[2] - .04), .26 * fs, .08 * fs, lean=(-.08, 0, -.06)), flame('f2', (.09, fy, HC[2] - .04), .28 * fs, .08 * fs, lean=(.09, 0, -.06))]
    if st > 1: FL += [flame('f3', (-.15, fy - .05, HC[2] - .1), .2 * fs, .06 * fs, lean=(-.12, 0, -.1)), flame('f4', (.15, fy - .05, HC[2] - .1), .2 * fs, .06 * fs, lean=(.12, 0, -.1))]
    if st > 1:  # col roulé du pull
        M.X(tor('col', (0, ch + .17, .05), L(.17, .16), .04, (0, 1, .15)), 'cloth', lin('#d0560e'), 'chest')
    if st == 3:  # vraies lunettes rectangulaires
        G_ = []
        for sd in (-1, 1):
            p = EYE[sd] + V((0, 0, .06))
            bpy.ops.mesh.primitive_cube_add(size=1); fr = bpy.context.active_object; fr.scale = (.17, .02, .13); fr.location = G(*p); apply_tr(fr)
            m_ = fr.modifiers.new('w', 'WIREFRAME'); m_.thickness = .022; apply_all(fr); G_.append(fr)
            G_.append(skin('arm%d' % sd, [(p.x + sd * .085, p.y, p.z - .02), (sd * hr[0] * .95, p.y, HC[2] - .02)], [.01, .01], sub=1))
        G_.append(skin('bridge', [(EYE[-1].x + .08, EYE[-1].y, EYE[-1].z + .07), (EYE[1].x - .08, EYE[1].y, EYE[1].z + .07)], [.012, .012], sub=1))
        M.X(join(G_, 'glasses'), 'glasses', lin('#1a1014'), 'head', smooth=False)
    M.X(join(FL, 'flame'), 'flame', fire_col(fy, fy + .45 * fs), 'head')
    idle = idle_gen(dict(head=6, tail=14, arm=5, ear=10))
    if st == 3:
        base = idle
        def idle(t, pb): base(t, pb); rot(pb, 'head', x=-9); rot(pb, 'neck', x=-3)  # regarde le ciel
    M.finish(idle, attack_gen('lunge'))
for st in (1, 2, 3): build(st)
