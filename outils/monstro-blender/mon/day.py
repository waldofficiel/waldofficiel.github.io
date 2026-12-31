# 4 GOUTTIFRISE, 5 FRISOULOT, 6 DAYMONDES : loutres-singes d'eau au visage presque humain, nageoires bleues, queue de loutre à nageoire
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def build(st):
    k = (st - 4) / 2.0; L = lambda a, b: a + (b - a) * k
    M = Mon(st, seed=st); b = M.bone
    hy = L(1.5, 2.55); hr = (L(.42, .27), L(.4, .3), L(.38, .28)); HC = (0, hy, L(.08, .32))
    p0 = L(.55, 1.0); p1 = L(.85, 1.5); ch = L(1.05, 1.92); nk = hy - hr[1] * .7
    hunch = L(0, .22)
    b('root', (0, p0, 0), (0, p1, .02)); b('spine', (0, p1, .02), (0, ch, .04 + hunch * .6), 'root'); b('chest', (0, ch, .04 + hunch * .6), (0, ch + .15, .08 + hunch), 'spine')
    b('neck', (0, ch + .15, .08 + hunch), (0, nk, HC[2] - .05), 'chest'); b('head', (0, nk, HC[2] - .05), (0, hy + hr[1], HC[2]), 'neck')
    M.E('b', (0, p0, -.02), (L(.36, .24), L(.34, .22), L(.32, .21)), 'root'); M.E('b', (0, p1, .03), (L(.3, .22), L(.3, .38), L(.27, .2)), 'spine'); M.E('b', (0, ch, .06 + hunch * .7), (L(.24, .25), L(.2, .22), L(.21, .19)), 'chest')
    M.T('b', [(0, ch + .06, .06 + hunch * .8), (0, nk, HC[2] - .05)], [L(.16, .1), L(.17, .1)], 'neck')
    M.E('b', HC, hr, 'head'); M.E('b', (0, hy - hr[1] * .45, HC[2] + hr[2] * .55), (hr[0] * .62, hr[1] * .45, hr[2] * .55), 'head')  # mâchoire / bas du visage
    if st == 6:
        for sd in (-1, 1): M.E('b', (sd * .13, hy - .06, HC[2] + .12), (.09, .12, .1), 'head')  # pommettes, visage fin
    for sd, n in ((-1, 'L'), (1, 'R')):
        # bras : Gouttifrise salue, Frisoulot mains jointes, Daymondes : main droite qui gratte la tête, gauche qui tient le coude
        sh = (sd * L(.24, .24), ch + .05, .07 + hunch * .7)
        if st == 4: el = (sd * .4, ch + .12, .1); ha = (sd * .44, ch + .38, .12)
        elif st == 5: el = (sd * .3, ch - .28, .18); ha = (sd * .07, ch - .38, .34)
        else:
            if sd > 0: el = (sd * .52, ch + .3, .2 + hunch); ha = (sd * .26, hy + .22, HC[2] + .0)
            else: el = (sd * .3, ch - .42, .24 + hunch); ha = (sd * -.12, ch - .3, .4 + hunch)
        b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
        ar = L(.11, .085)
        M.T('b', [sh, el], [ar, ar * .8], 'arm1' + n); M.T('b', [el, ha], [ar * .8, ar * .62], 'arm2' + n); M.E('b', ha, (ar * .85, ar * .7, ar * .75), 'arm2' + n)
        for q in range(4): M.E('b', (ha[0] + sd * (q - 1.5) * .03, ha[1] + (.05 if st == 4 else -.045), ha[2] + .03), (.022, .035, .022), 'arm2' + n)
        hp = (sd * L(.17, .14), p0, 0); kn = (sd * L(.2, .16), L(.3, .5), L(.14, .14)); an = (sd * L(.2, .17), .1, .02); to = (sd * L(.22, .2), .03, .32)
        b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n); b('foot' + n, an, to, 'leg2' + n)
        M.T('b', [hp, kn], [L(.19, .15), L(.13, .1)], 'leg1' + n); M.T('b', [kn, an], [L(.12, .095), L(.085, .07)], 'leg2' + n)
        M.Mu('b', (hp[0] * 1.1, hp[1] - .05, hp[2] + .04), (kn[0], kn[1] + .06, kn[2] - .02), L(.17, .14), L(.18, .15), 'leg1' + n)
        M.Mu('b', (kn[0], kn[1] - .06, kn[2] - .06), (an[0], an[1] + L(.12, .25), an[2] - .04), L(.1, .09), L(.11, .1), 'leg2' + n)
        M.E('b', (sd * L(.22, .19), .05, .17), (L(.11, .1), .05, L(.17, .2)), 'foot' + n)
        # oreilles-nageoires
        b('ear1' + n, (sd * hr[0] * .9, hy + .02, HC[2] - .04), (sd * (hr[0] + .14), hy + .08, HC[2] - .1), 'head')
    tp = [(0, p0 - .05, -.2), (0, L(.28, .4), L(-.48, -.4)), (0, .16, L(-.74, -.75)), (0, .12, L(-.95, -1.1))]
    M.chain('tail', tp, 'root'); M.T('b', tp, [L(.13, .12), L(.11, .1), L(.08, .07), .04], ['tail1', 'tail2', 'tail3'])
    BRN = lin('#8a5a34'); CRE = lin('#f0d6a8'); FACE = lin('#f2c8a0'); BL = lin('#3aa0e8'); BL2 = lin('#1d64b8')
    fc = (0, hy - .04, HC[2] + hr[2] * .55)
    def pc(x, y, z, v):
        c = mix(BRN, lin('#6a4224'), sstep(.0, -.3, z) * .5)
        c = mix(c, CRE, sstep(-.02, .18, z - (.0 if y < ch else hunch)) * sstep(ch + .15, p0 - .2, y) * sstep(.28, .05, abs(x)) * .9)
        # visage presque humain (ovale clair)
        dx = x / (hr[0] * .82); dy = (y - fc[1]) / (hr[1] * .78)
        if z > HC[2] + hr[2] * .25 and dx * dx + dy * dy < 1: c = mix(c, FACE, sstep(1, .8, dx * dx + dy * dy))
        if st == 6 and z > HC[2] + .1 and y < hy - .1 and y > hy - .32 and abs(x) < .18: c = mix(c, lin('#a07a5a'), .35)  # barbe de 3 jours
        if y < .1: c = mix(c, BL, .85)  # pieds palmés
        if z < -.85: c = mix(c, BL, sstep(-.85, -1.0, z))
        c = mix(c, [q * .93 for q in c], nz(x, y, z, 3) * .5 + .5)
        return c
    M.body('b', pc, voxel=.013, smooth=10, target=11000)
    ey = L(5, 6); ew = L(28, 30)
    M.eye(HC, hr, ew, ey, (L(.1, .07), L(.115, .08), .06), sink=.3, lid=(0 if st == 4 else L(.05, .16)), lidcol=lin('#7a4a2a'))
    M.X(ellN('nose', onE(HC, hr, 0, L(-10, -14), 0)[0], (L(.04, .035), L(.03, .03), .03), onE(HC, hr, 0, -10)[1]), 'nose', lin('#c8907a') if st == 6 else lin('#3a2018'), 'head')
    # sourire posé sur la VRAIE peau du visage (avant : sur une sphère théorique, la bouche restait enfouie dans la figure)
    _w, _p, _c = L(18, 14), L(-28, -30), L(8, 5); _pts = []
    for _i in range(11):
        _t = _i / 10; _q, _n = surf(M, HC, -_w + 2 * _w * _t, _p - _c * math.sin(math.pi * _t)); _pts.append(tuple(_q + _n * .006))
    M.X(skin('mouth', _pts, [.009 * (.6 + .4 * math.sin(math.pi * _i / 10)) for _i in range(11)], sub=1), 'mouth', (.12, .03, .05), 'head')
    if st == 6:  # sourire en coin + sourcils inquiets
        arcS(M, 'dimple', HC, 14, 19, -30, -24, .007, 'mouth', (.12, .03, .05))
    for sd in (-1, 1):
        M.arc('brow%d' % sd, HC, (hr[0] * 1.02, hr[1] * 1.02, hr[2] * 1.02), sd * (ew - 14), sd * (ew + 14), ey + 22 - (6 if st == 6 else 0), ey + 19 + (4 if st == 6 else 0), L(.012, .01), 'brow', lin('#4a2a18'))
    # nageoires bleues : oreilles, avant-bras, dos, bout de queue
    FN = []
    def fin(name, base, d, up, L_, w_, bone):
        o = flame(name, base, L_, w_, lean=(d[0] * L_ * .6, 0, d[2] * L_ * .6), twist=0, seg=14)
        bm = bmesh.new(); bm.from_mesh(o.data)
        for vv in bm.verts:
            p = V(J(vv.co)); rel = p - V(base); s_ = V(up).normalized(); comp = rel.dot(s_); rel = rel - s_ * comp * .7; vv.co = G(*(V(base) + rel))
        bm.to_mesh(o.data); bm.free(); M.X(o, 'fin', lambda x, y, z, v: mix(BL, BL2, .5 + .5 * math.sin(y * 30)), bone)
    for sd, n in ((-1, 'L'), (1, 'R')):
        e0 = (sd * hr[0] * .92, hy + .02, HC[2] - .04); o = ellN('earf%d' % sd, (sd * (hr[0] + .06), hy + .05, HC[2] - .06), (.06, .1, .025), V((sd * .2, 0, 1)), up=(sd * .7, .7, 0)); M.X(o, 'fin', BL, 'ear1' + n)
        if st > 4:
            el = M.B['arm1' + n][1]; ha = M.B['arm2' + n][1]; mid = (el + ha) / 2
            o = ellN('armf%d' % sd, mid + V((sd * .06, 0, -.03)), (.025, (el - ha).length * .45, .08), V((sd, 0, 0)), up=tuple((el - ha).normalized())); M.X(o, 'fin', BL, 'arm2' + n)
    dor = ellN('dorsal', (0, L(1.0, 1.75), L(-.25, -.12)), (.025, L(.12, .2), L(.08, .12)), V((1, 0, 0)), up=(0, 1, -.35)); M.X(dor, 'fin', BL, 'spine')
    tf = ellN('tailfin', (0, .12, L(-1.0, -1.18)), (L(.16, .22), .02, L(.1, .14)), V((0, 1, 0)), up=(0, 0, 1)); M.X(tf, 'fin', BL, 'tail3')
    if st == 4:  # capuche-goutte d'eau
        hood = lathe('hood', [(.001, hr[1] + .5), (.08, hr[1] + .32), (.24, hr[1] + .12), (hr[0] * 1.05, hr[1] * .55), (hr[0] * 1.1, 0), (hr[0] * 1.05, -hr[1] * .5)], c=(0, hy, HC[2] - .05), sz=1.0)
        bm = bmesh.new(); bm.from_mesh(hood.data); cz = G(0, hy, HC[2] + hr[2] * .2)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < cz.y - .0 and v.co.z < hy + hr[1] * .3 and v.co.z > hy - hr[1] * .6 and abs(v.co.x) < hr[0] * .9], context='VERTS'); bm.to_mesh(hood.data); bm.free()
        M.X(hood, 'hood', lambda x, y, z, v: mix(lin('#7ad0ff'), lin('#2a8ae0'), sstep(hy + .5, hy - .3, y)), 'head')
    if st == 6:  # bandana bleu
        # bandeau COLLÉ au crâne : chaque point est pris sur la vraie surface de la tête (plus d'anneau qui flotte), nœud et deux pans derrière
        cB = (0, hy + .1, HC[2] - .02); NB = 56; vs = []; fs = []
        for j in range(NB):
            yw = j / NB * 360; tilt = 9 * math.cos(math.radians(yw))
            for pt in (tilt + 7, tilt - 3):
                p_, n_ = surf(M, cB, yw, pt); vs.append(G(*(p_ + n_ * .013)))
        for j in range(NB): a0 = j * 2; b0 = ((j + 1) % NB) * 2; fs.append((a0, b0, b0 + 1, a0 + 1))
        bd = mesh_obj('band', vs, fs); so = bd.modifiers.new('so', 'SOLIDIFY'); so.thickness = .018; so.offset = 1; apply_all(bd)
        for pg in bd.data.polygons: pg.use_smooth = True
        M.X(bd, 'cloth', lin('#2a6ad8'), 'head')
        pk, nk = surf(M, cB, 180, 2); kn = ellN('knot', tuple(pk + nk * .03), (.045, .035, .03), nk); M.X(kn, 'cloth', lin('#2258c0'), 'head')
        TL = []
        for sd in (-1, 1):
            vs2 = []; fs2 = []
            for i in range(7):
                t = i / 6; q_ = pk + nk * (.035 + .05 * t) + V((sd * (.02 + .07 * t), -.03 - .2 * t, 0)); w_ = .03 - .012 * t
                vs2 += [G(*(q_ - V((w_, 0, 0)))), G(*(q_ + V((w_, 0, 0))))]
                if i: a1 = (i - 1) * 2; fs2.append((a1, a1 + 1, a1 + 3, a1 + 2))
            o = mesh_obj('tail%d' % sd, vs2, fs2); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .012; apply_all(o); TL.append(o)
        M.X(join(TL, 'tails'), 'cloth', lin('#2a6ad8'), 'head')
    idle = idle_gen(dict(head=5, tail=12, arm=(10 if st == 4 else 4), ear=10))
    if st == 6:
        base = idle
        def idle(t, pb): base(t, pb); rot(pb, 'arm2R', x=12 * S(t * 3))  # se gratte la tête
    M.finish(idle, attack_gen('punch' if st == 6 else 'lunge'))
for st in (4, 5, 6): build(st)
