# 10 NOUVEAUX MONSTROS (n°66-75, v274) :
# 66 GRILLITO grillon des champs -> 67 GRILLACHI grillon mariachi (sombrero, guitare, moustache)
# 68 TLACUACHI petit opossum -> 69 TLACUACHÓN opossum géant avec sa famille sur le dos
# 70 ALEBRIJOU petit alebrije peint -> 71 ALEBRIJOR grand alebrije ailé
# 72 ARMADILLITO tatou -> 73 ARMADURÓN tatou cuirassé d'acier
# 74 LUCIOLUX luciole électrique, 75 FLAMENKO flamant rose danseur
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *

def face(M, HC, yaw, pitch, size, mouth_p=-22, mouth_w=22, lid=0, lidcol=None, tilt=0, sink=.3):
    eyeS(M, HC, yaw, pitch, size, sink=sink, lid=lid, lidcol=lidcol, tilt=tilt)
    arcS(M, 'mouth', HC, -mouth_w, mouth_w, mouth_p, mouth_p - 4, .011, 'mouth', (.15, .03, .05))

def antennae(M, HC, HR, L, col, tipcol, bend=-.25, bone='head', spread=22):
    for sd in (-1, 1):
        p, n = onE(HC, HR, sd * spread, 62, -.02)
        pts = [tuple(p), tuple(p + V((sd * .06, L * .45, .08))), tuple(p + V((sd * .16, L * .8, .02 + bend * .3))), tuple(p + V((sd * .26, L, bend)))]
        M.X(skin('ant%d' % sd, pts, [.022, .016, .012, .01], sub=1), 'horn', col, bone)
        if tipcol: M.X(ellN('antT%d' % sd, pts[-1], (.04, .04, .04), V((0, 1, 0))), 'tip', tipcol, bone)

