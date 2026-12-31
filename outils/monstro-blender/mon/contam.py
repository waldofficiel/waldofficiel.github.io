# MONSTROS CONTAMINÉS : copie du vrai monstro (même corps, mêmes animations) légèrement modifiée par les Brouilleurs :
# couleurs ternies vers le violet sombre, taches et veines toxiques vertes, cristaux verts qui sortent du dos et de la tête.
import bpy, bmesh, sys, math, random
from mathutils import Vector as V, noise
SRC = {94: 13, 95: 14, 96: 44, 97: 45, 98: 29, 99: 30, 100: 40, 101: 41, 102: 50, 103: 58}
OUT = '/home/claude/mm/site/monstro/models/'
def lum(c): return c[0] * .3 + c[1] * .59 + c[2] * .11
def toxcol(c, p, seed):
    l = lum(c); r = [c[i] * .5 + l * .5 for i in range(3)]          # moins saturé
    r = [r[0] * .48 + .02, r[1] * .36 + .01, r[2] * .55 + .05]          # vers le violet sombre
    q = p * 3.2 + V((seed, seed * .7, 0))
    n = noise.noise(q); v = abs(noise.noise(p * 3.5 + V((0, seed, 3))))
    if n > .4: k = min(1, (n - .4) * 6); r = [r[0] * (1 - k) + .22 * k, r[1] * (1 - k) + .9 * k, r[2] * (1 - k) + .05 * k]   # taches toxiques
    elif v < .028: r = [r[0] * .4 + .2, r[1] * .4 + .55, r[2] * .4 + .05]                     # veines
    return r
def islands(me, mats):
    # groupes de faces connectées des matières demandées -> liste de listes d'indices de sommets
    names = [m.name for m in me.materials]; idx = set(i for i, n in enumerate(names) if any(n.startswith(k) for k in mats))
    polys = [p for p in me.polygons if p.material_index in idx]; par = {}
    def f(a):
        while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
        return a
    for p in polys:
        vs = list(p.vertices)
        for v in vs[1:]: par[f(vs[0])] = f(v)
    g = {}
    for p in polys:
        for v in p.vertices: g.setdefault(f(v), set()).add(v)
    return [sorted(x) for x in g.values()]
