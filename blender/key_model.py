"""
Parametric model of the "LOCK" key (rectangular head, two grooves, dimples)
for Blender. Units: millimeters.

How to use:
  1. Blender -> Scripting tab -> New -> paste this file -> Run Script.
  2. Replace the values in MEASUREMENTS with caliper readings.
  3. Export: File -> Export -> STL (scale 1.0, the scene is in mm).

Axes: X = along the blade (shoulder at x=0, tip at x=BLADE_LENGTH,
      neck and head at negative X), Y = across the blade
      (bottom edge y=0, grooved top side y=BLADE_HEIGHT), Z = thickness
      (front face, the one with the grooves and "LOCK", at z=THICKNESS).
"""
import math
import bmesh
import bpy

# ===================== MEASUREMENTS (mm) =====================
# ESTIMATED from photos with a cloth tape (about +-1 mm). Measure the real key.
THICKNESS = 2.5

# Blade
BLADE_LENGTH = 30.0       # shoulder (where the neck steps down) -> tip
BLADE_HEIGHT = 10.0       # across the blade
TIP_CHAMFER_BOTTOM = 2.0  # 45 deg chamfer on the bottom corner of the tip
TIP_CHAMFER_TOP = 0.6     # small chamfer on the top corner of the tip

# Neck (wider than the blade, between blade and head)
NECK_LENGTH = 8.0
NECK_STEP_TOP = 1.5       # how much the neck sticks out above the blade
NECK_STEP_BOTTOM = 1.8    # how much the neck sticks out below the blade

# Head
HEAD_LENGTH = 19.5        # along the key axis
HEAD_WIDTH = 28.5         # across
HEAD_CORNER_RADIUS = 3.0
HEAD_OFFSET_Y = 0.5       # head center relative to blade center (+ = toward grooves)

# Rectangular hole in the head
HOLE_WIDTH = 9.0          # across
HOLE_LENGTH = 4.0         # along the key axis
HOLE_FROM_END = 2.7       # gap between the hole and the far end of the head
HOLE_CORNER_RADIUS = 0.6

# Grooves on the front face: (distance of center from top edge, width, depth)
GROOVES_FRONT = [
    (1.5, 1.2, 0.8),
    (4.4, 1.2, 0.8),
]
GROOVES_BACK = []         # same format, for the back face if it has grooves
GROOVE_END_X = -7.0       # where the grooves end (negative = into the neck)
GROOVE_POINT = 3.0        # length of the pointed groove end

# Dimples (the cuts) on the rib between the two grooves.
# Each: (distance from shoulder toward tip, depth). Depths are placeholders!
DIMPLES = [
    (5.4, 0.5),
    (9.2, 0.5),
    (14.2, 0.5),
    (18.8, 0.5),
    (22.9, 0.5),
]
DIMPLE_FROM_TOP = 3.0     # dimple center distance from the top edge
DIMPLE_DIAMETER = 1.5

# Engraved text on the head
ENGRAVE_TEXT = "LOCK"     # set to "" to skip
TEXT_SIZE = 6.0
TEXT_DEPTH = 0.3
# =============================================================


def setup_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    us = bpy.context.scene.unit_settings
    us.system = "METRIC"
    us.scale_length = 0.001
    us.length_unit = "MILLIMETERS"