# ---------------------------------------------------------------- grillons
def cricket(st):
    big = st == 67; M = Mon(st, seed=st); b = M.bone
    G1, G2, YL = (lin('#58a83a'), lin('#2f6a24'), lin('#e8d050')) if not big else (lin('#3f8a30'), lin('#1e4a18'), lin('#e0b040'))
    if not big:  # petit grillon accroupi
        b('root', (0, .42, -.3), (0, .48, 0)); b('chest', (0, .48, 0), (0, .62, .2), 'root'); b('head', (0, .62, .2), (0, 1.0, .35), 'chest')
        M.E('b', (0, .45, -.32), (.27, .25, .42), 'root'); M.E('b', (0, .52, .06), (.22, .22, .22), 'chest')
        HC = (0, .82, .3); HR = (.3, .28, .27); M.E('b', HC, HR, 'head')
        for sd, n in ((-1, 'L'), (1, 'R')):
            a0 = (sd * .17, .52, .14); a1 = (sd * .3, .32, .26); a2 = (sd * .28, .06, .32)
            b('arm1' + n, a0, a1, 'chest'); b('arm2' + n, a1, a2, 'arm1' + n); M.T('b', [a0, a1, a2], [.05, .04, .035], ['arm1' + n, 'arm2' + n])
            # grosses pattes sauteuses repliées
            h0 = (sd * .22, .45, -.2); h1 = (sd * .36, .78, -.42); h2 = (sd * .33, .05, -.6)
            b('leg1' + n, h0, h1, 'root'); b('leg2' + n, h1, h2, 'leg1' + n)
            M.Mu('b', h0, h1, .1, .12, 'leg1' + n); M.T('b', [h1, h2, (sd * .33, .04, -.45)], [.06, .04, .04], ['leg2' + n, 'leg2' + n])
    else:  # grillon mariachi debout
        b('root', (0, .9, 0), (0, 1.05, 0)); b('chest', (0, 1.05, 0), (0, 1.4, .05), 'root'); b('head', (0, 1.4, .05), (0, 1.95, .1), 'chest')
        M.E('b', (0, .85, -.12), (.3, .32, .34), 'root'); M.E('b', (0, 1.18, .02), (.27, .3, .24), 'chest')
        HC = (0, 1.62, .12); HR = (.32, .3, .29); M.E('b', HC, HR, 'head')
        for sd, n in ((-1, 'L'), (1, 'R')):
            a0 = (sd * .25, 1.32, .04); a1 = (sd * .45, 1.05, .2); a2 = (sd * .2, .95, .42)
            b('arm1' + n, a0, a1, 'chest'); b('arm2' + n, a1, a2, 'arm1' + n); M.T('b', [a0, a1, a2], [.07, .055, .05], ['arm1' + n, 'arm2' + n])
            M.E('b', a2, (.07, .06, .07), 'arm2' + n)
            l0 = (sd * .17, .78, 0); l1 = (sd * .2, .4, .06); l2 = (sd * .2, .05, .02)
            b('leg1' + n, l0, l1, 'root'); b('leg2' + n, l1, l2, 'leg1' + n)
            M.Mu('b', l0, l1, .1, .11, 'leg1' + n); M.T('b', [l1, l2], [.07, .055], 'leg2' + n); M.E('b', (sd * .2, .05, .1), (.09, .05, .14), 'leg2' + n)
            # pattes sauteuses dans le dos (repliées)
            M.T('b', [(sd * .22, .9, -.25), (sd * .3, 1.25, -.45), (sd * .28, .45, -.5)], [.07, .05, .04], 'root')
    def pc(x, y, z, v):
        c = mix(G1, G2, sstep(.2, -.6, z) * .6 + .25 * nz(x, y, z, 7))
        if z > .12 and abs(x) < .18 and y < HC[1] - .1: c = mix(c, YL, .75)  # ventre jaune
        if z < -.1 and (int((z + 2) * 9) % 2 == 0): c = mix(c, G2, .35)       # anneaux de l'abdomen
        return c
    M.body('b', pc, voxel=.011, smooth=8, target=11000)
    face(M, HC, 34, 12, (.1, .11, .06), mouth_p=-24, mouth_w=20)
    antennae(M, HC, HR, .75 if not big else .9, G2, YL if not big else lin('#ff5a40'), bend=-.45)
    # ailes repliées sur le dos (élytres)
    for sd in (-1, 1):
        base = (sd * .08, .68 if not big else 1.32, .02); L = .7 if not big else .8
        w = leaf('wing%d' % sd, base, (sd * .1, -.25, -1), (sd * .3, 1, 0), L, .2, fold=.05, curl=.05)
        M.X(w, 'wingc', lin('#8a6a30') if not big else lin('#6a4a20'), 'root' if not big else 'chest')
    if big:
        hat = lathe('hat', [(.001, .26), (.15, .24), (.2, .1), (.55, .03), (.56, 0), (.001, 0)], c=(0, HC[1] + HR[1] * .75, HC[2] - .02))
        M.X(hat, 'hat', lambda x, y, z, v: lin('#e8c060') if (int((math.atan2(z - HC[2], x) * 8) + 20) % 2 == 0 or y < HC[1] + HR[1] * .78) else lin('#c03040'), 'head')
        M.X(tor('hatb', (0, HC[1] + HR[1] * .82, HC[2] - .02), .19, .025), 'gold', lin('#ffc830'), 'head')
        for sd in (-1, 1):  # moustache
            p, n = surf(M, HC, sd * 12, -10); M.X(skin('mus%d' % sd, [tuple(p + n * .02), tuple(p + n * .03 + V((sd * .12, -.04, .02))), tuple(p + V((sd * .2, .02, 0)))], [.03, .025, .012], sub=1), 'hair', lin('#1a1010'), 'head')
        # guitare tenue en travers
        body_c = V((.05, 1.0, .42)); gu = []
        gu.append(ellN('gb1', body_c + V((.1, -.06, 0)), (.19, .16, .07), V((0, 0, 1)))); gu.append(ellN('gb2', body_c + V((-.06, .06, 0)), (.14, .12, .065), V((0, 0, 1))))
        M.X(join(gu, 'guitar'), 'wood', lin('#c07a30'), 'arm2R')
        M.X(ellN('ghole', body_c + V((.02, 0, .065)), (.05, .05, .01), V((0, 0, 1))), 'mouth', lin('#2a1408'), 'arm2R')
        M.X(skin('neckg', [tuple(body_c + V((-.1, .1, .04))), tuple(body_c + V((-.42, .38, .04)))], [.03, .025], sub=1), 'wood2', lin('#5a3418'), 'arm2R')
        M.X(tor('belt', (0, .96, -.05), .3, .035, (0, 1, .1)), 'gold', lin('#ffc830'), 'root')
    M.finish(idle_gen(dict(head=7, arm=10, legs=3 if big else 0)), attack_gen('lunge' if not big else 'punch'))