def cen(me, mw, vs): return sum((mw @ me.vertices[i].co for i in vs), V()) / len(vs)
def angry(o, dst):
    me = o.data; mw = o.matrix_world; inv = mw.inverted()
    eyes = []
    for mi, m in enumerate(me.materials):
        if m.name.startswith('eye'):
            vs = sorted(set(v for p in me.polygons if p.material_index == mi for v in p.vertices))
            if len(vs) > 6: eyes.append(vs)
    robot = not eyes
    if robot:
        gl = [x for x in islands(me, ['glow', 'screen']) if len(x) > 6]
        ys = [cen(me, mw, x).y for x in gl]; front = min(ys) if ys else 0
        gl = [x for x in gl if cen(me, mw, x).y < front + .12]
        gl.sort(key=lambda x: -cen(me, mw, x).z)
        eyes = [x for x in gl if abs(cen(me, mw, x).x) > .02][:2]
    if len(eyes) < 1:
        print('PAS DYEUX', dst)
        P = [mw @ v.co for v in me.vertices]; z1 = max(p.z for p in P); z0 = min(p.z for p in P); W = max(p.x for p in P) - min(p.x for p in P)
        fr = [p for p in P if p.z > z0 + (z1 - z0) * .65]; ymin = min(p.y for p in fr)
        mid = V((0, ymin, z0 + (z1 - z0) * .78)); E = []; rad = [W * .08]; mouths = []
    else:
        E = [(cen(me, mw, x), x) for x in eyes]
        mid = sum((c for c, _ in E), V()) / len(E)
        rad = [max((mw @ me.vertices[i].co - c).length for i in x) for c, x in E]
    # bouche retournée (sourire -> grimace)
    mouths = [x for x in islands(me, ['mouth'])] if E else []
    if robot:
        gl = [x for x in islands(me, ['glow']) if len(x) > 6 and x not in eyes]
        gl = [x for x in gl if cen(me, mw, x).z < mid.z - .01 and abs(cen(me, mw, x).x - mid.x) < .2 and cen(me, mw, x).y < mid.y + .1]
        mouths = gl[:1]
    for x in mouths:
        c = cen(me, mw, x)
        for i in x:
            p = mw @ me.vertices[i].co; p.z = c.z - (p.z - c.z); me.vertices[i].co = inv @ p
    # sourcils froncés (bout intérieur vers le bas) + bord de paupière en colère
    bm = bmesh.new(); bm.from_mesh(me)
    dm = bpy.data.materials.new('brow'); me.materials.append(dm); bi = len(me.materials) - 1
    hm = bpy.data.materials.new('horn'); me.materials.append(hm); hi = len(me.materials) - 1
    added = []
    for (c, x), r in zip(E, rad):
        sd = 1 if c.x > mid.x else -1
        if len(E) == 1: sd = 1
        out = (c - V((mid.x, mid.y + .3, mid.z))).normalized(); out = V((out.x * .4, -1, out.z * .3)).normalized()
        up = V((0, 0, 1)); side = up.cross(out).normalized()
        L, T, D = r * 1.25, r * .32, r * .35
        a = math.radians(28) * (sd if side.x > 0 else -sd)
        ax = side * math.cos(a) + up * math.sin(a); ay = up * math.cos(a) - side * math.sin(a)
        ctr = c + up * r * .78 + out * r * .45
        vs = []
        for dx in (-1, 1):
            for dy in (-1, 1):
                for dz in (0, 1): vs.append(bm.verts.new(inv @ (ctr + ax * dx * L + ay * dy * T + out * dz * D)))
        q = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3), (0, 4, 5, 1), (2, 3, 7, 6)]
        for fc in q:
            try: f = bm.faces.new([vs[k] for k in fc]); f.material_index = bi
            except Exception: pass
        added.append((vs, x[0]))
    # cornes sur le dessus de la tête
    bm.verts.ensure_lookup_table()
    ed = ((E[0][0] - E[-1][0]).length if E else 0) or rad[0] * 3
    body_v = [v for v in me.vertices if (V(((mw @ v.co).x, 0, 0)) - V((mid.x, 0, 0))).length < ed * 1.2 and (mw @ v.co).z > mid.z and abs((mw @ v.co).y - mid.y) < max(ed * 1.5, (1.2 if robot else .5)) and len(v.groups)]
    has_hat = any(m.name.startswith('hat') for m in me.materials)   # un chapeau sur la tête : pas de cornes (elles le traverseraient)
    for sd in (() if has_hat else (-1, 1)):
        tx = mid.x + sd * max(ed * .55, rad[0] * 1.4)
        cand = [v for v in body_v if abs((mw @ v.co).x - tx) < ed * .2]
        if not cand: continue
        top = max(cand, key=lambda v: (mw @ v.co).z); p = mw @ top.co
        if robot: p = p + V((0, .06, 0))
        L = max(ed * .9, rad[0] * 2.2); r0 = L * .22
        dirs = [V((sd * .25, .15, 1)).normalized(), V((sd * .7, .35, .7)).normalized()]
        pts = [p - V((0, 0, r0 * .5)), p + dirs[0] * L * .55, p + dirs[0] * L * .55 + dirs[1] * L * .5]
        rings = []
        for k, (pp, rr) in enumerate(zip(pts, [r0, r0 * .55, 0])):
            d = (pts[min(k + 1, 2)] - pts[max(k - 1, 0)]).normalized(); t1 = d.cross(V((1, 0, 0))).normalized(); t2 = d.cross(t1)
            if rr == 0: rings.append([bm.verts.new(inv @ pp)]); continue
            rings.append([bm.verts.new(inv @ (pp + (t1 * math.cos(j / 6 * math.tau) + t2 * math.sin(j / 6 * math.tau)) * rr)) for j in range(6)])
        for k in range(2):
            A, B = rings[k], rings[k + 1]
            for j in range(6):
                if len(B) == 1: f = bm.faces.new((A[j], A[(j + 1) % 6], B[0]))
                else: f = bm.faces.new((A[j], A[(j + 1) % 6], B[(j + 1) % 6], B[j]))
                f.material_index = hi
        added.append(([v for rg in rings for v in rg], top.index))
    bm.to_mesh(me); bm.free()
    n0 = len(me.vertices) - sum(len(a[0]) for a in added); k = n0
    ca = me.color_attributes.get('Color')
    for vs, src in added:
        n = len(vs)
        for j in range(n):
            for g in me.vertices[src].groups: o.vertex_groups[g.group].add([k + j], g.weight, 'REPLACE')
        k += n
    print('MECHANT', dst, 'yeux', len(E), 'bouche', len(mouths), 'robot', robot)
