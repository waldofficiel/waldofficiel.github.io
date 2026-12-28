# 1 PIXOU : bébé suricate de feu (grosse tête, masque sombre autour des yeux, petite flamme sur la tête)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
M = Mon(1, seed=1)
b = M.bone; b('root', (0, .5, 0), (0, .82, .0)); b('spine', (0, .82, 0), (0, 1.05, .03), 'root'); b('chest', (0, 1.05, .03), (0, 1.22, .05), 'spine')
b('neck', (0, 1.22, .05), (0, 1.32, .07), 'chest'); b('head', (0, 1.32, .07), (0, 1.85, .12), 'neck')
HC = (0, 1.56, .1); HR = (.37, .34, .33)
M.E('b', (0, .52, -.02), (.33, .31, .3), 'root'); M.E('b', (0, .82, .02), (.29, .33, .26), 'spine'); M.E('b', (0, 1.08, .04), (.23, .2, .21), 'chest')
M.T('b', [(0, 1.15, .04), (0, 1.32, .07)], [.17, .19], 'neck')
M.E('b', HC, HR, 'head'); M.E('b', (0, 1.47, .37), (.15, .12, .14), 'head'); M.E('b', (0, 1.6, .3), (.2, .14, .14), 'head')
for sd, n in ((-1, 'L'), (1, 'R')):
    M.E('b', (sd * .17, 1.46, .28), (.13, .11, .11), 'head')  # joues
    b('ear1' + n, (sd * .3, 1.62, .02), (sd * .38, 1.68, -.0), 'head'); M.E('b', (sd * .33, 1.64, .02), (.09, .1, .055), 'ear1' + n, rot=(0, 0, sd * 20))
    sh = (sd * .2, 1.12, .08); el = (sd * .29, .95, .24); ha = (sd * .15, .9, .36)
    b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
    M.T('b', [sh, el], [.095, .072], 'arm1' + n); M.T('b', [el, ha], [.072, .06], 'arm2' + n); M.E('b', ha, (.07, .06, .065), 'arm2' + n)
    for k in range(3): M.E('b', (ha[0] + sd * (k - 1) * .035, ha[1] - .04, ha[2] + .04), (.025, .03, .025), 'arm2' + n)
    hp = (sd * .17, .5, 0); kn = (sd * .22, .38, .22); an = (sd * .2, .09, .15); to = (sd * .2, .04, .4)
    b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n); b('foot' + n, an, to, 'leg2' + n)
    M.E('b', (sd * .2, .4, .08), (.17, .2, .24), 'leg1' + n); M.T('b', [kn, an], [.09, .07], 'leg2' + n); M.E('b', (sd * .2, .05, .26), (.1, .055, .16), 'foot' + n)
    for k in range(3): M.E('b', (sd * .2 + (k - 1) * .045, .035, .4), (.03, .03, .035), 'foot' + n)
tp = [(0, .42, -.22), (0, .22, -.5), (0, .09, -.78), (0, .06, -1.05)]
M.chain('tail', tp, 'root'); M.T('b', tp, [.08, .06, .045, .03], ['tail1', 'tail2', 'tail3'])
EYE = {}
for sd in (-1, 1): EYE[sd] = onE(HC, HR, sd * 27, 8)[0]
SAND = lin('#e8bd7c'); CRE = lin('#fbe7c0'); DK = lin('#4a2a18'); BR = lin('#a8703c'); PINK = lin('#ff9aa0')
def pc(x, y, z, v):
    c = mix(SAND, BR, sstep(.1, -.3, z) * sstep(.6, 1.3, y) * .55)  # dos un peu plus foncé
    c = mix(c, CRE, sstep(-.05, .22, z) * sstep(1.3, .4, y) * sstep(.26, .02, abs(x)) * .9)  # ventre
    for sd in (-1, 1):
        d = (V((x, y, z)) - EYE[sd]).length; c = mix(c, DK, sstep(.17, .11, d))  # masque « lunettes »
        if abs(x - sd * .2) < .1 and abs(y - 1.42) < .05 and z > .3: c = mix(c, PINK, .4 * sstep(.1, .02, abs(x - sd * .2)))
    if abs(x) > .28 and y > 1.55: c = mix(c, DK, sstep(.28, .36, abs(x)) * .8)  # oreilles
    if z < -.85: c = mix(c, DK, sstep(-.85, -1.0, z))  # bout de queue
    if y < .1 and z > .15: c = mix(c, BR, .5)
    c = mix(c, [q * .94 for q in c], nz(x, y, z, 3) * .5 + .5)
    return c
for sd in (-1, 1):
    tuftC(M, 'b', (sd * .3, 1.45, .2), (sd * .8, -.2, .3), .14, .05, 'head')
    tuftC(M, 'b', (sd * .26, 1.4, .14), (sd * .9, -.4, .1), .12, .045, 'head')
for k in range(4): tuftC(M, 'b', ((k - 1.5) * .05, 1.13, .2), (0, -.6, .8), .1, .04, 'chest')
M.body('b', pc, voxel=.013, smooth=10, target=10000)
M.eye(HC, HR, 27, 8, (.085, .1, .06), sink=.5)
M.X(ellN('nose', onE(HC, HR, 0, -15, 0)[0] * 0 + V((0, 1.5, .5)), (.05, .035, .035), V((0, .2, 1))), 'nose', lin('#2a1810'), 'head')
M.smile((0, 1.46, .37), (.15, .12, .14), w=30, pitch=-35, curve=8, rad=.01)
# petite flamme sur la tête (lueur)
FL = [flame('f0', (0, 1.8, .08), .42, .12, lean=(0, 0, -.12)), flame('f1', (-.09, 1.8, .06), .26, .08, lean=(-.08, 0, -.06)), flame('f2', (.09, 1.8, .06), .28, .08, lean=(.09, 0, -.06))]
M.X(join(FL, 'flame'), 'flame', fire_col(1.82, 2.2), 'head')
M.finish(idle_gen(dict(head=6, tail=14, arm=5, ear=10)), attack_gen('lunge'))