# ---------------------------------------------------------------- opossums
def opossum(st):
    big = st == 69; M = Mon(st, seed=st)
    P = dict(L=.6, H=.62, W=.27, leg=.07, head=.27, HR=(.26, .25, .3), hy=.25, hz=.32, snout=.75, snoutTip=.25, neckR=.2, belly=1,
             tail=[(0, .6, -.62), (0, .5, -1.0), (0, .55, -1.35), (0, .78, -1.5), (0, .95, -1.38)], tailR=[.07, .05, .04, .03, .022])
    if big: P.update(L=.8, H=.85, W=.38, leg=.1, head=.33, HR=(.33, .31, .36), hy=.3, hz=.38, neckR=.27, tail=[(0, .82, -.6), (0, .7, -1.35), (0, .75, -1.8), (0, 1.02, -1.98), (0, 1.24, -1.82)], tailR=[.1, .07, .055, .04, .03])
    HC, HR = quad(M, P)
    ea = []
    for sd in (-1, 1):
        p, n = onE(HC, HR, sd * 52, 66, -.02); p = p + V((0, .03, -.06)); ea.append(p)
        M.X(ellN('ear%d' % sd, p + n * .03, (.11, .12, .025), n), 'earb', lin('#1a1418'), 'head')
        M.X(ellN('eari%d' % sd, p + n * .045, (.07, .08, .01), n), 'ein', lin('#ff9ab0'), 'head')
    GR, GD, WH = (lin('#a8a6aa'), lin('#5a585e'), lin('#f4eee8')) if not big else (lin('#7a787e'), lin('#3a383e'), lin('#e8e0d8'))
    S1 = P['_snout']
    def pc(x, y, z, v):
        c = mix(GR, GD, .35 * nz(x, y, z, 8) + sstep(.3, 0, y) * .4)
        if z > HC[2] - HR[2] * .4 and y > P['H'] + .05: c = mix(c, WH, .9)      # visage blanc
        if y < P['H'] * .35: c = mix(c, lin('#2a282e'), .8)                         # pattes sombres
        if z < -P['L'] * .75 - .05 and y < P['H'] + .5: c = lin('#f0b8c0')          # queue rose nue
        return c
    M.body('b', pc, voxel=.012, smooth=9, target=12000)
    eyeS(M, HC, 30, 14, (.065, .07, .045), sink=.3)
    M.X(ellN('nose', (0, S1[1] + .01, S1[2] + .04), (.045, .035, .035), V((0, .3, 1))), 'nose', lin('#ff8aa0'), 'head')
    arcS(M, 'mouth', (0, S1[1] - .03, S1[2] - .1), -24, 24, -20, -20, .009, 'mouth', (.15, .03, .05))
    for sd in (-1, 1):
        for k in range(3):
            p, n = surf(M, (0, S1[1], S1[2] - .05), sd * 70, -5 + k * 8)
            M.X(skin('wh%d%d' % (sd, k), [tuple(p), tuple(p + V((sd * .11, (k - 1) * .02, -.01))), tuple(p + V((sd * .22, (k - 1) * .04, -.02)))], [.006, .005, .004], sub=1), 'whisk', lin('#f8f8f8'), 'head')
    # bébés sur le dos
    nb = 3 if big else 1; rnd = random.Random(st)
    for k in range(nb):
        z = (-.1 + k * .28 - (nb - 1) * .14); bc = V((rnd.uniform(-.06, .06), P['H'] + P['W'] * 1.0 + .08, z))
        M.X(ellN('bb%d' % k, bc, (.13, .1, .15), V((0, 0, 1))), 'baby', GR, 'spine')
        hc = bc + V((0, .06, .12)); M.X(ellN('bh%d' % k, hc, (.09, .085, .1), V((0, 0, 1))), 'babyf', WH, 'spine')
        for sd in (-1, 1):
            M.X(ellN('be%d%d' % (k, sd), hc + V((sd * .07, .07, -.02)), (.045, .05, .012), V((sd * .4, .3, .8))), 'earb', lin('#1a1418'), 'spine')
            M.X(ellN('bey%d%d' % (k, sd), hc + V((sd * .035, .02, .085)), (.016, .02, .01), V((sd * .2, .1, 1))), 'mouth', lin('#140a10'), 'spine')
        M.X(ellN('bn%d' % k, hc + V((0, -.01, .1)), (.018, .014, .014), V((0, 0, 1))), 'nose', lin('#ff8aa0'), 'spine')
    if big:  # cicatrice et sourcils de baroudeur
        p, n = surf(M, HC, 28, 40); M.X(skin('scar', [tuple(p + V((-.04, .06, 0))), tuple(p + V((0, 0, .01))), tuple(p + V((.04, -.06, .01)))], [.009, .009, .009], sub=1), 'scar', lin('#c05060'), 'head')
    M.finish(idle_gen(dict(head=6, tail=10, ear=6)), attack_gen('lunge'))