def run(dst):
    src = SRC[dst]; random.seed(dst)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=OUT + '%d.glb' % src)
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and not o.data.materials: bpy.data.objects.remove(o)
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in meshes:
        me = o.data; ca = me.color_attributes.get('Color')
        if not ca: continue
        mw = o.matrix_world
        if ca.domain == 'CORNER':
            for li, lp in enumerate(me.loops):
                c = ca.data[li].color; p = mw @ me.vertices[lp.vertex_index].co; nc = toxcol(c, p, dst); ca.data[li].color = (nc[0], nc[1], nc[2], c[3])
        else:
            for vi, v in enumerate(me.vertices):
                c = ca.data[vi].color; nc = toxcol(c, mw @ v.co, dst); ca.data[vi].color = (nc[0], nc[1], nc[2], c[3])
    # visage MÉCHANT + cornes (le « truc en plus »)
    body = max(meshes, key=lambda o: len(o.data.vertices)); angry(body, dst)
    # cristaux toxiques sur le plus gros maillage
    body = max(meshes, key=lambda o: len(o.data.vertices)); me = body.data; mw = body.matrix_world
    zs = [(mw @ v.co).z for v in me.vertices]; z0, z1 = min(zs), max(zs); H = z1 - z0
    cand = []; bodyv = set()
    from collections import Counter
    mc = Counter(pl.material_index for pl in me.polygons); bi = mc.most_common(1)[0][0]
    for pl in me.polygons:
        if pl.material_index == bi: bodyv.update(pl.vertices)
    for v in me.vertices:
        n = (mw.to_3x3() @ v.normal).normalized(); p = mw @ v.co
        if v.index in bodyv and ((n.y > .35 and n.z > -.1) or n.z > .75) and (p.z - z0) > H * .4 and len(v.groups): cand.append((v.index, p, n))
    random.shuffle(cand); pick = []
    for c in cand:
        if all((c[1] - q[1]).length > H * .12 for q in pick): pick.append(c)
        if len(pick) >= 6: break
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    mat = bpy.data.materials.new('toxg'); me.materials.append(mat); mi = len(me.materials) - 1
    dl = me.vertices  # pour les poids
    inv = mw.inverted(); newv = []
    for (vi, p, n) in pick:
        d = (n + V((random.uniform(-.3, .3), random.uniform(0, .3), 0))).normalized(); L = H * random.uniform(.09, .15); r = L * .28
        t1 = d.cross(V((0, 0, 1)) if abs(d.z) < .9 else V((1, 0, 0))).normalized(); t2 = d.cross(t1)
        base = p - d * r * .6; ring = []
        for k in range(5):
            a = k / 5 * math.tau; ring.append(bm.verts.new(inv @ (base + (t1 * math.cos(a) + t2 * math.sin(a)) * r)))
        tip = bm.verts.new(inv @ (base + d * L)); vs = ring + [tip]
        for k in range(5):
            f = bm.faces.new((ring[k], ring[(k + 1) % 5], tip)); f.material_index = mi
        newv.append((vs, vi))
    bm.to_mesh(me); bm.free()
    # couleur + poids des cristaux (copiés du sommet du corps dessous)
    ca = me.color_attributes.get('Color')
    nv0 = len(me.vertices) - 6 * len(newv); allnew = set(range(nv0, len(me.vertices)))
    if ca.domain == 'CORNER':
        for li, lp in enumerate(me.loops):
            if lp.vertex_index in allnew: ca.data[li].color = (.35, 1.0, .12, 1)
    else:
        for i in allnew: ca.data[i].color = (.35, 1.0, .12, 1)
    k = nv0
    for (vs, vi) in newv:
        for j in range(6):
            for g in me.vertices[vi].groups: body.vertex_groups[g.group].add([k + j], g.weight, 'REPLACE')
        k += 6
    for o in list(bpy.data.objects):
        if o.type not in ('MESH', 'ARMATURE'): bpy.data.objects.remove(o)
    for o in bpy.context.scene.objects: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=OUT + '%d.glb' % dst, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS', export_skins=True, export_yup=True,
        export_apply=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_normals=True, export_texcoords=False, export_materials='EXPORT', export_force_sampling=True, export_optimize_animation_size=True, export_anim_single_armature=True)
    print('CONT', dst, 'from', src, 'crystals', len(newv))
for d in [int(a) for a in sys.argv[1:]] or sorted(SRC): run(d)
