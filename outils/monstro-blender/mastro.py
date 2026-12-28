import sys; sys.path.insert(0, '/home/claude/mm/blend')
from lib import *
reset()
P = []
# ---- torse massif
P += [ell('chest', (0, 1.42, .04), (.5, .36, .38)), ell('belly', (0, 1.13, .08), (.4, .33, .35)), ell('pelvis', (0, .9, 0), (.37, .25, .32)),
      ell('back', (0, 1.5, -.12), (.42, .3, .26))]
for s in (-1, 1):
    P += [ell('pec%d' % s, (s * .21, 1.5, .28), (.23, .15, .13), (0, s * 14, 0)), ell('delt%d' % s, (s * .53, 1.56, 0), (.2, .19, .21)),
          mus('trap%d' % s, (0, 1.78, .02), (s * .42, 1.62, -.03), .13, .1), mus('lat%d' % s, (s * .4, 1.45, -.1), (s * .28, 1.05, -.05), .14, .12),
          ell('oblq%d' % s, (s * .3, 1.08, .12), (.14, .2, .2)), ell('glute%d' % s, (s * .18, .86, -.2), (.2, .2, .17))]
    # bras
    P += [skin('arm%d' % s, [(s * .53, 1.55, 0), (s * .72, 1.22, .08), (s * .78, .95, .22)], [.15, .12, .1]),
          mus('bic%d' % s, (s * .6, 1.46, .09), (s * .7, 1.27, .13), .12, .11), mus('tri%d' % s, (s * .6, 1.46, -.07), (s * .73, 1.25, -.02), .115, .1),
          mus('fore%d' % s, (s * .74, 1.2, .1), (s * .79, 1.0, .2), .125, .11), ell('palm%d' % s, (s * .8, .9, .27), (.1, .09, .12))]
    for k, dx in enumerate((-.06, 0, .06)):
        P.append(skin('fg%d%d' % (s, k), [(s * .8 + dx, .9, .32), (s * .8 + dx * 1.2, .85, .41), (s * .8 + dx * 1.3, .79, .46)], [.045, .038, .03]))
    # jambes
    P += [skin('leg%d' % s, [(s * .27, .86, 0), (s * .36, .55, .16), (s * .33, .22, -.06), (s * .33, .1, .06)], [.25, .17, .1, .1]),
          mus('quad%d' % s, (s * .3, .9, .06), (s * .37, .58, .17), .22, .21), mus('ham%d' % s, (s * .28, .88, -.1), (s * .35, .56, .03), .2, .18),
          mus('calf%d' % s, (s * .36, .5, .05), (s * .34, .28, -.05), .14, .13), ell('foot%d' % s, (s * .33, .08, .1), (.16, .085, .22))]
    for k, dx in enumerate((-.08, 0, .08)):
        P.append(skin('toe%d%d' % (s, k), [(s * .33 + dx, .07, .22), (s * .33 + dx * 1.25, .05, .33)], [.055, .04]))
    # bras des ailes (soudés au dos)
    P.append(skin('warm%d' % s, [(s * .24, 1.58, -.26), (s * .7, 1.95, -.42), (s * 1.08, 1.78, -.38)], [.1, .065, .05]))
# cou, tête de dragon
P += [skin('neck', [(0, 1.6, .1), (0, 1.82, .24), (0, 1.97, .36)], [.27, .21, .18]), ell('skull', (0, 2.06, .38), (.23, .2, .25)),
      mus('snout', (0, 2.03, .5), (0, 1.99, .86), .15, .12), ell('nose', (0, 2.02, .86), (.11, .075, .08)), ell('crest', (0, 2.18, .3), (.12, .08, .2)),
      mus('jaw', (0, 1.9, .42), (0, 1.86, .8), .13, .075), ell('chin', (0, 1.85, .72), (.09, .06, .1))]
for s in (-1, 1):
    P += [mus('brow%d' % s, (s * .06, 2.18, .62), (s * .25, 2.16, .38), .065, .055), ell('cheek%d' % s, (s * .19, 1.97, .4), (.12, .11, .15)), ell('jowl%d' % s, (s * .14, 1.88, .5), (.08, .07, .14))]
