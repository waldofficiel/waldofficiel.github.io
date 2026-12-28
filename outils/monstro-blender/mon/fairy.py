# 31 LUTINOU (esprit-graine à chapeau-gland + pissenlit), 32 FÉERIX (fée papillon-lune de la forêt : bois fleuris, ailes à ocelles, traîne de feuilles)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def wingpanel(name, sd, root, span, h, col0, col1, oc=None, nu=16, nv=12, up=True):
    vs = []; cs = []; fs = []
    for i in range(nu + 1):
        for j in range(nv + 1):
            u = i / nu; v_ = j / nv; ang = math.radians((60 if up else -15) - v_ * (80 if up else 70)); r = u * span * (.7 + .3 * math.sin(v_ * math.pi))
            x = sd * (root[0] + math.cos(ang) * r); y = root[1] + math.sin(ang) * r * h; z = root[2] - u * u * .15
            vs.append(G(x, y, z)); c = mix(col0, col1, u)
            if oc and abs(u - .62) < .13 and abs(v_ - .5) < .2: c = oc if abs(u - .62) > .05 or abs(v_ - .5) > .07 else lin('#1a1020')
            if u > .93: c = mix(c, lin('#ffffff'), .5)
            cs.append(c)
    for i in range(nu):
        for j in range(nv): a = i * (nv + 1) + j; fs.append((a, a + nv + 1, a + nv + 2, a + 1))
    o = mesh_obj(name, vs, fs); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .01; so.offset = 0; apply_all(o)
    ca = o.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT'); n0 = len(cs)
    for k in range(len(o.data.vertices)): c = cs[k % n0]; ca.data[k].color = (c[0], c[1], c[2], 1)
    return o
