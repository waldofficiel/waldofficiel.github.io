# 33 BOXEROO (kangourou boxeur, petit dans la poche, gants lacés), 34 CHAMPIBOXE (ceinture de champion, bandeau, short)
# 35 TAUPIX (taupe : nez en étoile, mains-pelles à 3 griffes, mottes de terre), 36 TAUPIRAZ (taupe cuirassée : griffes-foreuses, casque de mineur)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def kang(st):
    M = Mon(st, seed=st); b = M.bone; ch_ = st == 34
    TN = lin('#c88a50'); TN2 = lin('#9a5a30'); CR = lin('#f4dcb0'); RED = lin('#e02a3a'); BL = lin('#2a6ad8')
    b('root', (0, .85, -.1), (0, 1.25, 0)); b('spine', (0, 1.25, 0), (0, 1.6, .1), 'root'); b('chest', (0, 1.6, .1), (0, 1.8, .15), 'spine')
    HC = (0, 2.05, .3); HR = (.25, .24, .26); b('neck', (0, 1.8, .15), (0, 1.9, .22), 'chest'); b('head', (0, 1.9, .22), (0, 2.35, .3), 'neck')
    M.E('b', (0, .9, -.12), (.42, .4, .4), 'root'); M.E('b', (0, 1.3, .02), (.34, .36, .32), 'spine'); M.E('b', (0, 1.65, .12), (.3, .24, .26), 'chest')
    M.T('b', [(0, 1.7, .14), (0, 1.95, .24)], [.15, .14], 'neck'); M.E('b', HC, HR, 'head'); M.T('b', [(0, 2.0, .45), (0, 1.95, .7)], [.14, .08], 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        b('ear1' + n, (sd * .14, 2.22, .24), (sd * .26, 2.55, .15), 'head'); M.C('b', (sd * .14, 2.22, .24), (sd * .26, 2.55, .15), .1, 'ear1' + n)
        sh = (sd * .28, 1.68, .15); el = (sd * .4, 1.42, .32); ha = (sd * .2, 1.55, .58)
        b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n); M.T('b', [sh, el, ha], [.08, .07, .06], ['arm1' + n, 'arm2' + n])
        hp = (sd * .25, .9, -.1); kn = (sd * .35, .55, .3); an = (sd * .3, .2, -.15)
        b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n); b('foot' + n, an, (sd * .3, .04, .45), 'leg2' + n)
        M.Mu('b', hp, kn, .26, .28, 'leg1' + n); M.T('b', [kn, an], [.12, .08], 'leg2' + n); M.T('b', [an, (sd * .3, .05, -.05), (sd * .3, .05, .45)], [.08, .07, .07], ['leg2' + n, 'foot' + n])
    tp = [(0, .85, -.45), (0, .5, -.85), (0, .2, -1.25), (0, .08, -1.6)]
    M.chain('tail', tp, 'root'); M.T('b', tp, [.2, .15, .1, .05], ['tail1', 'tail2', 'tail3'])
    def pc(x, y, z, v):
        c = mix(TN, TN2, sstep(0, -.4, z) * .5)
        if z > .15 and y < 1.75 and y > .7 and abs(x) < .28: c = mix(c, CR, .85)
        if ch_ and y < 1.05 and y > .7: c = mix(c, RED, .9)
        return c
    M.body('b', pc, voxel=.013, smooth=10, target=11000)
    eyeS(M, HC, 34, 8, (.07, .075, .045), sink=.3, tilt=10 if ch_ else 0, lid=.15 if ch_ else 0, lidcol=TN2)
    p, nn = surf(M, (0, 1.95, .55), 0, 10); M.X(ellN('nose', p, (.04, .03, .03), nn), 'nose', lin('#2a1a14'), 'head')
    arcS(M, 'mouth', (0, 1.95, .5), -18, 18, -20, -20, .009, 'mouth', (.15, .03, .05))
    for sd, n in ((-1, 'L'), (1, 'R')):  # gants de boxe lacés
        ha = M.B['arm2' + n][1]; gl = ellN('glove%d' % sd, ha + V((0, 0, .05)), (.15, .15, .17), V((0, 0, 1)))
        M.X(gl, 'glove', RED if not ch_ else lin('#ffc830'), 'arm2' + n); M.X(tor('cuff%d' % sd, ha - V((0, 0, .08)), .1, .03, (0, .3, 1)), 'cloth', lin('#ffffff'), 'arm2' + n)
    if not ch_:  # petit dans la poche
        jc = V((0, 1.12, .38)); M.X(ellN('joey', jc, (.12, .12, .12), V((0, .2, 1))), 'joey', TN, 'spine')
        M.X(ellN('je1', jc + V((-.05, .03, .11)), (.025, .03, .015), V((0, 0, 1))), 'mouth', lin('#1a1014'), 'spine'); M.X(ellN('je2', jc + V((.05, .03, .11)), (.025, .03, .015), V((0, 0, 1))), 'mouth', lin('#1a1014'), 'spine')
        for sd in (-1, 1): M.X(cone('jear%d' % sd, jc + V((sd * .06, .08, 0)), jc + V((sd * .1, .2, -.02)), .035), 'joey', TN, 'spine')
        M.X(skin('pouch', [(-.22, 1.05, .32), (0, .98, .42), (.22, 1.05, .32)], [.04, .05, .04], sub=1), 'joey', CR, 'spine')
    else:
        M.X(tor('belt', (0, 1.08, -.02), .4, .06, (0, 1, 0)), 'gold', lin('#ffc830'), 'root'); M.X(ellN('plate', (0, 1.08, .42), (.18, .13, .04), V((0, 0, 1))), 'gold', lin('#ffe070'), 'root')
        M.X(tor('band', (0, 2.18, .28), .23, .03, (0, 1, .2)), 'cloth', lin('#e02a3a'), 'head')
    M.finish(idle_gen(dict(head=5, tail=6, arm=10, ear=10, bob=.04)), attack_gen('punch'))