# queue + plaques du ventre (petites bosses)
P.append(skin('tail', [(0, .92, -.22), (0, .72, -.65), (0, .52, -1.0), (0, .36, -1.32), (0, .3, -1.58), (0, .32, -1.74)], [.3, .24, .17, .11, .065, .025]))
for i in range(6):
    y = 1.4 - i * .1; P.append(ell('plate%d' % i, (0, y, .33 + .05 * math.sin(i / 5 * math.pi) - (i > 3) * (i - 3) * .03), (.25 - abs(i - 2.5) * .02, .05, .07)))
body = fuse(P, 'body', voxel=.011, smooth=8, target=30000)
DARK = lin('#2d1b42'); DARK2 = lin('#1c1030'); RED = lin('#a0182f'); GROOVE = lin('#4a0816'); TOP = lin('#4a2e6a')
def bodycol(x, y, z, v):
    c = mix(DARK2, DARK, sstep(.2, 1.6, y)); c = mix(c, TOP, sstep(1.7, 2.1, y) * .5)
    front = z > .2 and abs(x) < .27 and .9 < y < 1.48
    if front:
        k = sstep(.29, .22, abs(x)) * sstep(.2, .3, z); g = abs(math.sin((1.45 - y) / .1 * math.pi)); c = mix(c, mix(GROOVE, mix(RED, lin('#c8304a'), sstep(.2, .32, z) * .5), sstep(.03, .14, g)), k)
    if z > .55 and y > 1.9: c = mix(c, TOP, .35)
    return c
paint(body, bodycol); mat(body, 'body')
# ---- cornes, griffes, épines, cœur
EXTRA = []
for s in (-1, 1):
    h = cone('horn%d' % s, (s * .15, 2.2, .32), (s * .42, 2.5, -.2), .075, bend=(s * .07, .12, 0)); EXTRA.append((h, 'gold'))
    h2 = cone('horn2%d' % s, (s * .23, 2.08, .26), (s * .44, 2.1, -.06), .045, bend=(0, -.03, 0)); EXTRA.append((h2, 'gold'))
    for k, dx in enumerate((-.06, 0, .06)):
        EXTRA.append((cone('cl%d%d' % (s, k), (s * .8 + dx * 1.3, .8, .45), (s * .8 + dx * 1.4, .7, .52), .032, bend=(0, -.03, .02)), 'claw'))
    for k, dx in enumerate((-.08, 0, .08)):
        EXTRA.append((cone('tc%d%d' % (s, k), (s * .33 + dx * 1.25, .05, .36), (s * .33 + dx * 1.3, .02, .44), .04), 'claw'))
    for k in range(4): EXTRA.append((cone('tooth%d%d' % (s, k), (s * (.11 - k * .012), 1.95, .8 - k * .1), (s * (.11 - k * .012), 1.88 - (k == 0) * .03, .8 - k * .1), .022 + (k == 0) * .008), 'claw'))
    for k in range(3): EXTRA.append((cone('ltooth%d%d' % (s, k), (s * (.09 - k * .01), 1.9, .74 - k * .1), (s * (.09 - k * .01), 1.95, .74 - k * .1), .016), 'claw'))
    EXTRA.append((cone('shsp%d' % s, (s * .58, 1.68, -.02), (s * .72, 1.9, -.12), .07, bend=(s * .04, 0, 0)), 'gold'))
    EXTRA.append((cone('shsp2%d' % s, (s * .64, 1.6, .06), (s * .8, 1.72, 0), .05), 'gold'))
    bpy.ops.mesh.primitive_torus_add(major_radius=.115, minor_radius=.025, major_segments=40, minor_segments=10); br = bpy.context.active_object
    br.rotation_euler = (0, 0, 0); br.location = G(s * .775, 1.03, .18); br.rotation_euler = (math.radians(-25), 0, math.radians(s * 10)); apply_tr(br); EXTRA.append((br, 'gold'))
for i in range(11):
    t = i / 10; y = 1.86 - 1.5 * t; z = .2 - 1.85 * t ** 1.1 if t > 0 else .2
    pts = [(0, 1.92, .2), (0, 1.75, -.12), (0, 1.5, -.36), (0, 1.15, -.36), (0, .95, -.44), (0, .8, -.72), (0, .6, -1.02), (0, .44, -1.3), (0, .36, -1.52)]
