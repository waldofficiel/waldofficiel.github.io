# 7 CHATOUILLE, 8 CHAMINETTE : chats plantes (blanc et gris, pousse de feuilles, queue-bourgeon / liane)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def build(st):
    k = st - 7
    M = Mon(st, seed=st)
    if st == 7:
        P = dict(L=.42, H=.62, W=.27, leg=.085, head=.46, hy=.5, hz=.22, snout=.12, snoutTip=.45, neckR=.2, tail=[(0, .7, -.42), (0, .9, -.62), (0, 1.12, -.66), (0, 1.3, -.58)], tailR=[.08, .07, .065, .05], belly=1)
    else:
        P = dict(L=.6, H=.6, W=.25, leg=.1, head=.28, HR=(.31, .26, .27), hy=.34, hz=.2, snout=.13, snoutTip=.5, neckR=.18, chestR=.32, belly=1, tail=[(0, .64, -.5), (0, .82, -.78), (0, 1.05, -.88), (0, 1.22, -.8), (0, 1.3, -.66)], tailR=[.09, .08, .07, .062, .05])
    HC, HR = quad(M, P)
    ea = ears(M, HC, HR, 36, 42, HR[1] * .75, HR[0] * .32, tip=(.04, 0, -.04))
    for sd in (-1, 1):  # joues touffues
        tuftC(M, 'b', tuple(onE(HC, HR, sd * 62, -20, -.02)[0]), (sd * .9, -.25, .1), .12, .055, 'head')
        tuftC(M, 'b', tuple(onE(HC, HR, sd * 70, -5, -.02)[0]), (sd * .95, -.1, -.1), .1, .05, 'head')
    WH = lin('#fbf8f2'); GR = lin('#9aa0aa'); GR2 = lin('#6a707a'); PK = lin('#ffb0b8')
    def pc(x, y, z, v):
        c = WH
        if z < P['L'] * .2 and y > P['H'] * .8 and x < .05: c = mix(c, GR, sstep(.0, .15, P['H'] + .3 - y) * 0 + .85)  # tache grise sur le dos
        if y > HC[1] + HR[1] * .35 and abs(x) > .08: c = mix(c, GR, .9)  # haut de tête gris
        if abs(x) > HR[0] * .45 and y > HC[1] + HR[1] * .5: c = mix(c, GR2, .7)
        if z < -P['L'] * .9 and y > .9: c = mix(c, GR, .8)
        if y > HC[1] + HR[1] * .25 and abs(x) > HR[0] * .55 and z > HC[2] - .1: c = mix(c, PK, .0)
        c = mix(c, [q * .95 for q in c], nz(x, y, z, 3) * .5 + .5)
        return c
    M.body('b', pc, voxel=.012, smooth=10, target=11000)
    # intérieur des oreilles
    for sd, (p, t) in zip((-1, 1), ea):
        o = ellN('ein%d' % sd, p.lerp(t, .38) + V((0, 0, .03)), (HR[0] * .15, HR[1] * .32, .02), V((sd * .25, .1, 1)), up=tuple((t - p).normalized())); M.X(o, 'ein', lin('#ffaab8'), 'ear1' + ('L' if sd < 0 else 'R'))
    esz = (.12, .135, .06) if st == 7 else (.08, .07, .05)
    M.eye(HC, HR, 30 if st == 7 else 32, 6 if st == 7 else 10, esz, sink=.3, tilt=(0 if st == 7 else 14), lid=(0 if st == 7 else .22), lidcol=lin('#8a909a'))
    S1 = P['_snout']; nose_p = (0, S1[1] + .02, S1[2] + HR[2] * .06)
    M.X(ellN('nose', nose_p, (.045, .032, .03), V((0, .3, 1))), 'nose', lin('#ff8098'), 'head')
    mc = (0, S1[1] - .05, S1[2] - .04); mr = (HR[0] * .3, HR[1] * .2, HR[2] * .3)
    for sd in (-1, 1): M.arc('m%d' % sd, mc, mr, 0, sd * 40, -20, -32, .008, 'mouth', (.15, .04, .06), bulge=-10)  # bouche « ω »
    for sd in (-1, 1):  # petits crocs
        if st == 8 and sd > 0: continue
        p, nn = onE(mc, mr, sd * 22, -40, 0); M.X(cone('fang%d' % sd, tuple(p), tuple(p + V((0, -.04, .01))), .012), 'tooth', lin('#ffffff'), 'head')
    for sd in (-1, 1):  # moustaches
        for q in range(3):
            p, nn = onE(mc, mr, sd * 55, -5 + q * 9, 0); M.X(skin('wh%d%d' % (sd, q), [tuple(p), tuple(p + V((sd * .15, .02 - q * .02, -.02))), tuple(p + V((sd * .27, .01 - q * .05, -.05)))], [.0035, .0028, .0012], sub=1), 'whisk', lin('#ffffff'), 'head')
    if st == 8:  # cicatrice
        M.arc('scar', HC, (HR[0] * 1.02, HR[1] * 1.02, HR[2] * 1.02), 18, 38, 34, 14, .009, 'scar', lin('#c86a70'))
    # pousse de feuilles sur la tête
    top = onE(HC, HR, 0, 75, -.02)[0]; LV = []
    stem = skin('stem', [tuple(top), tuple(top + V((0, .1, -.02)))], [.02, .015], sub=1); LV.append(stem)
    for sd in (-1, 1): LV.append(leaf('lf%d' % sd, tuple(top + V((0, .09, -.02))), (sd * .9, .45, .1), (0, 1, 0), .22 + .04 * k, .09))
    if st == 8: LV.append(leaf('lf0', tuple(top + V((0, .1, -.03))), (0, 1, -.3), (0, 0, 1), .2, .07))
    M.X(join(LV, 'sprout'), 'leaf', leaf_col(), 'head')
    tl = P['tail'][-1]
    if st == 7:  # bourgeon au bout de la queue
        bud = [ellN('bud', tl, (.07, .1, .07), V((0, 1, 0)))] + [leaf('bl%d' % q, tl, (math.cos(q * 2.1) * .5, 1, math.sin(q * 2.1) * .5), (0, 1, 0), .14, .06) for q in range(3)]
        M.X(join(bud, 'bud'), 'leaf', leaf_col('#7ad050', '#3a9a30'), 'tail3')
    else:  # liane + feuille ; collerette de feuilles
        tlv = leaf('tl', tl, (0, .4, 1), (0, 1, 0), .3, .12); M.X(tlv, 'leaf', leaf_col(), 'tail4')
        CL = []
        for q in range(9):
            a = q / 9 * 2 * math.pi; base = V((0, P['H'] + .14, P['L'] * .75 + .1)) + V((math.cos(a) * .17, math.sin(a) * .15, 0))
            CL.append(leaf('cl%d' % q, tuple(base), (math.cos(a), math.sin(a) - .3, .5), (0, 0, 1), .17, .07))
        M.X(join(CL, 'collar'), 'leaf', leaf_col('#60c050', '#2a7a2a'), 'chest')
    M.finish(idle_gen(dict(head=6, tail=16, ear=12)), attack_gen('lunge'))
for st in (7, 8): build(st)