# ---------------------------------------------------------------- alebrijes (motifs peints multicolores)
ALC = [lin('#ff4a9a'), lin('#2ac0ff'), lin('#ffd030'), lin('#7ae040'), lin('#a04aff'), lin('#ff7a20')]
def alebrije_paint(base, x, y, z, k=1.0):
    a = int((math.atan2(x, z) * 2 + y * 6) * k) % 6; c = mix(base, ALC[a], .55)
    d = (math.sin(x * 26) * math.sin(y * 26) * math.sin(z * 26))
    if d > .55: c = mix(c, lin('#ffffff'), .8)       # pois blancs
    if abs(math.sin(y * 18 + x * 6)) < .08: c = mix(c, lin('#1a0a2a'), .7)  # traits sombres
    return c
def alebrije(st):
    big = st == 71; M = Mon(st, seed=st)
    P = dict(L=.5, H=.62, W=.24, leg=.075, head=.32, HR=(.32, .29, .3), hy=.4, hz=.28, snout=.35, snoutTip=.38, neckR=.17, belly=1,
             tail=[(0, .7, -.5), (0, .85, -.8), (0, 1.05, -.92), (0, 1.15, -.78)], tailR=[.07, .06, .05, .04])
    if big: P.update(L=.75, H=1.0, W=.33, leg=.1, head=.36, HR=(.36, .33, .38), hy=.55, hz=.38, snout=.55, snoutTip=.35, neckR=.22, tail=[(0, 1.05, -.75), (0, 1.1, -1.2), (0, 1.35, -1.55), (0, 1.62, -1.6), (0, 1.75, -1.4)], tailR=[.11, .09, .07, .05, .035])
    HC, HR = quad(M, P)
    ears(M, HC, HR, 40, 40, .32 if not big else .38, .1, tip=(.1, 0, -.08), bend=.06)
    if big:
        for sd in (-1, 1): M.C('b', tuple(onE(HC, HR, sd * 22, 55, -.02)[0]), tuple(V(onE(HC, HR, sd * 22, 55, 0)[0]) + V((sd * .12, .38, -.2))), .06, 'head', bend=(0, .05, -.05))
    else:
        for sd in (-1, 1): M.C('b', tuple(onE(HC, HR, sd * 20, 58, -.02)[0]), tuple(V(onE(HC, HR, sd * 20, 58, 0)[0]) + V((sd * .04, .15, -.05))), .04, 'head')
    base = lin('#ff6aa8') if not big else lin('#8a4aff')
    M.body('b', lambda x, y, z, v: alebrije_paint(base, x, y, z, 1.0 if not big else 1.3), voxel=.011, smooth=9, target=13000)
    eyeS(M, HC, 30, 14, (.085, .09, .05), sink=.3)
    S1 = P['_snout']; M.X(ellN('nose', (0, S1[1] + .01, S1[2] + .03), (.04, .03, .03), V((0, .3, 1))), 'nose', lin('#2a0a30'), 'head')
    arcS(M, 'mouth', (0, S1[1] - .03, S1[2] - .1), -26, 26, -18, -22, .01, 'mouth', (.15, .03, .05))
    # crête de flammes colorées sur le dos
    nq = 6 if not big else 9
    for q in range(nq):
        t = q / (nq - 1); zz = P['L'] * .75 * (1 - t * 1.9); yy = P['H'] + P['W'] * 1.05
        M.X(flame('cr%d' % q, (0, yy - .02, zz), .14 + .06 * math.sin(t * 3.14), .06, lean=(0, 0, -.04)), 'crest', ALC[q % 6], 'spine' if zz < 0 else 'chest')
    if big:
        for sd, n in ((-1, 'L'), (1, 'R')):
            S_ = (sd * .25, P['H'] + .25, .25); E_ = (sd * .6, P['H'] + .55, .05); W_ = (sd * .95, P['H'] + .7, -.15)
            bat_wing(M, sd, n, S_, E_, W_, .75, lin('#ffb030'), lin('#3a1050'), par='chest')
    else:
        for sd in (-1, 1):  # petites ailes de papillon peintes
            w = leaf('wg%d' % sd, (sd * .12, P['H'] + .2, .15), (sd * 1, .6, -.3), (0, 1, 0), .38, .22, fold=.02, curl=.08)
            M.X(w, 'wingc', lambda x, y, z, v: ALC[int((abs(x) * 12 + y * 4)) % 6], 'chest')
    M.finish(idle_gen(dict(head=7, tail=16, ear=10, wing=10 if big else 0)), attack_gen('flap' if big else 'lunge'))