for i, p in enumerate([(0, 1.86, .16), (0, 1.74, -.1), (0, 1.58, -.32), (0, 1.36, -.36), (0, 1.12, -.34), (0, .98, -.46), (0, .82, -.72), (0, .64, -1.0), (0, .48, -1.26), (0, .38, -1.5)]):
    L = .2 - i * .012; EXTRA.append((cone('sp%d' % i, p, (0, p[1] + L * .8, p[2] - L * .6), .07 - i * .004), 'gold'))
EXTRA.append((cone('tailblade', (0, .32, -1.7), (0, .3, -1.98), .07, bend=(0, .04, 0)), 'gold'))
core = ell('core', (0, 1.43, .39), (.11, .11, .06)); EXTRA.append((core, 'core'))
random.seed(7)
for k in range(9):
    a = k / 9 * 6.283 + .3; pts = []; p = V((math.cos(a) * .13, 1.43 + math.sin(a) * .13, .36)); d = V((math.cos(a), math.sin(a), -.15))
    for i in range(9):
        pts.append(tuple(p)); d = (d + V((random.uniform(-.5, .5), random.uniform(-.5, .5), -.08))).normalized(); p = p + d * .045
    cr = skin('crack%d' % k, pts, [.016 - i * .0013 for i in range(9)], sub=1); sw = cr.modifiers.new('sw', 'SHRINKWRAP'); sw.target = body; sw.wrap_mode = 'OUTSIDE_SURFACE'; sw.offset = .004; apply_all(cr); EXTRA.append((cr, 'core'))
bpy.ops.mesh.primitive_torus_add(major_radius=.12, minor_radius=.022, major_segments=48, minor_segments=12); ring = bpy.context.active_object
ring.rotation_euler = (math.pi / 2, 0, 0); ring.location = G(0, 1.43, .38); apply_tr(ring); EXTRA.append((ring, 'gold'))
for s in (-1, 1):
    e = ell('eye%d' % s, (s * .125, 2.11, .6), (.08, .055, .04), (0, s * 20, s * 14)); EXTRA.append((e, 'eyeL' if s < 0 else 'eyeR'))
# ---- ailes : doigts (os sombres) + membranes
WING = []
for s in (-1, 1):
    W = (s * 1.08, 1.78, -.38); tips = [(s * 1.62, 2.34, -.5), (s * 1.95, 1.74, -.48), (s * 1.74, 1.1, -.44), (s * 1.32, .82, -.4)]
    for k, t in enumerate(tips):
        mid = (W[0] + (t[0] - W[0]) * .5, W[1] + (t[1] - W[1]) * .5 + .05, W[2] + (t[2] - W[2]) * .5)
        WING.append((skin('fing%d%d' % (s, k), [W, mid, t], [.045, .03, .012]), 'wbone'))
        WING.append((cone('wcl%d%d' % (s, k), t, (t[0] + s * .05, t[1] + .07, t[2]), .02), 'gold'))
    m = wing_membrane('memb%d' % s, W, tips, ((s * .26, 1.6, -.3), (s * .3, 1.12, -.28)), (0, 0, -1), sag=.08, scal=.22)
    def mc(x, y, z, v, s=s, W=W, tips=tips):
        c = mix(lin('#5a0818'), lin('#d02040'), sstep(.2, 1.9, abs(x)))
        return c
    paint(m, mc); WING.append((m, 'memb'))
cols = {'gold': '#ffc23a', 'claw': '#efe4cc', 'core': '#ff2040', 'eyeL': '#ffffff', 'eyeR': '#ffffff', 'wbone': '#2a1a3a', 'memb': '#c01838'}
for o, k in EXTRA + WING:
    if k != 'memb': paint(o, lambda x, y, z, v, k=k: lin(cols[k]))
    mat(o, k)
