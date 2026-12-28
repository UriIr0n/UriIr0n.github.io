# הצורות של שאר התחנות, באותה שפה של כיפת הפתיחה: אבנים מעוגלות עם הצללה (AO) אפויה.
# הרצה:  blender -b -P blender/world.py     יוצר: assets/3d/world.glb
# כל הקואורדינטות כאן הן של three.js (x ימינה, y למעלה, z אל הצופה).
import bpy, bmesh, math, os
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', '3d')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
V = lambda x, y, z: Vector((x, -z, y))


def finish(bm, bevel, segments=2):
    """רשת אחת -> אובייקט עם פינות מעוגלות."""
    me = bpy.data.meshes.new('p')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('p', me)
    scene.collection.objects.link(ob)
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    m = ob.modifiers.new('b', 'BEVEL')
    m.width, m.segments, m.limit_method, m.angle_limit = bevel, segments, 'ANGLE', math.radians(35)
    bpy.ops.object.modifier_apply(modifier='b')
    return ob


def hexa(corners, bevel, segments=2):
    """גוף בעל שש פאות: 4 פינות אחוריות ואחריהן 4 קדמיות, באותו סדר."""
    bm = bmesh.new()
    v = [bm.verts.new(V(*c)) for c in corners]
    for f in ((0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
        bm.faces.new([v[i] for i in f])
    return finish(bm, bevel, segments)


def box(x0, x1, y0, y1, z0, z1, bevel, segments=2):
    return hexa([(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
                 (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], bevel, segments)


def wedge(r0, r1, a0, a1, depth, bevel):
    p = lambda r, a, z: (math.cos(a) * r, math.sin(a) * r, z)
    h = depth / 2
    return hexa([p(r0, a0, -h), p(r1, a0, -h), p(r1, a1, -h), p(r0, a1, -h),
                 p(r0, a0, h), p(r1, a0, h), p(r1, a1, h), p(r0, a1, h)], bevel)


shapes = []


def shape(name, parts):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1:
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = o.data.name = name
    bpy.ops.object.shade_auto_smooth(angle=math.radians(50))
    shapes.append(o)
    return o


def frame(w, h, depth, rim, lip, bevel):
    """לוח עם מסגרת בולטת מסביב."""
    hw, hh, hd = w / 2, h / 2, depth / 2
    return [box(-hw, hw, -hh, hh, -hd, hd, bevel),
            box(-hw, hw, hh - rim, hh, hd * .5, hd + lip, bevel * .6), box(-hw, hw, -hh, -hh + rim, hd * .5, hd + lip, bevel * .6),
            box(-hw, -hw + rim, -hh + rim, hh - rim, hd * .5, hd + lip, bevel * .6), box(hw - rim, hw, -hh + rim, hh - rim, hd * .5, hd + lip, bevel * .6)]


# אריח לאייקונים: 2x2, האייקון (1.6) יושב בתוך המסגרת
shape('tile', frame(2, 2, .42, .16, .08, .08))
# מסך דשבורד, בדיוק סביב התמונה (2.98x1.84)
shape('screen', frame(3.24, 2.09, .16, .11, .05, .04))
# עמודות הניסיון: מגדל של אבנים, גבוה יותר בכל שלב
for i in range(6):
    h = .6 + i * .7
    n = i + 1
    step = h / n
    shape(f'col{i}', [box(-.72, .72, -h / 2 + k * step + .025, -h / 2 + (k + 1) * step - .025, -1.5, 1.5, .11) for k in range(n)])
# מדליה: טבעת אבנים קטנה
shape('medal', [wedge(.74, 1.3, k * math.tau / 12 + .025, (k + 1) * math.tau / 12 - .025, .5, .08) for k in range(12)])
# שער הקשר: טבעת אבנים גדולה, כמו הכניסה לאיגלו
shape('gate', [wedge(3.15, 4.05, k * math.tau / 24 + .012, (k + 1) * math.tau / 24 - .012, .9, .13) for k in range(24)])
# אבן כללית בגודל 1
shape('stone', [box(-.5, .5, -.5, .5, -.5, .5, .17, 3)])
# אבן מרכזית (המוקד של הסוכנים ושל הטכנולוגיות)
bm = bmesh.new()
bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
shape('gem', [finish(bm, .09)])
bm = bmesh.new()

scene.render.engine = 'CYCLES'
scene.cycles.samples = 48
world = bpy.data.worlds.new('w')
scene.world = world
world.light_settings.distance = .7
mat = bpy.data.materials.new('m')
mat.use_nodes = True
bpy.ops.object.select_all(action='DESELECT')
for k, o in enumerate(shapes):
    o.location = (k * 20, 0, 0)  # מרווחים, כדי שלא יטילו צל אחד על השני
    o.data.materials.clear()
    o.data.materials.append(mat)
    o.data.color_attributes.active_color = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    o.select_set(True)
bpy.context.view_layer.objects.active = shapes[0]
bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
for o in shapes:
    for d in o.data.color_attributes['Color'].data:
        v = .45 + .55 * min(1.0, d.color[0] * 1.15)
        d.color = (v, v, v, 1)
    o.location = (0, 0, 0)
    o.data.materials.clear()
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'world.glb'), export_format='GLB', use_selection=True,
                          export_materials='NONE', export_texcoords=False, export_vertex_color='ACTIVE',
                          export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True)
print('SHAPES', [(o.name, len(o.data.vertices)) for o in shapes], 'GLB', os.path.getsize(os.path.join(OUT, 'world.glb')))
