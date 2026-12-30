# MONSTROS CONTAMINÉS : copie du vrai monstro (même corps, mêmes animations) légèrement modifiée par les Brouilleurs :
# couleurs ternies vers le violet sombre, taches et veines toxiques vertes, cristaux verts qui sortent du dos et de la tête.
import bpy, bmesh, sys, math, random
from mathutils import Vector as V, noise
SRC = {66: 13, 67: 14, 68: 44, 69: 45, 70: 29, 71: 30, 72: 40, 73: 41, 74: 50}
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