# ---------------------------------------------------------------- tatous
def armadillo(st):
    big = st == 73; M = Mon(st, seed=st)
    P = dict(L=.5, H=.5, W=.33, leg=.07, head=.22, HR=(.2, .2, .26), hy=.12, hz=.42, snout=.7, snoutTip=.3, neckR=.17, belly=0, chestR=.36,
             tail=[(0, .48, -.42), (0, .35, -.85), (0, .2, -1.05)], tailR=[.09, .06, .03])
    if big: P.update(L=.72, H=.72, W=.46, leg=.11, head=.29, HR=(.27, .26, .33), hy=.16, hz=.55, neckR=.23, chestR=.5, tail=[(0, .68, -.58), (0, .5, -1.2), (0, .3, -1.5)], tailR=[.13, .09, .05])
    HC, HR = quad(M, P)
    ears(M, HC, HR, 40, 35, .22 if not big else .26, .07, tip=(.06, 0, -.06))
    SK, SH, BAND = (lin('#e8c0a0'), lin('#c09070'), lin('#7a5038')) if not big else (lin('#d8b090'), lin('#8a8a98'), lin('#3a3a48'))
    def pc(x, y, z, v):
        top = y > P['H'] - P['W'] * .2 and abs(z) < P['L'] * 1.05
        if top:
            c = mix(SH, BAND, .3 * nz(x, y, z, 10))
            if int((z + 3) * (9 if not big else 7)) % 2 == 0: c = mix(c, BAND, .55)   # bandes de la carapace
            if big: c = mix(c, lin('#c8c8d8'), .25 * max(0, math.sin(x * 9)))
            return c
        if z < -P['L'] * .8: return mix(SH, BAND, .4 if int(z * 14) % 2 else .1)  # queue annelée
        return mix(SK, lin('#b88a70'), .3 * nz(x, y, z, 8))
    M.body('b', pc, voxel=.011, smooth=8, target=12000)
    eyeS(M, HC, 34, 10, (.05, .055, .035), sink=.3)
    S1 = P['_snout']; M.X(ellN('nose', (0, S1[1] + .005, S1[2] + .03), (.04, .03, .035), V((0, .2, 1))), 'nose', lin('#ff8aa0'), 'head')
    arcS(M, 'mouth', (0, S1[1] - .03, S1[2] - .1), -24, 24, -22, -22, .008, 'mouth', (.15, .03, .05))
    if big:
        rnd = random.Random(73)
        for q in range(9):  # pointes d'acier sur la carapace
            zz = -P['L'] * .7 + q * P['L'] * .17; yy = P['H'] + P['W'] * .98
            M.C('b', (0, yy - .05, zz), (0, yy + .2, zz - .05), .06, 'spine' if zz < .2 else 'chest') if False else M.X(cone('sp%d' % q, (0, yy - .03, zz), (0, yy + .2, zz - .06), .055), 'steel', lin('#c8c8d8'), 'spine' if zz < .2 else 'chest')
        for sd, n in ((-1, 'L'), (1, 'R')):
            a, t = M.B['fpaw' + n]
            for k in range(3): M.X(cone('cl%d%d' % (sd, k), (t.x + (k - 1) * .05, .06, t.z + .08), (t.x + (k - 1) * .06, .02, t.z + .2), .025), 'claw', lin('#e8e0d0'), 'fpaw' + n)
    M.finish(idle_gen(dict(head=6, tail=10, ear=8)), attack_gen('spin' if big else 'lunge'))