# ---- squelette
R = Rig()
R.bone('root', (0, .9, 0), (0, 1.12, .02)); R.bone('spine', (0, 1.12, .02), (0, 1.42, .03), 'root', True); R.bone('chest', (0, 1.42, .03), (0, 1.62, .1), 'spine', True)
R.bone('neck', (0, 1.62, .1), (0, 1.94, .34), 'chest', True); R.bone('head', (0, 1.94, .34), (0, 2.0, .7), 'neck', True)
R.bone('tail1', (0, .92, -.22), (0, .72, -.65), 'root'); R.bone('tail2', (0, .72, -.65), (0, .52, -1.0), 'tail1', True); R.bone('tail3', (0, .52, -1.0), (0, .36, -1.32), 'tail2', True); R.bone('tail4', (0, .36, -1.32), (0, .3, -1.98), 'tail3', True)
for s, n in ((-1, 'L'), (1, 'R')):
    R.bone('arm' + n, (s * .53, 1.55, 0), (s * .72, 1.22, .08), 'chest'); R.bone('fore' + n, (s * .72, 1.22, .08), (s * .78, .95, .22), 'arm' + n, True); R.bone('hand' + n, (s * .78, .95, .22), (s * .8, .8, .46), 'fore' + n, True)
    R.bone('thigh' + n, (s * .27, .86, 0), (s * .36, .55, .16), 'root'); R.bone('shin' + n, (s * .36, .55, .16), (s * .33, .22, -.06), 'thigh' + n, True); R.bone('foot' + n, (s * .33, .22, -.06), (s * .33, .05, .4), 'shin' + n, True)
    R.bone('wup' + n, (s * .24, 1.58, -.26), (s * .7, 1.95, -.42), 'chest'); R.bone('wfo' + n, (s * .7, 1.95, -.42), (s * 1.08, 1.78, -.38), 'wup' + n, True)
    tips = [(s * 1.62, 2.34, -.5), (s * 1.95, 1.74, -.48), (s * 1.74, 1.1, -.44), (s * 1.32, .82, -.4)]
    for k, t in enumerate(tips): R.bone('wf%d' % k + n, (s * 1.08, 1.78, -.38), t, 'wfo' + n, True if k == 0 else False)
R.done()
ALL = [body] + [o for o, k in EXTRA + WING]
model = join(ALL, 'mastro')
def allow(p, n, v):
    if n.startswith('wf') or n.startswith('wfo'): return abs(p.x) > .75 or p.z < -.32 and abs(p.x) > .3
    if n.startswith('wup'): return p.z < -.1 and abs(p.x) > .2 and p.y > 1.3
    if (n.startswith('arm') or n.startswith('fore') or n.startswith('hand')) and p.z < -.25 and p.y > 1.5: return False
    return True
weights(model, R, sig=.06, allow=allow); skin_to(model, R)
# ---- animations
def idle(t, pb):
    pb['head'].rotation_euler.x = 0
    w = math.sin(t * 2 * math.pi); w2 = math.sin(t * 2 * math.pi + 1.2)
    pb['chest'].rotation_euler.x = math.radians(2 * w); pb['spine'].scale = (1 + .015 * w, 1, 1 + .015 * w)
    pb['head'].rotation_euler.x = math.radians(-3 * w2); pb['neck'].rotation_euler.z = math.radians(4 * math.sin(t * 2 * math.pi * 1))
    for i, n in enumerate(('tail1', 'tail2', 'tail3', 'tail4')): pb[n].rotation_euler.z = math.radians(7 * math.sin(t * 2 * math.pi - i * .8))
    for n, s in (('L', -1), ('R', 1)):
        pb['wup' + n].rotation_euler.y = math.radians(s * 10 * w); pb['wfo' + n].rotation_euler.y = math.radians(s * 8 * w2)
        pb['arm' + n].rotation_euler.x = math.radians(4 * w2)
def attack(t, pb):
    k = math.sin(min(1, t * 1.6) * math.pi) if t < .62 else 0; r = math.sin(t * math.pi)
    pb['chest'].rotation_euler.x = math.radians(-12 * r); pb['neck'].rotation_euler.x = math.radians(-18 * r); pb['head'].rotation_euler.x = math.radians(-14 * r)
    for n, s in (('L', -1), ('R', 1)):
        pb['arm' + n].rotation_euler.x = math.radians(-45 * r); pb['fore' + n].rotation_euler.x = math.radians(-30 * r)
        pb['wup' + n].rotation_euler.y = math.radians(s * 30 * r); pb['wfo' + n].rotation_euler.y = math.radians(s * 20 * r)
    for i, n in enumerate(('tail1', 'tail2', 'tail3', 'tail4')): pb[n].rotation_euler.x = math.radians(12 * r)
anim(R, 'idle', 60, idle); anim(R, 'attack', 30, attack)
export('/home/claude/mm/site/monstro/models/58.glb')
print('VERTS', len(model.data.vertices))