def lutin():
    M = Mon(31, seed=31); b = M.bone
    b('root', (0, .3, 0), (0, .6, 0)); b('chest', (0, .6, 0), (0, .8, .02), 'root'); b('head', (0, .8, .02), (0, 1.4, .05), 'chest'); HC = (0, 1.0, .05); HR = (.34, .32, .32)
    M.E('b', (0, .5, 0), (.26, .3, .24), 'root'); M.E('b', HC, HR, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .2, .66, .03); ha = (sd * .42, .52, .18); b('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.07, .05], 'arm1' + n); M.E('b', ha, (.05, .05, .05), 'arm1' + n)
        b('foot' + n, (sd * .12, .25, 0), (sd * .14, .04, .12), 'root'); M.T('b', [(sd * .12, .3, 0), (sd * .14, .06, .06)], [.08, .06], 'foot' + n); M.E('b', (sd * .14, .05, .1), (.07, .05, .1), 'foot' + n)
    CR = lin('#f4e0b0'); GR = lin('#8ad060')
    M.body('b', lambda x, y, z, v: mix(lin('#c8e090'), CR, sstep(.4, .9, y)), voxel=.011, smooth=8, target=7000)
    eyeS(M, HC, 28, 2, (.09, .1, .05), sink=.3)
    arcS(M, 'm1', HC, -14, 0, -18, -24, .01, 'mouth', (.2, .05, .08)); arcS(M, 'm2', HC, 0, 14, -24, -18, .01, 'mouth', (.2, .05, .08))
    for sd in (-1, 1): p, nn = surf(M, HC, sd * 48, -14); M.X(ellN('bl%d' % sd, p, (.06, .04, .012), nn), 'blush', lin('#ffaab8'), 'head')
    cap = lathe('cap', [(.001, .2), (.12, .19), (.26, .14), (.36, .06), (.38, 0), (.34, -.04), (.001, -.03)], c=(0, 1.2, .02))
    def capc(x, y, z, v):
        return mix(lin('#8a5a2a'), lin('#6a3a1a'), .5 + .5 * math.sin(x * 60) * math.sin(z * 60))
    M.X(cap, 'hat', capc, 'head'); M.X(skin('stalk', [(0, 1.4, .02), (.05, 1.5, -.02)], [.03, .02], sub=1), 'wood', lin('#6a3a1a'), 'head')
    dd = [skin('dst', [(.42, .52, .18), (.45, 1.1, .2)], [.012, .01], sub=1), ellN('dball', (.45, 1.2, .2), (.12, .12, .12), V((0, 1, 0)))]
    M.X(join(dd, 'dand'), 'dand', lambda x, y, z, v: lin('#ffffff') if y > 1.1 else GR, 'arm1R')
    SD = []
    for q in range(16):
        a = q * 2.4; e = 1 - 2 * (q + .5) / 16; r_ = math.sqrt(1 - e * e); n = V((math.cos(a) * r_, e, math.sin(a) * r_)); p = V((.45, 1.2, .2)) + n * .12
        SD.append(skin('sd%d' % q, [tuple(p), tuple(p + n * .06)], [.004, .002], sub=1))
    M.X(join(SD, 'seeds'), 'dand', lin('#ffffff'), 'arm1R')
    M.finish(idle_gen(dict(head=6, arm=8, bob=.05)), attack_gen('lunge', .7))
def feer():
    M = Mon(32, seed=32); b = M.bone
    b('root', (0, .9, 0), (0, 1.2, 0)); b('chest', (0, 1.2, 0), (0, 1.45, .03), 'root'); b('neck', (0, 1.45, .03), (0, 1.6, .05), 'chest'); HC = (0, 1.8, .06); HR = (.26, .26, .25); b('head', (0, 1.6, .05), (0, 2.1, .06), 'neck')
    M.E('b', (0, 1.25, 0), (.17, .26, .14), 'chest'); M.E('b', (0, 1.0, -.02), (.16, .14, .13), 'root'); M.T('b', [(0, 1.4, .02), (0, 1.62, .05)], [.07, .07], 'neck'); M.E('b', HC, HR, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .16, 1.38, .02); el = (sd * .34, 1.15, .1); ha = (sd * .32, 1.0, .25)
        b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n); M.T('b', [sh, el, ha], [.05, .04, .035], ['arm1' + n, 'arm2' + n])
    # robe de feuilles en traîne (cône évasé fait de feuilles) + jambes fines
    for sd, n in ((-1, 'L'), (1, 'R')):
        b('leg1' + n, (sd * .08, .95, 0), (sd * .1, .1, .05), 'root'); M.T('b', [(sd * .08, .95, 0), (sd * .1, .45, .02), (sd * .1, .08, .05)], [.05, .04, .03], 'leg1' + n)
    for q in range(14):
        a = q / 14 * 6.283; p = (math.cos(a) * .14, 1.5, math.sin(a) * .12 + .02); tuftC(M, 'b', p, (math.cos(a) * .7, -.3, math.sin(a) * .7), .14, .06, 'chest')
    M.body('b', lambda x, y, z, v: (mix(lin('#b8a8e8'), lin('#d8ccff'), sstep(1.2, 1.9, y)) if y < 1.43 or y > 1.58 else lin('#fffaf0')), voxel=.01, smooth=8, target=9000)
    eyeS(M, HC, 30, 4, (.075, .085, .05), sink=.3)
    arcS(M, 'mouth', HC, -12, 12, -22, -22, .008, 'mouth', (.2, .05, .1))
    for sd in (-1, 1): p, nn = surf(M, HC, sd * 46, -12); M.X(ellN('bl%d' % sd, p, (.05, .035, .01), nn), 'blush', lin('#ff9ac8'), 'head')
    LV = []
    for q in range(22):
        a = q / 22 * 6.283; y = 1.05 - (q % 3) * .25; r_ = .18 + (1.05 - y) * .4
        LV.append(leaf('dr%d' % q, (math.cos(a) * .15, 1.1, math.sin(a) * .13), (math.cos(a) * r_, y - 1.15, math.sin(a) * r_ - .1), (math.cos(a), 0, math.sin(a)), .55 + (q % 3) * .15, .14))
    XW(M, join(LV, 'dress'), 'leaf', leaf_col('#78c858', '#3a8a3a'), ['root', 'leg1L', 'leg1R'], .2)
    AN = []
    for sd in (-1, 1):
        base = V((sd * .14, 2.0, .0)); AN.append(skin('ant%d' % sd, [tuple(base), tuple(base + V((sd * .15, .25, -.05))), tuple(base + V((sd * .32, .38, -.08)))], [.025, .02, .012], sub=1))
        AN.append(skin('antb%d' % sd, [tuple(base + V((sd * .15, .25, -.05))), tuple(base + V((sd * .05, .42, -.1)))], [.016, .01], sub=1))
        for q in range(3): AN.append(ellN('fl%d%d' % (sd, q), base + V((sd * (.12 + q * .1), .22 + q * .08, -.05)), (.04, .04, .015), V((0, 1, .2))))
    M.X(join(AN, 'antl'), 'antler', lambda x, y, z, v: lin('#ff9ac8') if y > 2.15 and (abs(x) > .2) else lin('#c8a878'), 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        M.bone('wing1' + n, (sd * .1, 1.35, -.1), (sd * .9, 1.9, -.2), 'chest'); M.bone('wing2' + n, (sd * .1, 1.25, -.12), (sd * .7, .9, -.2), 'chest')
        XW(M, wingpanel('wu%d' % sd, sd, (.08, 1.35, -.12), .95, 1.0, lin('#d8f4ff'), lin('#a8e0d0'), oc=lin('#ffd060')), 'membW', None, ['wing1' + n], .3)
        XW(M, wingpanel('wl%d' % sd, sd, (.08, 1.25, -.14), .7, .8, lin('#d8f4ff'), lin('#b8f0c0'), oc=None, up=False), 'membW', None, ['wing2' + n], .3)
    MS = [lathe('ms%d' % q, [(.001, .06), (.06, .05), (.07, .02), (.02, 0), (.02, -.05), (.001, -.05)], c=(math.cos(q * 2.1) * .5, .05, math.sin(q * 2.1) * .4 - .1), seg=12) for q in range(3)]
    M.X(join(MS, 'shroom'), 'glow', lin('#80f0ff'), 'root')
    def idle(t, pb):
        idle_gen(dict(head=6, arm=6, bob=.06))(t, pb)
        for sd, sg in (('L', 1), ('R', -1)): rot(pb, 'wing1' + sd, y=sg * 20 * S(t * 2)); rot(pb, 'wing2' + sd, y=sg * 16 * S(t * 2 - .05))
    M.finish(idle, attack_gen('lunge', .7))
lutin(); feer()
