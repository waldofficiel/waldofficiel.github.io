# 9 CHACHA : vieux matou plante assis, gros ventre, canne en branche, sourcils et moustache en mèches, UNE dent, oreille entaillée, écharpe de lierre, couronne de feuilles fanées
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
M = Mon(9, seed=9); b = M.bone
b('root', (0, .45, -.05), (0, .8, 0)); b('spine', (0, .8, 0), (0, 1.15, .06), 'root'); b('chest', (0, 1.15, .06), (0, 1.35, .1), 'spine')
b('neck', (0, 1.35, .1), (0, 1.48, .16), 'chest'); HC = (0, 1.72, .2); HR = (.42, .37, .38); b('head', (0, 1.48, .16), (0, 2.1, .22), 'neck')
M.E('b', (0, .48, -.05), (.52, .42, .46), 'root'); M.E('b', (0, .82, .05), (.48, .44, .44), 'spine'); M.E('b', (0, 1.18, .08), (.36, .28, .32), 'chest')
M.E('b', (0, .7, .25), (.4, .38, .32), 'spine')  # gros ventre
M.T('b', [(0, 1.3, .1), (0, 1.5, .16)], [.26, .26], 'neck'); M.E('b', HC, HR, 'head')
M.E('b', (0, 1.6, .5), (.22, .14, .14), 'head')  # museau
for sd, n in ((-1, 'L'), (1, 'R')):
    M.E('b', (sd * .16, 1.62, .46), (.16, .13, .12), 'head')  # bajoues
    M.E('b', (sd * .2, 1.86, .44), (.13, .06, .07), 'head', rot=(0, 0, sd * -12))  # arcades lourdes
    hp = (sd * .3, .4, 0); kn = (sd * .44, .3, .38); an = (sd * .38, .08, .1); to = (sd * .4, .05, .52)
    b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n); b('foot' + n, an, to, 'leg2' + n)
    M.E('b', (sd * .38, .3, .12), (.24, .26, .36), 'leg1' + n)  # cuisse repliée
    M.E('b', (sd * .4, .07, .4), (.13, .07, .2), 'foot' + n)
    for q in range(3): M.E('b', (sd * .4 + (q - 1) * .06, .05, .58), (.04, .04, .045), 'foot' + n)
    sh = (sd * .34, 1.2, .1)
    if sd < 0: el = (sd * .44, .92, .3); ha = (sd * .12, .82, .52)  # main gauche sur le ventre
    else: el = (sd * .56, .95, .3); ha = (sd * .6, .78, .58)  # main droite sur la canne
    b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
    M.Mu('b', sh, el, .12, .13, 'arm1' + n); M.T('b', [el, ha], [.1, .08], 'arm2' + n); M.E('b', ha, (.09, .08, .1), 'arm2' + n)
    for q in range(3): M.E('b', (ha[0] + sd * (q - 1) * .045, ha[1] - .02, ha[2] + .07), (.035, .035, .04), 'arm2' + n)
tp = [(0, .2, -.45), (.3, .08, -.6), (.6, .06, -.45), (.75, .06, -.15), (.72, .08, .15)]
M.chain('tail', tp, 'root'); M.T('b', tp, [.1, .09, .08, .07, .06], ['tail1', 'tail2', 'tail3', 'tail4'])
for sd in (-1, 1):  # joues touffues + sourcils broussailleux
    for q in range(3): tuftC(M, 'b', tuple(onE(HC, HR, sd * (58 + q * 10), -22 + q * 8, -.03)[0]), (sd * .9, -.3 + q * .1, .0), .16, .06, 'head')
ea = ears(M, HC, HR, 38, 40, .3, .13, tip=(.06, 0, -.05))
for q in range(6): tuftC(M, 'b', (0 + (q - 2.5) * .06, .5, -.48), (0, -.2, -1), .1, .05, 'root')
WH = lin('#f4f0e6'); GR = lin('#9a9ca4'); GR2 = lin('#6a6c74')
def pc(x, y, z, v):
    c = WH
    if y > HC[1] + .12 and abs(x) > .06: c = mix(c, GR, .85)
    if y > .9 and y < 1.45 and z < 0: c = mix(c, GR, .8)
    if z < -.2 and y < .7: c = mix(c, GR2, .5)
    if x > .3 and z < .2 and y < .2: c = mix(c, GR, .8)
    if x > .6: c = mix(c, GR2, .6)
    c = mix(c, [q * .93 for q in c], nz(x, y, z, 3) * .5 + .5)
    return c
