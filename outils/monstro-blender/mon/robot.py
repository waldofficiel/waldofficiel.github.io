# 44 ROBOTEK (écran-visage, antenne, voyants, rivets), 45 ROBOMAX (sur chenilles, foreuse), 68 TOXIBOT (baril rouillé qui fuit)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def rbox(name, c, s, r=.06):  # boîte arrondie
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.active_object; o.name = name; o.scale = (s[0], s[2], s[1]); o.location = G(*c); apply_tr(o)
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = r; bv.segments = 4; bv.limit_method = 'NONE'; apply_all(o)
    for p in o.data.polygons: p.use_smooth = True
    return o
def screen_face(M, c, w, h, bone, col=(.6, 1, .9)):
    M.X(rbox('screen', c, (w, h, .03), .04), 'screen', lin('#0a1a24'), bone)
    for sd in (-1, 1): M.X(ellN('px%d' % sd, (c[0] + sd * w * .22, c[1] + h * .08, c[2] + .02), (w * .1, h * .17, .01), V((0, 0, 1))), 'glow', col, bone)
    M.X(skin('smile', [(c[0] - w * .14, c[1] - h * .15, c[2] + .02), (c[0], c[1] - h * .25, c[2] + .02), (c[0] + w * .14, c[1] - h * .15, c[2] + .02)], [.012, .012, .012], sub=1), 'glow', col, bone)
def rob(st):
    M = Mon(st, seed=st); b = M.bone; big = st == 45
    ST = lin('#c8d0dc'); ST2 = lin('#7a8496'); BL = lin('#3a8ae8'); YE = lin('#ffc830')
    if not big:
        b('root', (0, .4, 0), (0, .75, 0)); b('chest', (0, .75, 0), (0, 1.0, 0), 'root'); b('head', (0, 1.0, 0), (0, 1.5, .02), 'chest')
        M.X(rbox('torso', (0, .65, 0), (.6, .55, .45), .1), 'steel', lambda x, y, z, v: mix(ST2, ST, sstep(.4, .9, y)) if abs(y - .55) > .04 else BL, 'chest')
        M.X(rbox('head', (0, 1.18, .02), (.62, .44, .45), .12), 'steel', ST, 'head'); screen_face(M, (0, 1.18, .25), .46, .3, 'head')
        for sd, n in ((-1, 'L'), (1, 'R')):
            sh = (sd * .33, .78, 0); ha = (sd * .5, .45, .12); b('arm1' + n, sh, ha, 'chest')
            M.X(skin('arm%d' % sd, [sh, ha], [.06, .05], sub=1), 'steel', ST2, 'arm1' + n); M.X(ellN('claw%d' % sd, ha, (.08, .08, .08), V((0, -1, 0))), 'steel', ST, 'arm1' + n)
            b('foot' + n, (sd * .16, .38, 0), (sd * .18, .05, .1), 'root'); M.X(skin('leg%d' % sd, [(sd * .16, .4, 0), (sd * .17, .1, .02)], [.06, .05], sub=1), 'steel', ST2, 'foot' + n)
            M.X(rbox('ft%d' % sd, (sd * .18, .06, .08), (.18, .1, .26), .04), 'steel', BL, 'foot' + n)
        M.X(skin('ant', [(0, 1.4, 0), (0, 1.62, -.02)], [.015, .012], sub=1), 'steel', ST2, 'head'); M.X(ellN('antb', (0, 1.65, -.02), (.04, .04, .04), V((0, 1, 0))), 'glow', lin('#ff4a4a'), 'head')
        for q in range(3): M.X(ellN('led%d' % q, (-.12 + q * .12, .7, .23), (.03, .03, .01), V((0, 0, 1))), 'glow', [lin('#ff4a4a'), YE, lin('#4aff7a')][q], 'chest')
        M.done_objs = []
    else:
        b('root', (0, .5, 0), (0, 1.0, 0)); b('chest', (0, 1.0, 0), (0, 1.5, 0), 'root'); b('head', (0, 1.5, 0), (0, 2.1, .05), 'chest')
        M.X(rbox('torso', (0, 1.15, 0), (.95, .75, .7), .15), 'steel', lambda x, y, z, v: mix(ST2, ST, sstep(.8, 1.4, y)) if abs(y - 1.0) > .04 else YE, 'chest')
        M.X(rbox('head', (0, 1.78, .03), (.7, .5, .5), .14), 'steel', ST, 'head'); screen_face(M, (0, 1.78, .29), .52, .32, 'head')
        M.X(rbox('hips', (0, .62, 0), (.6, .25, .5), .08), 'steel', ST2, 'root')
        for sd in (-1, 1):
            M.X(rbox('track%d' % sd, (sd * .45, .3, 0), (.28, .5, 1.1), .2), 'rubber', lambda x, y, z, v: lin('#2a2a30') if int((z + 2) * 14) % 2 else lin('#4a4a52'), 'root')
            for q in range(3): M.X(tor('wh%d%d' % (sd, q), (sd * .6, .3, -.35 + q * .35), .14, .04, (1, 0, 0)), 'steel', YE, 'root')
        for sd, n in ((-1, 'L'), (1, 'R')):
            sh = (sd * .55, 1.35, 0); el = (sd * .78, 1.05, .2); ha = (sd * .72, .85, .5); b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
            M.X(ellN('sh%d' % sd, sh, (.18, .18, .18), V((1, 0, 0))), 'steel', YE, 'arm1' + n); M.X(skin('ua%d' % sd, [sh, el], [.1, .09], sub=1), 'steel', ST2, 'arm1' + n)
            M.X(skin('fa%d' % sd, [el, ha], [.1, .09], sub=1), 'steel', ST2, 'arm2' + n)
            if sd > 0: M.X(cone('drill', ha, tuple(V(ha) + V((0, -.05, .55))), .16), 'steel', lambda x, y, z, v: mix(ST, ST2, .5 + .5 * math.sin(z * 50 + math.atan2(x - .72, y - .85) * 3)), 'arm2' + n, smooth=False)
            else: M.X(ellN('claw', ha, (.16, .12, .16), V((0, 0, 1))), 'steel', ST, 'arm2' + n)
        M.X(skin('ant', [(.2, 2.0, 0), (.22, 2.3, -.05)], [.02, .015], sub=1), 'steel', ST2, 'head'); M.X(ellN('antb', (.22, 2.33, -.05), (.05, .05, .05), V((0, 1, 0))), 'glow', lin('#ff4a4a'), 'head')
        for q in range(4): M.X(ellN('rv%d' % q, (-.36 + q * .24, 1.45, .36), (.03, .03, .015), V((0, 0, 1))), 'steel', ST2, 'chest')
    M.finish(idle_gen(dict(head=5, arm=6, bob=.0, breath=.01)), attack_gen('punch'))