# ---------------------------------------------------------------- luciole
def firefly(st):
    M = Mon(st, seed=st); b = M.bone
    b('root', (0, .75, -.2), (0, .8, 0)); b('chest', (0, .8, 0), (0, .9, .2), 'root'); b('head', (0, .9, .2), (0, 1.25, .35), 'chest')
    M.E('b', (0, .82, .05), (.24, .24, .25), 'chest')
    HC = (0, 1.08, .3); HR = (.27, .25, .25); M.E('b', HC, HR, 'head')
    M.E('glowb', (0, .7, -.36), (.25, .25, .34), 'root')  # abdomen qui brille
    for sd, n in ((-1, 'L'), (1, 'R')):
        for k in range(3):
            l0 = (sd * .16, .72, .12 - k * .12); l1 = (sd * .32, .55, .12 - k * .12); l2 = (sd * .34, .38, .16 - k * .12)
            M.T('b', [l0, l1, l2], [.035, .03, .025], 'chest')
        a0 = (sd * .2, .85, .12); a1 = (sd * .36, .72, .3)
        b('arm1' + n, a0, a1, 'chest'); M.T('b', [a0, a1], [.04, .03], 'arm1' + n); M.E('b', a1, (.045, .045, .045), 'arm1' + n)
    NV, NV2 = lin('#2a3450'), lin('#141a30')
    M.body('b', lambda x, y, z, v: mix(NV, NV2, .4 * nz(x, y, z, 9) + sstep(1.0, 1.3, y) * .2), voxel=.011, smooth=8, target=9000)
    M.body('glowb', lambda x, y, z, v: mix(lin('#fff060'), lin('#ffd020'), .5 * (int((z + 3) * 12) % 2)), voxel=.012, smooth=6, target=3000, mat_name='glow')
    face(M, HC, 30, 8, (.1, .11, .06), mouth_p=-26, mouth_w=20)
    antennae(M, HC, HR, .55, NV2, lin('#fff060'), bend=.1)
    for sd, n in ((-1, 'L'), (1, 'R')):  # 4 ailes transparentes
        S_ = (sd * .1, .98, .02); E_ = (sd * .2, 1.15, -.1); W_ = (sd * .35, 1.25, -.25)
        b('wing1' + n, S_, E_, 'chest'); b('wing2' + n, E_, W_, 'wing1' + n)
        for k, (L, a) in enumerate(((.55, .5), (.45, .2))):
            w = leaf('wg%d%d' % (sd, k), S_, (sd * 1, a, -.5), (0, 1, 0), L, .2, fold=.02, curl=.04)
            M.X(w, 'wingT', lin('#cfe8ff'), 'wing1' + n)
    M.finish(idle_gen(dict(head=6, arm=8, wing=26, bob=.04)), attack_gen('flap'))