def extrude_polygon(name, pts, z0, height):
    """Make a prism from a 2D polygon (counter-clockwise) between z0 and z0+height."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new((x, y, z0)) for x, y in pts])
    res = bmesh.ops.extrude_face_region(bm, geom=[face])
    top = [g for g in res["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, 0, height), verts=top)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    return obj


def rounded_rect(cx, cy, w, h, r, seg=12):
    """Counter-clockwise rounded rectangle; w along X, h along Y."""
    r = min(r, w / 2, h / 2)
    corners = [
        (cx + w / 2 - r, cy - h / 2 + r, -90),
        (cx + w / 2 - r, cy + h / 2 - r, 0),
        (cx - w / 2 + r, cy + h / 2 - r, 90),
        (cx - w / 2 + r, cy - h / 2 + r, 180),
    ]
    pts = []
    for ox, oy, a0 in corners:
        for i in range(seg + 1):
            a = math.radians(a0 + 90 * i / seg)
            pts.append((ox + r * math.cos(a), oy + r * math.sin(a)))
    return pts


def boolean(target, cutter, op):
    mod = target.modifiers.new(name="bool", type="BOOLEAN")
    mod.operation = op
    mod.solver = "EXACT"
    mod.object = cutter
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter, do_unlink=True)


def make_key():
    setup_scene()
    L, H, T = BLADE_LENGTH, BLADE_HEIGHT, THICKNESS
    head_x1 = -NECK_LENGTH                 # head edge touching the neck
    head_x0 = head_x1 - HEAD_LENGTH        # far end of the head
    head_cy = H / 2 + HEAD_OFFSET_Y

    # Blade + neck outline (overlaps 1 mm into the head for a clean union)
    body = extrude_polygon("Key", [
        (head_x1 - 1.0, -NECK_STEP_BOTTOM),
        (0.0, -NECK_STEP_BOTTOM),
        (0.0, 0.0),
        (L - TIP_CHAMFER_BOTTOM, 0.0),
        (L, TIP_CHAMFER_BOTTOM),
        (L, H - TIP_CHAMFER_TOP),
        (L - TIP_CHAMFER_TOP, H),
        (0.0, H),
        (0.0, H + NECK_STEP_TOP),
        (head_x1 - 1.0, H + NECK_STEP_TOP),
    ], 0.0, T)

    head = extrude_polygon("Head", rounded_rect(
        (head_x0 + head_x1) / 2, head_cy, HEAD_LENGTH, HEAD_WIDTH,
        HEAD_CORNER_RADIUS), 0.0, T)
    boolean(body, head, "UNION")

    hole_cx = head_x0 + HOLE_FROM_END + HOLE_LENGTH / 2
    hole = extrude_polygon("Hole", rounded_rect(
        hole_cx, head_cy, HOLE_LENGTH, HOLE_WIDTH, HOLE_CORNER_RADIUS), -1.0, T + 2.0)
    boolean(body, hole, "DIFFERENCE")

    # Grooves with a pointed end toward the head
    for grooves, front in ((GROOVES_FRONT, True), (GROOVES_BACK, False)):
        for from_top, w, d in grooves:
            y = H - from_top
            xe = GROOVE_END_X
            pts = [
                (xe, y),
                (xe + GROOVE_POINT, y - w / 2),
                (L + 1.0, y - w / 2),
                (L + 1.0, y + w / 2),
                (xe + GROOVE_POINT, y + w / 2),
            ]
            z0 = T - d if front else -1.0
            boolean(body, extrude_polygon("Groove", pts, z0, d + 1.0), "DIFFERENCE")

    # Dimples (drilled from the front face)
    for x, d in DIMPLES:
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=32, radius=DIMPLE_DIAMETER / 2, depth=2 * d,
            location=(x, H - DIMPLE_FROM_TOP, T))
        boolean(body, bpy.context.active_object, "DIFFERENCE")

    # Mirror so the front face matches the photos (tip on the left, grooves on top)
    body.scale.y = -1
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.transform_apply(scale=True)
    bm = bmesh.new()
    bm.from_mesh(body.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(body.data)
    bm.free()

    # Engraved text, reading across the head, between the neck and the hole
    if ENGRAVE_TEXT:
        bpy.ops.object.text_add(location=(0, 0, 0))
        txt = bpy.context.active_object
        txt.data.body = ENGRAVE_TEXT
        txt.data.size = TEXT_SIZE
        txt.data.extrude = TEXT_DEPTH  # extrudes both ways: total 2 * depth
        txt.data.align_x = "CENTER"
        txt.data.align_y = "CENTER"
        txt.rotation_euler = (0, 0, math.radians(90))
        txt.location = ((head_x1 + hole_cx + HOLE_LENGTH / 2) / 2, -head_cy, T)
        bpy.ops.object.convert(target="MESH")
        boolean(body, bpy.context.active_object, "DIFFERENCE")

    bpy.context.view_layer.objects.active = body
    body.select_set(True)
    bpy.ops.object.shade_flat()
    return body


key = make_key()
