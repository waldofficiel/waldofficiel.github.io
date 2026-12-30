# 46 HIBOULUNE (hibou : aigrettes, croissant de lune), 47 MÉDUZZ (méduse : cloche, points lumineux, tentacules), 49 MIMIROCHE (rocher plat à gueule de pierre), 84 JAGUARU (guerrier jaguar debout : rosettes, coiffe de plumes, pagne)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def hibou():
    M = Mon(46, seed=46); b = M.bone; PU = lin('#5a4a9a'); PU2 = lin('#33285a'); CR = lin('#e8dcff'); GOLD = lin('#ffd040')
    b('root', (0, .4, 0), (0, .8, 0)); b('chest', (0, .8, 0), (0, 1.1, .03), 'root'); b('neck', (0, 1.1, .03), (0, 1.15, .05), 'chest'); HC = (0, 1.32, .06); HR = (.42, .36, .38); b('head', (0, 1.15, .05), (0, 1.7, .08), 'neck')
    M.E('b', (0, .62, 0), (.46, .55, .44), 'chest'); M.E('b', HC, HR, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        tuftC(M, 'b', tuple(onE(HC, HR, sd * 36, 55, -.04)[0]), (sd * .45, 1, -.1), .28, .09, 'head')
        b('leg1' + n, (sd * .18, .3, .05), (sd * .2, .05, .15), 'root')
        S_ = V((sd * .4, .98, -.02)); E_ = S_ + V((sd * .06, -.22, -.12)); W_ = E_ + V((sd * .03, -.22, -.1))
        M.bone('wing1' + n, tuple(S_), tuple(E_), 'chest'); M.bone('wing2' + n, tuple(E_), tuple(W_), 'wing1' + n)
        M.E('b', tuple(S_ + V((sd * .04, -.2, -.1))), (.1, .3, .22), 'wing1' + n, rot=(20, 0, sd * -8))
    def pc(x, y, z, v):
        c = mix(PU, PU2, sstep(0, -.4, z) * .6)
        if z > .15 and y < 1.05: c = mix(c, CR, sstep(.15, .3, z) * .9)
        if z > .15 and y < 1.0 and y > .35 and abs(math.sin(y * 22 + abs(x) * 6)) < .2: c = mix(c, PU, .5)
        return c
    M.body('b', pc, voxel=.012, smooth=8, target=8000)
    coat((0, .62, 0), (.46, .55, .44), 0, .75, 2.1, -.9, .9, 6, 8, .12, .05, CR, lin('#c8b8f0'), seed=3)
    for sd in (-1, 1): p, nn = surf(M, HC, sd * 30, 2); M.X(ellN('disc%d' % sd, p - nn * .01, (.2, .2, .03), nn), 'disc', CR, 'head')
    eyeS(M, HC, 30, 2, (.13, .14, .06), sink=-.4)
    p, nn = surf(M, HC, 0, -14); M.X(cone('beak', tuple(p), tuple(p + nn * .12 + V((0, -.06, 0))), .05), 'beak', GOLD, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        S_ = V((sd * .48, .98, -.02)); E_ = S_ + V((sd * .06, -.22, -.12)); W_ = E_ + V((sd * .03, -.22, -.1))
        folded_wing(sd, S_, E_, W_, .55, (PU2, lin('#221a40')), (PU2, PU), (PU, PU2), (PU, CR), nprim=7, nsec=6)
        x0 = sd * .2; LG = []
        for q, a in enumerate((-.4, 0, .4)): LG.append(skin('toe%d%d' % (sd, q), [(x0, .07, .12), (x0 + math.sin(a) * .12, .03, .12 + math.cos(a) * .12)], [.03, .022], sub=1))
        M.X(join(LG, 'feet%d' % sd), 'scale', GOLD, 'leg1' + n)
    wf = feather_mesh('wingF', .007); XW(M, wf, 'feaW', None, ['wing1L', 'wing2L', 'wing1R', 'wing2R', 'chest', 'root'], .08)
    p, nn = surf(M, HC, 0, 50); M.X(ellN('moon', p + nn * .012, (.1, .1, .014), nn), 'glow', GOLD, 'head')
    M.X(ellN('moonc', p + nn * .02 + V((.045, .035, 0)), (.085, .085, .014), nn), 'moonc', PU, 'head')
    M.finish(idle_gen(dict(head=10, wing=5, breath=.02)), attack_gen('flap'))
def medu():
    M = Mon(47, seed=47); b = M.bone; PK = lin('#c070ff'); PK2 = lin('#ff70c8'); GL = lin('#80ffe0')
    b('root', (0, .8, 0), (0, 1.2, 0)); b('chest', (0, 1.2, 0), (0, 1.5, 0), 'root'); b('head', (0, 1.4, 0), (0, 1.9, 0), 'chest')
    bell = lathe('bell', [(.001, .55), (.25, .52), (.45, .38), (.55, .15), (.58, 0), (.5, -.04), (.4, .02), (.001, .05)], c=(0, 1.0, 0), seg=40)
    bm = bmesh.new(); bm.from_mesh(bell.data)
    for v in bm.verts:
        p = J(v.co)
        if p[1] < 1.08: a = math.atan2(p[2], p[0]); v.co.z += .05 * math.sin(a * 8)
    bm.to_mesh(bell.data); bm.free()
    M.X(bell, 'body', lambda x, y, z, v: mix(PK2, PK, sstep(1.0, 1.5, y)), 'chest'); M.done_objs = [bell]
    eyeS(M, (0, 1.25, 0), 28, 8, (.1, .11, .05), sink=.3, bone='head')
    arcS(M, 'm1', (0, 1.25, 0), -12, 0, -9, -12, .011, 'mouth', (.2, .05, .12), bone='head'); arcS(M, 'm2', (0, 1.25, 0), 0, 12, -12, -9, .011, 'mouth', (.2, .05, .12), bone='head')
    for q in range(16):  # couronne de points lumineux sur le bord + taches sur le dessus
        yy = q * 22.5 + 11
        if yy < 60 or yy > 300: continue
        p, nn = surf(M, (0, 1.1, 0), yy, -14 if q % 2 else -4); M.X(ellN('rim%d' % q, p + nn * .004, (.028, .028, .01), nn), 'glow', GL, 'chest')
    for q in range(9): p, nn = surf(M, (0, 1.25, 0), q * 40 + 20, 60 + (q % 3) * 8); M.X(ellN('dot%d' % q, p + nn * .004, (.03, .03, .01), nn), 'glow', lin('#ffe0ff'), 'chest')
    TB = []
    for k in range(10):
        a = k / 10 * 6.283; pts = [(math.cos(a) * .44, 1.0, math.sin(a) * .44)]
        for q in range(1, 6): pts.append((math.cos(a) * (.44 + q * .02) + math.sin(q * 1.3 + k) * .04, 1.0 - q * .18, math.sin(a) * (.44 + q * .02)))
        names = M.chain('tn%d_' % k, pts, 'root'); TB.append(names)
        XW(M, skin('tn%d' % k, pts, [.045, .04, .032, .024, .016, .006], sub=1), 'body', lambda x, y, z, v: mix(PK, PK2, sstep(1.0, .2, y)), names, .1)
    for k in range(4):  # bras buccaux à volants
        a = k / 4 * 6.283 + .4; pts = [(math.cos(a) * .1, .98, math.sin(a) * .1), (math.cos(a) * .18, .72, math.sin(a) * .18), (math.cos(a) * .14, .48, math.sin(a) * .14), (math.cos(a) * .2, .3, math.sin(a) * .2)]
        names = M.chain('oa%d_' % k, pts, 'root'); TB.append(names)
        o = skin('oa%d' % k, pts, [(.1, .02), (.1, .02), (.08, .02), (.03, .01)], sub=2); bm = bmesh.new(); bm.from_mesh(o.data)
        for v in bm.verts: p = J(v.co); v.co.x += .025 * math.sin(p[1] * 40); v.co.y += .025 * math.cos(p[1] * 40)
        bm.to_mesh(o.data); bm.free(); XW(M, o, 'frill', lambda x, y, z, v: mix(PK2, lin('#ffd0f0'), .5 + .5 * math.sin(y * 30)), names, .1)
    def idle(t, pb):
        rot(pb, 'chest', x=3 * S(t)); pb['root'].location = (0, .08 * S(t), 0); pb['chest'].scale = (1 + .05 * S(t * 2), 1 - .04 * S(t * 2), 1 + .05 * S(t * 2))
        for k, names in enumerate(TB):
            for i, n in enumerate(names): rot(pb, n, x=(6 + i * 3) * S(t * 2 - i * .12 + k * .1), z=(4 + i * 2) * S(t * 2 - i * .15 + k * .37 + .25))
    def att(t, pb):
        r = math.sin(t * math.pi); pb['chest'].scale = (1 - .15 * r, 1 + .2 * r, 1 - .15 * r); rot(pb, 'root', x=-10 * r)
        for names in TB:
            for i, n in enumerate(names): rot(pb, n, x=-25 * r)
    M.finish(idle, att)
def mimi():
    M = Mon(49, seed=49); b = M.bone; ST = lin('#8a8478'); ST2 = lin('#5a554e'); MO = lin('#6aa040')
    b('root', (0, .1, 0), (0, .4, 0)); b('chest', (0, .4, 0), (0, .5, .2), 'root'); b('jaw', (0, .3, .1), (0, .25, .6), 'root'); b('head', (0, .45, .1), (0, .6, .6), 'chest')
    top = rock('top', (0, .55, 0), (.75, .3, .65), seed=2, sub=3, rough=.08); bot = rock('bot', (0, .2, .05), (.7, .2, .6), seed=3, sub=3, rough=.08)
    stc = lambda x, y, z, v: mix(mix(ST2, ST, .5 + .5 * nz(x, y, z, 5)), MO, sstep(.75, .82, y) * .8)
    M.X(top, 'stone', stc, 'head', smooth=False); M.X(bot, 'stone', stc, 'jaw', smooth=False); M.done_objs = [top]
    for q in range(10):
        a = -1.3 + q / 9 * 2.6; x = math.sin(a) * .55; z = math.cos(a) * .48 + .05
        M.X(cone('tu%d' % q, (x, .42, z), (x * .98, .3, z * .98), .045), 'tooth', lin('#f0ece0'), 'head', smooth=False)
        M.X(cone('tl%d' % q, (x * .95, .3, z * .95), (x * .93, .4, z * .93), .04), 'tooth', lin('#f0ece0'), 'jaw', smooth=False)
    M.X(ellN('tongue', (0, .3, .25), (.25, .06, .3), V((0, 1, 0))), 'tongue', lin('#e85a7a'), 'jaw')
    eyeS(M, (0, .6, 0), 26, 22, (.08, .08, .05), sink=.25, lid=.3, lidcol=ST2, tilt=-10)
    for sd, n in ((-1, 'L'), (1, 'R')):
        for fz, fn in ((.3, 'f'), (-.3, 'h')):
            M.bone(fn + 'leg1' + n, (sd * .5, .15, fz), (sd * .62, .02, fz + .1), 'root'); M.X(rock(fn + str(sd), (sd * .6, .06, fz), (.12, .08, .12), seed=sd + (fz > 0) * 3 + 5, sub=1), 'stone', stc, fn + 'leg1' + n, smooth=False)
    fl = [ellN('fp%d' % q, (.2 + math.cos(q * 1.26) * .05, .88, -.1 + math.sin(q * 1.26) * .05), (.04, .04, .012), V((0, 1, 0))) for q in range(5)]
    M.X(join(fl, 'flower'), 'flower', lin('#ffd040'), 'head')
    M.X(lathe('shr', [(.001, .08), (.08, .06), (.09, .03), (.025, 0), (.025, -.07), (.001, -.07)], c=(-.3, .86, -.2), seg=14), 'cap', lin('#e0302a'), 'head')
    def idle(t, pb): rot(pb, 'jaw', x=8 * max(0, S(t)) ** 2); rot(pb, 'head', x=-4 * max(0, S(t)) ** 2)
    def att(t, pb): r = math.sin(t * math.pi); rot(pb, 'jaw', x=35 * r); rot(pb, 'head', x=-25 * r)
    M.finish(idle, att)
def jagu():
    M = Mon(84, seed=84); b = M.bone; YE = lin('#f0b040'); YE2 = lin('#c87a20'); CR = lin('#fff0d0'); BK = lin('#2a1a10')
    b('root', (0, 1.0, 0), (0, 1.35, .03)); b('spine', (0, 1.35, .03), (0, 1.75, .08), 'root'); b('chest', (0, 1.75, .08), (0, 1.95, .1), 'spine')
    HC = (0, 2.22, .2); HR = (.3, .28, .3); b('neck', (0, 1.95, .1), (0, 2.02, .15), 'chest'); b('head', (0, 2.02, .15), (0, 2.5, .2), 'neck')
    M.E('b', (0, 1.0, 0), (.32, .28, .26), 'root'); M.E('b', (0, 1.38, .03), (.36, .4, .28), 'spine'); M.E('b', (0, 1.8, .1), (.44, .28, .3), 'chest'); M.T('b', [(0, 1.9, .1), (0, 2.08, .16)], [.16, .15], 'neck')
    M.E('b', HC, HR, 'head'); M.T('b', [(0, 2.15, .4), (0, 2.12, .55)], [.16, .12], 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .42, 1.88, .08); el = (sd * .62, 1.5, .2); ha = (sd * .4, 1.42, .5)
        b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n); M.Mu('b', sh, el, .13, .14, 'arm1' + n); M.Mu('b', el, ha, .11, .11, 'arm2' + n); M.E('b', ha, (.11, .1, .11), 'arm2' + n)
        hp = (sd * .22, 1.0, 0); kn = (sd * .3, .55, .18); an = (sd * .28, .12, -.05)
        b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n); M.Mu('b', hp, kn, .2, .22, 'leg1' + n); M.T('b', [kn, an], [.13, .09], 'leg2' + n); M.E('b', (sd * .28, .07, .12), (.12, .07, .2), 'leg2' + n)
        b('ear1' + n, (sd * .2, 2.42, .15), (sd * .28, 2.55, .1), 'head'); M.E('b', (sd * .22, 2.46, .14), (.08, .09, .05), 'ear1' + n)
    tp = [(0, 1.0, -.25), (0, .7, -.55), (.1, .45, -.75), (.25, .35, -.85)]; M.chain('tail', tp, 'root'); M.T('b', tp, [.09, .07, .06, .05], ['tail1', 'tail2', 'tail3'])
    def pc(x, y, z, v):
        c = mix(YE, YE2, sstep(0, -.3, z) * .4)
        if z > .1 and y < 1.95 and y > 1.0 and abs(x) < .3: c = mix(c, CR, .8)
        if z > HC[2] + .18 and y < 2.2 and y > 2.0: c = mix(c, CR, .7)
        rr = abs(math.sin(x * 21 + y * 5) * math.sin(y * 21) * math.sin(z * 21 + x * 3)) * (0 if y > 2.0 else 1)
        if rr > .5 and not (z > .1 and abs(x) < .3 and y < 1.95): c = mix(c, BK, sstep(.5, .6, rr) * (1 - sstep(.75, .8, rr) * .6))  # rosettes
        return c
    M.body('b', pc, voxel=.012, smooth=10, target=12000)
    eyeS(M, HC, 30, 12, (.07, .07, .045), sink=.3, tilt=12, lid=.15, lidcol=YE2)
    M.X(ellN('nose', (0, 2.16, .68), (.05, .035, .035), V((0, .3, 1))), 'nose', lin('#3a1a14'), 'head')
    arcS(M, 'mouth', (0, 2.1, .45), -24, 24, -24, -24, .01, 'mouth', (.15, .03, .05))
    FE = []
    for q in range(9):
        a = (q - 4) * .2; feather((math.sin(a) * .25, 2.42, .1 + math.cos(a) * .05), (math.sin(a) * .5, 1, -.3), (0, 0, 1), .45 - abs(q - 4) * .03, .07, lin('#20a060'), lin('#e02a3a') if q % 2 else lin('#2a6ad8'), None, bend=-.1)
    ff = feather_mesh('crest', .006); M.X(ff, 'feaC', None, 'head')
    M.X(tor('hband', (0, 2.38, .18), .3, .035, (0, 1, .1)), 'gold', lin('#ffc830'), 'head')
    pag = skin('pagne', [(0, 1.08, .3), (0, .85, .34), (0, .65, .32)], [(.2, .02), (.18, .02), (.16, .02)], sub=1); XW(M, pag, 'cloth', lambda x, y, z, v: lin('#e02a3a') if int(y * 20) % 2 else lin('#ffc830'), ['root'])
    M.X(tor('belt', (0, 1.1, 0), .33, .04, (0, 1, 0)), 'gold', lin('#ffc830'), 'root')
    for sd, n in ((-1, 'L'), (1, 'R')): M.X(tor('br%d' % sd, M.B['arm2' + n][1] - V((0, 0, .08)), .1, .025, (0, .3, 1)), 'gold', lin('#ffc830'), 'arm2' + n)
    M.finish(idle_gen(dict(head=5, tail=12, arm=4, ear=8)), attack_gen('punch'))
hibou(); medu(); mimi(); jagu()
