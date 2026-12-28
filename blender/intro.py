# כיפת הפתיחה: אבנים מעוגלות שמתאימות לכיפה, עם הצללה (AO) אפויה בתוך הצבע.
# הרצה:  blender -b -P blender/intro.py     יוצר: assets/3d/intro.glb, assets/3d/shadow.png
import bpy, bmesh, math, os
from mathutils import Vector

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', '3d')
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

R, THICK, BASE, GAP = 4.0, 0.62, 0.4, 0.09
ROWS, TOP = 7, math.radians(80)


def point(r, lat, lon):
    return Vector((math.cos(lat) * math.cos(lon) * r, math.cos(lat) * math.sin(lon) * r, BASE + math.sin(lat) * r))


def stone(name, la0, la1, lo0, lo1):
    """אבן אחת: חתך של קליפת כדור, מפולח, עם פינות מעוגלות."""
    bm = bmesh.new()
    nu, nv = 3, 2
    grid = {}
    for k, r in enumerate((R - THICK / 2, R + THICK / 2)):
        for i in range(nu + 1):
            for j in range(nv + 1):
                grid[k, i, j] = bm.verts.new(point(r, la0 + (la1 - la0) * j / nv, lo0 + (lo1 - lo0) * i / nu))
    f = bm.faces.new
    for i in range(nu):
        for j in range(nv):
            f([grid[1, i, j], grid[1, i + 1, j], grid[1, i + 1, j + 1], grid[1, i, j + 1]])
            f([grid[0, i, j], grid[0, i, j + 1], grid[0, i + 1, j + 1], grid[0, i + 1, j]])
        f([grid[0, i, 0], grid[0, i + 1, 0], grid[1, i + 1, 0], grid[1, i, 0]])
        f([grid[0, i, nv], grid[1, i, nv], grid[1, i + 1, nv], grid[0, i + 1, nv]])
    for j in range(nv):
        f([grid[0, 0, j], grid[1, 0, j], grid[1, 0, j + 1], grid[0, 0, j + 1]])
        f([grid[0, nu, j], grid[0, nu, j + 1], grid[1, nu, j + 1], grid[1, nu, j]])
    bm.normal_update()
    center = sum((v.co for v in bm.verts), Vector()) / len(bm.verts)
    for v in bm.verts:
        v.co -= center
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.location = center
    scene.collection.objects.link(ob)
    bev = ob.modifiers.new('bevel', 'BEVEL')
    bev.width, bev.segments, bev.limit_method, bev.angle_limit = 0.11, 3, 'ANGLE', math.radians(35)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.modifier_apply(modifier='bevel')
    bpy.ops.object.shade_auto_smooth(angle=math.radians(50))
    ob.select_set(False)
    return ob


stones = []
for row in range(ROWS):
    la0, la1 = TOP * row / ROWS, TOP * (row + 1) / ROWS
    mid = (la0 + la1) / 2
    n = max(5, round(2 * math.pi * R * math.cos(mid) / 1.12))
    gap_lat, gap_lon = GAP / R / 2, GAP / (R * math.cos(mid)) / 2
    for k in range(n):
        lo0 = 2 * math.pi * k / n + row * 0.35
        hot = (row * 7 + k) % 23 == 0
        stones.append(stone(f"{'hot' if hot else 'ice'}_{len(stones):03d}",
                            la0 + gap_lat, la1 - gap_lat, lo0 + gap_lon, lo0 + 2 * math.pi / n - gap_lon))

bpy.ops.mesh.primitive_plane_add(size=16, location=(0, 0, 0))
ground = bpy.context.object
ground.name = 'ground'

scene.render.engine = 'CYCLES'
scene.cycles.samples = 48
world = bpy.data.worlds.new('w')
scene.world = world
world.light_settings.distance = 1.6


def select_only(obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]


# הצללה לתוך צבעי הקודקודים של כל אבן
mat = bpy.data.materials.new('stone')
mat.use_nodes = True
for o in stones:
    o.data.materials.clear()
    o.data.materials.append(mat)
    a = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    o.data.color_attributes.active_color = a
select_only(stones)
bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
for o in stones:
    for d in o.data.color_attributes['Color'].data:
        v = 0.42 + 0.58 * min(1.0, d.color[0] * 1.15)
        d.color = (v, v, v, 1)

# צל מגע רך על הקרקע, כתמונה
img = bpy.data.images.new('shadow', 256, 256)
gm = bpy.data.materials.new('g')
gm.use_nodes = True
node = gm.node_tree.nodes.new('ShaderNodeTexImage')
node.image = img
gm.node_tree.nodes.active = node
ground.data.materials.append(gm)
world.light_settings.distance = 4.5
select_only([ground])
bpy.ops.object.bake(type='AO', target='IMAGE_TEXTURES', margin=2)
img.filepath_raw = os.path.join(OUT, 'shadow.png')
img.file_format = 'PNG'
img.save()

select_only(stones)
for o in stones:
    o.data.materials.clear()
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'intro.glb'), export_format='GLB', use_selection=True,
                          export_materials='NONE', export_texcoords=False, export_vertex_color='ACTIVE',
                          export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True)
print('STONES', len(stones), 'GLB', os.path.getsize(os.path.join(OUT, 'intro.glb')))