M.body('b', pc, voxel=.013, smooth=10, target=13000)
for sd, (p, t) in zip((-1, 1), ea):
    o = ellN('ein%d' % sd, p.lerp(t, .38) + V((0, 0, .04)), (.06, .1, .02), V((sd * .25, .1, 1)), up=tuple((t - p).normalized())); M.X(o, 'ein', lin('#ffaab8'), 'ear1' + ('L' if sd < 0 else 'R'))
# yeux : gauche ouvert (paupière lourde), droit plissé (abîmé)
M.eye(HC, HR, 28, 10, (.085, .085, .05), sink=.3, lid=.3, lidcol=lin('#9a9ca4'), only=-1)
M.arc('closed', HC, (HR[0] * 1.02, HR[1] * 1.02, HR[2] * 1.02), 16, 40, 12, 8, .014, 'mouth', (.15, .05, .06), bulge=-4)  # trait de l'œil droit (côté +x masqué)
M.X(ellN('nose', (0, 1.68, .64), (.06, .04, .035), V((0, .3, 1))), 'nose', lin('#e87890'), 'head')
for sd in (-1, 1):  # grosse moustache blanche en mèches + sourcils
    for q in range(4):
        p0 = V((sd * .05, 1.6 - q * .015, .62)); M.X(skin('mu%d%d' % (sd, q), [tuple(p0), tuple(p0 + V((sd * .18, -.04 - q * .02, -.02))), tuple(p0 + V((sd * .32, -.12 - q * .04, -.1)))], [.035, .028, .006], sub=1), 'fur', lin('#ffffff'), 'head')
    for q in range(3):
        p0 = V((sd * (.1 + q * .06), 1.92, .5 - q * .04)); M.X(skin('br%d%d' % (sd, q), [tuple(p0), tuple(p0 + V((sd * .1, .06, -.02))), tuple(p0 + V((sd * .18, .04, -.08)))], [.03, .022, .005], sub=1), 'fur', lin('#e8e8ee'), 'head')
    for q in range(3):
        p, nn = onE((0, 1.6, .5), (.22, .14, .14), sd * 50, 10 - q * 9, 0); M.X(skin('wh%d%d' % (sd, q), [tuple(p), tuple(p + V((sd * .25, .02 - q * .04, -.03))), tuple(p + V((sd * .45, -.02 - q * .08, -.08)))], [.005, .004, .002], sub=1), 'whisk', lin('#ffffff'), 'head')
M.X(cone('tooth', (-.07, 1.47, .6), (-.08, 1.6, .67), .026, bend=(0, 0, .02)), 'tooth', lin('#f2e6a0'), 'head')  # LA dent qui remonte
M.smile((0, 1.6, .5), (.22, .14, .14), w=30, pitch=-58, curve=-4, rad=.012)
# canne en branche
cane = skin('cane', [(.62, .02, .62), (.6, .5, .6), (.62, .85, .6), (.55, 1.0, .58)], [.035, .032, .03, .028], sub=1)
tw = skin('twig', [(.61, .6, .6), (.72, .7, .62)], [.015, .008], sub=1); lv = leaf('canelf', (.72, .7, .62), (1, .5, 0), (0, 1, 0), .12, .05)
M.X(join([cane, tw], 'cane'), 'wood', lambda x, y, z, v: mix(lin('#6a4428'), lin('#4a2a18'), .5 + .5 * math.sin(y * 40)), 'root'); M.X(lv, 'leaf', leaf_col(), 'root')
# écharpe de lierre + couronne de feuilles fanées
SC = [tor('scarf', (0, 1.38, .12), .3, .06, (0, 1, .1))]
for q in range(10):
    a = q / 10 * 2 * math.pi; SC.append(leaf('ivy%d' % q, (math.cos(a) * .33, 1.36 + math.sin(q * 1.7) * .03, .12 + math.sin(a) * .3), (math.cos(a), -.5, math.sin(a)), (0, 1, 0), .14, .07))
M.X(join(SC, 'scarf'), 'leaf', leaf_col('#3a8a30', '#1e5a20'), 'chest')
CR = []
for q in range(9):
    a = q / 9 * 2 * math.pi; base = (math.cos(a) * .3, 2.02 + math.sin(a * 2) * .01, .18 + math.sin(a) * .3); CR.append(leaf('cr%d' % q, base, (math.cos(a) * .4, 1, math.sin(a) * .4), (math.cos(a), 0, math.sin(a)), .2, .07, curl=.25))
fl = ellN('flower', (.2, 2.08, .42), (.05, .05, .03), V((.3, .5, 1))); CR.append(fl)
M.X(join(CR, 'crown'), 'leaf', leaf_col('#a8a040', '#7a6a28'), 'head')
def idle(t, pb):
    idle_gen(dict(head=4, tail=8, arm=2, ear=6, breath=.03))(t, pb); rot(pb, 'arm2R', x=0)
M.finish(idle, attack_gen('roar'))