def mole(st):
    M = Mon(st, seed=st); b = M.bone; arm_ = st == 36
    GR = lin('#6a5a6e') if not arm_ else lin('#5a4030'); GR2 = lin('#3a3040'); PK = lin('#ff8aa8')
    hy = 1.0 if not arm_ else 1.6; HC = (0, hy, .28); HR = (.34, .3, .34) if not arm_ else (.36, .32, .36)
    b('root', (0, .3, -.1), (0, .6, 0)); b('chest', (0, .6, 0), (0, hy - .2, .15), 'root'); b('head', (0, hy - .2, .15), (0, hy + .3, .3), 'chest')
    if not arm_: M.E('b', (0, .4, -.1), (.42, .38, .45), 'root'); M.E('b', (0, hy - .35, .1), (.38, .32, .36), 'chest')
    else: M.O('b', lathe('trunk', [(.001, .02), (.36, .06), (.52, .3), (.56, .6), (.52, .95), (.44, 1.25), (.3, 1.48), (.001, 1.55)], c=(0, 0, -.02), sz=.92), 'chest')
    M.E('b', HC, HR, 'head')
    if not arm_: M.T('b', [(0, .42, -.08), (0, .8, -.02)], [.4, .36], ['root', 'chest'])
    M.T('b', [(0, hy - .02, HC[2] + .2), (0, hy - .06, HC[2] + .45), (0, hy - .08, HC[2] + .58)], [.16, .1, .07], 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * (.32 if not arm_ else .3), hy - .32, .12); ha = (sd * (.55 if not arm_ else .78), hy - .5, .4)
        b('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.12, .11] if not arm_ else [.17, .15], 'arm1' + n)
        M.E('b', ha, (.24, .07, .26) if not arm_ else (.3, .09, .3), 'arm1' + n, rot=(0, 0, sd * 55))
        b('foot' + n, (sd * .25, .2, 0), (sd * .28, .04, .3), 'root'); M.E('b', (sd * .28, .06, .18), (.13, .06, .18), 'foot' + n)
    M.chain('tail', [(0, .3, -.55), (0, .25, -.75)], 'root'); M.T('b', [(0, .3, -.52), (0, .25, -.75)], [.06, .03], 'tail1')
    def pc(x, y, z, v):
        c = mix(GR, GR2, sstep(0, -.4, z) * .5)
        if z > .3 and y < hy - .2 and abs(x) < .3: c = mix(c, lin('#8a7a8e'), .5)
        if z > HC[2] + .18 and y > hy - .2: c = mix(c, lin('#d8a0b0'), sstep(HC[2] + .18, HC[2] + .5, z) * .8)  # museau rose
        c = mix(c, GR2, max(0, nz(x * 3, y * 3, z * 3, 40) - .3) * .5)  # velours
        if arm_ and (int(x * 6 + 10) + int(y * 6)) % 2 == 0 and z < .2 and y > .4: c = mix(c, GR2, .4)
        return c
    M.body('b', pc, voxel=.012, smooth=10, target=10000)
    eyeS(M, HC, 28, 18, (.045, .04, .03), sink=.25, lid=.35, lidcol=GR2)  # petits yeux plissés
    nose = (0, hy - .08, HC[2] + .62); M.X(ellN('nosec', nose, (.06, .06, .05), V((0, 0, 1))), 'nose', PK, 'head')
    ST = []
    for q in range(11):
        a = q / 11 * 6.283; ST.append(cone('st%d' % q, tuple(V(nose) + V((math.cos(a) * .04, math.sin(a) * .04, .02))), tuple(V(nose) + V((math.cos(a) * .13, math.sin(a) * .13, .06))), .022))
    M.X(join(ST, 'star'), 'nose', PK, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):  # paumes roses tournées vers l'extérieur + moustaches
        ha = V(M.B['arm1' + n][1]); M.X(ellN('palm%d' % sd, ha + V((sd * .03, .05, .02)), ((.2 if not arm_ else .25), .015, .2), V((sd * .6, .8, 0))), 'palm', PK, 'arm1' + n)
        for q in range(3):
            w0 = V((sd * .08, hy - .07 + (q - 1) * .03, HC[2] + .48)); M.X(skin('wh%d%d' % (sd, q), [tuple(w0), tuple(w0 + V((sd * .3, (q - 1) * .06, -.05)))], [.006, .002], sub=1), 'whisk', lin('#f0e8f0'), 'head')
    arcS(M, 'mouth', (0, hy - .05, HC[2] + .3), -14, 14, -40, -40, .009, 'mouth', (.15, .03, .05))
    for sd, n in ((-1, 'L'), (1, 'R')):  # griffes / foreuses au bout de la main (main penchée de 55°)
        ha = V(M.B['arm1' + n][1]); th = math.radians(sd * 55); hw, hd = ((.24, .26) if not arm_ else (.3, .3))
        for q in range(3):
            lx = (q - 1) * hw * .5; lz = hd * .8
            base = ha + V((lx * math.cos(th), lx * math.sin(th), lz))
            if arm_: M.X(cone('dr%d%d' % (sd, q), tuple(base - V((0, 0, .06))), tuple(base + V((0, -.04, .3))), .075), 'steel', lambda x, y, z, v: mix(lin('#c8d0d8'), lin('#6a7480'), .5 + .5 * math.sin(z * 80)), 'arm1' + n, smooth=False)
            else: M.X(cone('cl%d%d' % (sd, q), tuple(base - V((0, 0, .05))), tuple(base + V((0, -.05, .17))), .042, bend=(0, -.03, 0)), 'claw', lin('#f0e8d8'), 'arm1' + n)
    if not arm_:
        for q in range(4): M.X(rock('dirt%d' % q, (math.cos(q * 1.7) * .25, .72 + (q % 2) * .08, -.3 + math.sin(q * 1.7) * .1), (.08, .06, .08), seed=q, sub=1), 'dirt', lin('#7a5a3a'), 'root', smooth=False)
    else:
        hat = lathe('hat', [(.001, .22), (.2, .2), (.34, .1), (.38, 0), (.42, -.02), (.001, -.02)], c=(0, hy + .2, .25)); M.X(hat, 'hat', lin('#ffc830'), 'head')
        M.X(ellN('lamp', (0, hy + .32, .58), (.07, .07, .05), V((0, .2, 1))), 'lamp', lin('#fff8c0'), 'head')
        for q in range(5): M.X(rock('pl%d' % q, (math.cos(q * 1.3) * .35, .9 + q * .12, -.35), (.18, .08, .16), seed=10 + q, sub=1), 'steel', lin('#8a8a96'), 'chest' if q > 1 else 'root', smooth=False)
    M.finish(idle_gen(dict(head=5, tail=10, arm=6, breath=.03)), attack_gen('lunge'))
kang(33); kang(34); mole(35); mole(36)