# ---------------------------------------------------------------- flamant rose
def flamingo(st):
    M = Mon(st, seed=st); b = M.bone
    PK, PK2, PL = lin('#ff7aa8'), lin('#e8487a'), lin('#ffd0e0')
    b('root', (0, 1.05, -.25), (0, 1.1, .05)); b('chest', (0, 1.1, .05), (0, 1.2, .3), 'root')
    M.E('b', (0, 1.08, -.05), (.3, .27, .42), 'root'); M.E('b', (0, 1.14, .22), (.24, .24, .24), 'chest')
    neck = [(0, 1.2, .35), (0, 1.5, .48), (0, 1.75, .38), (0, 1.95, .3)]
    nn = M.chain('neck', neck, 'chest'); M.T('b', neck, [.1, .075, .065, .065], nn)
    HC = (0, 2.02, .36); HR = (.14, .13, .16)
    b('head', neck[-1], (0, 2.15, .5), nn[-1]); M.E('b', HC, HR, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):  # une patte droite, l'autre repliée
        l0 = (sd * .1, .95, -.02)
        if sd < 0: l1, l2 = (sd * .1, .52, .02), (sd * .1, .05, 0)
        else: l1, l2 = (sd * .12, .6, .25), (sd * .1, .85, -.05)
        b('leg1' + n, l0, l1, 'root'); b('leg2' + n, l1, l2, 'leg1' + n)
        M.T('b', [l0, l1, l2], [.05, .035, .03], ['leg1' + n, 'leg2' + n])
        if sd < 0: M.E('b', (sd * .1, .03, .08), (.08, .03, .12), 'leg2' + n)
    def pc(x, y, z, v):
        c = mix(PK, PK2, .35 * nz(x, y, z, 7) + sstep(1.1, .9, y) * .2)
        if y < .95: c = mix(lin('#e86a90'), lin('#c84a70'), .3)
        return c
    M.body('b', pc, voxel=.01, smooth=9, target=11000)
    eyeS(M, HC, 55, 12, (.04, .045, .03), sink=.3)
    # bec recourbé à bout noir
    bp = [(0, 2.0, .48), (0, 1.97, .6), (0, 1.88, .66), (0, 1.8, .63)]
    M.X(skin('beak', bp[:3], [.05, .035, .025], sub=1), 'beak', lin('#f8e0d0'), 'head')
    M.X(skin('beakt', bp[2:], [.025, .012], sub=1), 'beakt', lin('#1a1014'), 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        S_ = (sd * .26, 1.2, .2); E_ = (sd * .32, 1.15, -.05); W_ = (sd * .32, 1.08, -.3)
        b('wing1' + n, S_, E_, 'chest'); b('wing2' + n, E_, W_, 'wing1' + n)
        folded_wing(sd, V(S_), V(E_), V(W_), .55, (lin('#1a1014'), PK2), (PK2, PK), (PK, PL), (PK, PK2), nprim=7, nsec=6)
    wf = feather_mesh('wingF', .007); XW(M, wf, 'feaW', None, ['wing1L', 'wing2L', 'wing1R', 'wing2R', 'chest', 'root'], sig=.08)
    M.X(ellN('flw', (.1, 2.12, .3), (.06, .06, .02), V((.3, .5, .5))), 'flower', lin('#ffd030'), 'head')
    M.finish(idle_gen(dict(head=8, wing=6)), attack_gen('flap'))

if __name__ == '__main__':
    todo = [int(a) for a in sys.argv[1:]] or list(range(66, 76))
    for st in todo:
        if st in (66, 67): cricket(st)
        elif st in (68, 69): opossum(st)
        elif st in (70, 71): alebrije(st)
        elif st in (72, 73): armadillo(st)
        elif st == 74: firefly(st)
        elif st == 75: flamingo(st)