def toxi():
    M = Mon(68, seed=68); b = M.bone
    b('root', (0, .1, 0), (0, .6, 0)); b('chest', (0, .6, 0), (0, 1.1, 0), 'root'); b('head', (0, 1.1, 0), (0, 1.5, 0), 'chest')
    bar = lathe('barrel', [(.001, 0), (.4, 0), (.45, .05), (.48, .4), (.5, .6), (.48, .8), (.45, 1.15), (.4, 1.2), (.001, 1.2)], c=(0, .05, 0), seg=32)
    def bc(x, y, z, v):
        c = lin('#6a8a3a') if nz(x, y, z, 6) > -.3 else lin('#8a5a2a')  # rouille
        if abs(y - .35) < .04 or abs(y - .9) < .04: c = lin('#4a5a2a')
        if z > .3 and abs(y - .35) < .1 and abs(x) < .14: c = lin('#ffd030') if (int((x + y) * 25) % 2) else lin('#1a1a1a')
        return c
    M.X(bar, 'steel', bc, 'chest'); M.done_objs = [bar]
    eyeS(M, (0, .85, 0), 24, 14, (.075, .06, .04), sink=-.1, lid=.3, lidcol=lin('#4a5a2a'), tilt=-12)
    arcS(M, 'mouth', (0, .85, 0), -20, 20, -28, -28, .012, 'mouth', (.6, 1, .3))
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .46, .7, 0); el = (sd * .72, .55, .1); ha = (sd * .7, .3, .2); b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
        M.X(skin('pipe%d' % sd, [sh, el, ha], [.06, .055, .05], sub=1), 'steel', lin('#5a5a62'), 'arm2' + n); M.X(ellN('cl%d' % sd, ha, (.08, .07, .08), V((0, -1, 0))), 'steel', lin('#7a7a84'), 'arm2' + n)
        b('foot' + n, (sd * .2, .08, 0), (sd * .22, .02, .2), 'root'); M.X(ellN('ft%d' % sd, (sd * .22, .05, .12), (.12, .06, .16), V((0, 1, 0))), 'steel', lin('#5a5a62'), 'foot' + n)
    DR = [ellN('dr%d' % q, (math.cos(q * 2.3) * .47, .3 + q * .22, math.sin(q * 2.3) * .45), (.05, .09, .05), V((0, 1, 0))) for q in range(4)] + [ellN('pud', (.1, .02, .15), (.6, .5, .02), V((0, 1, 0)))]
    M.X(join(DR, 'ooze'), 'toxic', lin('#a0ff40'), 'root')
    M.X(lathe('lid', [(.001, .05), (.42, .04), (.44, 0)], c=(0, 1.24, 0)), 'steel', lin('#4a5a2a'), 'head')
    M.finish(idle_gen(dict(head=4, arm=8, breath=.015)), attack_gen('punch'))
rob(44); rob(45); toxi()
