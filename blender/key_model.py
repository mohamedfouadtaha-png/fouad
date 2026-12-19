"""
Parametric key model for Blender (units: millimeters).

How to use:
  1. Open Blender -> Scripting tab -> New -> paste this file -> Run Script.
  2. Replace the values in the MEASUREMENTS section with real caliper readings.
  3. Export: File -> Export -> STL (scale 1.0, the scene is set to mm).

Axes: X = along the blade (shoulder at x=0, tip at x=BLADE_LENGTH),
      Y = blade height (cuts on the top edge), Z = thickness.
"""
import math
import bmesh
import bpy

# ===================== MEASUREMENTS (mm) =====================
# All values below are ESTIMATES from photos. Measure the real key.
BLADE_LENGTH = 27.0      # shoulder (where the bow ends) -> tip
BLADE_HEIGHT = 8.0       # bottom edge -> top of the highest cut peak
THICKNESS = 2.0          # blade thickness
NECK = 3.0               # gap between the bow circle and the shoulder
SHOULDER_STOP = 1.0      # how much the shoulder stop sticks above the blade

BOW_DIAMETER = 24.0
HOLE_DIAMETER = 5.0
HOLE_OFFSET = 6.0        # hole center distance from the bow center (away from blade)

# Bitting (the cuts). Position of each cut is measured from the shoulder.
FIRST_CUT = 5.0          # shoulder -> center of the first cut
CUT_SPACING = 4.0        # center-to-center distance between cuts
CUT_DEPTHS = [1.6, 0.6, 1.2, 0.8, 1.4]   # depth of each cut from the top edge
CUT_ANGLE = 90.0         # included angle of each V cut (degrees)
CUT_FLAT = 0.6           # width of the flat bottom of each cut

# Tip shape
TIP_TOP = 2.5            # how far back from the tip the top slope starts
TIP_BOTTOM = 1.5         # how far back from the tip the bottom slope starts
TIP_POINT_Y = 3.5        # height of the tip point above the bottom edge

# Grooves (warding) along the blade: (center_y, width, depth, side)
# side = +1 front face, -1 back face
GROOVES = [
    (4.0, 1.2, 0.6, +1),
    (2.0, 1.0, 0.5, -1),
]
# =============================================================


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    us = bpy.context.scene.unit_settings
    us.system = "METRIC"
    us.scale_length = 0.001
    us.length_unit = "MILLIMETERS"


def top_edge_y(x):
    slope = 1.0 / math.tan(math.radians(CUT_ANGLE / 2))
    y = BLADE_HEIGHT
    for i, depth in enumerate(CUT_DEPTHS):
        xi = FIRST_CUT + i * CUT_SPACING
        dist = max(0.0, abs(x - xi) - CUT_FLAT / 2)
        y = min(y, BLADE_HEIGHT - depth + dist * slope)
    return y


def blade_profile():
    start_x = -NECK - 1.0  # overlap into the bow so the union is clean
    pts = [(start_x, 0.0), (BLADE_LENGTH - TIP_BOTTOM, 0.0), (BLADE_LENGTH, TIP_POINT_Y)]
    x_top_end = BLADE_LENGTH - TIP_TOP
    steps = int(x_top_end / 0.05)
    for s in range(steps, -1, -1):
        x = x_top_end * s / steps
        pts.append((x, top_edge_y(x)))
    pts.append((0.0, BLADE_HEIGHT + SHOULDER_STOP))
    pts.append((start_x, BLADE_HEIGHT + SHOULDER_STOP))
    return pts


def extrude_polygon(name, pts, thickness):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    verts = [bm.verts.new((x, y, 0.0)) for x, y in pts]
    face = bm.faces.new(verts)
    res = bmesh.ops.extrude_face_region(bm, geom=[face])
    top = [g for g in res["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, 0, thickness), verts=top)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    return obj


def apply_boolean(target, cutter, op):
    mod = target.modifiers.new(name="bool", type="BOOLEAN")
    mod.operation = op
    mod.solver = "EXACT"
    mod.object = cutter
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter, do_unlink=True)


def make_key():
    clear_scene()

    key = extrude_polygon("Key", blade_profile(), THICKNESS)

    r = BOW_DIAMETER / 2
    cx, cy = -NECK - r, BLADE_HEIGHT / 2
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=128, radius=r, depth=THICKNESS, location=(cx, cy, THICKNESS / 2))
    bow = bpy.context.active_object
    apply_boolean(key, bow, "UNION")

    bpy.ops.mesh.primitive_cylinder_add(
        vertices=64, radius=HOLE_DIAMETER / 2, depth=THICKNESS * 3,
        location=(cx - HOLE_OFFSET, cy, THICKNESS / 2))
    apply_boolean(key, bpy.context.active_object, "DIFFERENCE")

    for gy, gw, gd, side in GROOVES:
        z = THICKNESS if side > 0 else 0.0
        length = BLADE_LENGTH + 2.0
        bpy.ops.mesh.primitive_cube_add(size=1, location=(length / 2 - 0.5, gy, z))
        cutter = bpy.context.active_object
        cutter.scale = (length, gw, gd * 2)
        apply_boolean(key, cutter, "DIFFERENCE")

    bpy.ops.object.shade_flat()
    return key


make_key()
