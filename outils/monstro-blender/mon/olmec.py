# 88 PIEDRITO (petite tête olmèque qui marche), 89 OLMECARAPAX (tortue à carapace d'écailles hexagonales, tête olmèque), 90 TITANOLMEC (tête colossale sur jambes de montagne, poings de roche)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
ST = lin('#a89a84'); ST2 = lin('#786a58'); JADE = lin('#40b880'); MO = lin('#6aa040')
def olhead(M, HC, s, bone='head', g='b'):
    M.E(g, HC, (.5 * s, .55 * s, .45 * s), bone)
    M.E(g, (HC[0], HC[1] + .38 * s, HC[2] - .02 * s), (.54 * s, .2 * s, .48 * s), bone)  # casque
    M.T(g, [(HC[0] - .3 * s, HC[1] + .2 * s, HC[2] + .38 * s), (HC[0] + .3 * s, HC[1] + .2 * s, HC[2] + .38 * s)], [.07 * s, .07 * s], bone)  # bandeau
    M.E(g, (HC[0], HC[1] - .05 * s, HC[2] + .42 * s), (.14 * s, .12 * s, .1 * s), bone)  # nez large
    for sd in (-1, 1): M.E(g, (HC[0] + sd * .1 * s, HC[1] - .1 * s, HC[2] + .43 * s), (.08 * s, .07 * s, .07 * s), bone)
    M.E(g, (HC[0], HC[1] - .26 * s, HC[2] + .38 * s), (.22 * s, .07 * s, .08 * s), bone); M.E(g, (HC[0], HC[1] - .36 * s, HC[2] + .36 * s), (.19 * s, .07 * s, .08 * s), bone)  # lèvres
    for sd in (-1, 1): M.Mu(g, (HC[0] + sd * .06 * s, HC[1] + .12 * s, HC[2] + .42 * s), (HC[0] + sd * .3 * s, HC[1] + .1 * s, HC[2] + .3 * s), .05 * s, .045 * s, bone)  # arcades
def stc(x, y, z, v):
    c = mix(ST2, ST, .5 + .5 * nz(x, y, z, 5))
    if nz(x, y, z, 3) > .5 and y > 1.0: c = mix(c, MO, .7)
    return c
def face(M, HC, s, bone='head'):
    eyeS(M, HC, 26, 6, (.07 * s * 1.6, .055 * s * 1.6, .04 * s * 1.6), sink=.35, lid=.3, lidcol=ST2, bone=bone)
    for sd in (-1, 1):
        p, nn = surf(M, HC, sd * 72, 0); M.X(tor('ear%d' % sd, p + nn * .02, .1 * s, .035 * s, nn), 'jade', JADE, bone); M.X(ellN('earc%d' % sd, p + nn * .03, (.05 * s,) * 2 + (.02 * s,), nn), 'jade', lin('#2a8a60'), bone)
    arcS(M, 'mouth', (HC[0], HC[1] - .31 * s, HC[2]), -14, 14, 0, 0, .012 * s, 'mouth', (.2, .12, .1), bone=bone)
def pied():
    M = Mon(88, seed=88); b = M.bone; HC = (0, .8, 0); s = 1.0
    b('root', (0, .3, 0), (0, .6, 0)); b('head', (0, .6, 0), (0, 1.4, 0), 'root')
    olhead(M, HC, s)
    for sd, n in ((-1, 'L'), (1, 'R')):
        hp = (sd * .2, .4, 0); an = (sd * .24, .06, .05); b('leg1' + n, hp, an, 'root'); M.T('b', [hp, an], [.1, .09], 'leg1' + n); M.E('b', (sd * .24, .06, .12), (.12, .07, .16), 'leg1' + n)
    M.body('b', stc, voxel=.012, smooth=6, target=9000); face(M, HC, s)
    M.finish(idle_gen(dict(head=3, breath=.01, bob=.03)), attack_gen('lunge', .6))
def cara():
    M = Mon(89, seed=89); b = M.bone; s = .75; HC = (0, .75, .95)
    b('root', (0, .55, -.3), (0, .6, .3)); b('chest', (0, .6, .3), (0, .65, .55), 'root'); b('neck', (0, .65, .55), (0, .7, .7), 'chest'); b('head', (0, .7, .7), (0, 1.0, 1.0), 'neck')
    M.E('b', (0, .45, 0), (.7, .3, .75), 'root'); olhead(M, HC, s)
    for sd, n in ((-1, 'L'), (1, 'R')):
        for fz, fn in ((.45, 'f'), (-.5, 'h')):
            M.bone(fn + 'leg1' + n, (sd * .5, .4, fz), (sd * .62, .0, fz), 'chest' if fn == 'f' else 'root'); M.T('b', [(sd * .5, .4, fz), (sd * .62, .08, fz)], [.18, .17], fn + 'leg1' + n); M.E('b', (sd * .62, .07, fz + .05), (.19, .08, .2), fn + 'leg1' + n)
    M.body('b', stc, voxel=.013, smooth=6, target=10000)
    sh = lathe('shell', [(.001, .62), (.45, .58), (.75, .35), (.85, .08), (.82, 0), (.001, 0)], c=(0, .5, -.05), sz=1.05)
    def shc(x, y, z, v):
        hx = x * 5; hz = z * 5 + (int(hx) % 2) * .5; d = min(abs(hx % 1 - .5), abs(hz % 1 - .5)); c = mix(lin('#5a6a4a'), lin('#8a9a6a'), sstep(.0, .3, d))
        if d < .06: c = lin('#3a4a2a')
        return c
    M.X(sh, 'shell', shc, 'root'); face(M, HC, s)
    M.finish(idle_gen(dict(head=3, breath=.01)), attack_gen('lunge', .6))
def titan():
    M = Mon(90, seed=90); b = M.bone; s = 1.7; HC = (0, 2.0, .1)
    b('root', (0, .9, 0), (0, 1.3, 0)); b('chest', (0, 1.3, 0), (0, 1.6, 0), 'root'); b('head', (0, 1.6, 0), (0, 3.0, .1), 'chest')
    olhead(M, HC, s, bone='head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        hp = (sd * .45, 1.1, 0); kn = (sd * .6, .6, .1); an = (sd * .58, .12, 0); b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n)
        sh = (sd * .85, 1.9, 0); el = (sd * 1.25, 1.4, .2); ha = (sd * 1.2, .9, .45); b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
    M.body('b', stc, voxel=.016, smooth=6, target=10000)
    for sd, n in ((-1, 'L'), (1, 'R')):
        for nm, c, r, bn in (('th', (sd * .52, .85, .05), (.3, .38, .3), 'leg1'), ('sh', (sd * .6, .35, .05), (.28, .32, .28), 'leg2'), ('ft', (sd * .6, .1, .15), (.32, .12, .38), 'leg2'),
                             ('ua', (sd * 1.05, 1.65, .1), (.26, .3, .26), 'arm1'), ('fa', (sd * 1.22, 1.15, .32), (.24, .28, .24), 'arm2'), ('fi', (sd * 1.2, .85, .48), (.32, .3, .32), 'arm2')):
            M.X(rock(nm + str(sd), c, r, seed=hash(nm) % 50 + sd, sub=2, rough=.12), 'stone', stc, bn + n, smooth=False)
    face(M, HC, s)
    M.finish(idle_gen(dict(head=2, arm=4, breath=.008)), attack_gen('punch'))
pied(); cara(); titan()
