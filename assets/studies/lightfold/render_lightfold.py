"""Rebuild the original sculpture and its photographs with Blender 5.2.

Example with an output directory of your choice:
    blender -b -P render_lightfold.py -- --output ./rendered-media

The gallery itself opens from index.html and does not require Blender.
"""

import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def arguments():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--set", choices=("all", "camera", "inbetweens", "lights"), default="all")
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])


def metal(name, color, roughness):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    surface = material.node_tree.nodes.get("Principled BSDF")
    surface.inputs["Base Color"].default_value = (*color, 1)
    surface.inputs["Metallic"].default_value = 0.97
    surface.inputs["Roughness"].default_value = roughness
    return material


def folded_ribbon(scene):
    vertices, faces = [], []
    pleats, steps_per_pleat, width_steps = 68, 10, 19
    segments = pleats * steps_per_pleat
    for index in range(segments):
        t = math.tau * index / segments
        radius = 1.71 + 0.21 * math.cos(2*t - 0.36) + 0.095 * math.sin(3*t)
        center = Vector((radius * math.cos(t), 0.83 * math.sin(2*t + 0.6), radius * math.sin(t)))
        radial = Vector((math.cos(t), 0, math.sin(t)))
        depth = Vector((0, 1, 0))
        twist = 1.15 * math.sin(t - 0.1) + 0.58 * math.cos(2*t + 0.96) - 0.15
        width = 0.82 + 0.17 * math.cos(2*t - 0.37) + 0.08 * math.sin(3*t + 0.8)
        across = radial * math.cos(twist) + depth * math.sin(twist)
        normal = depth * math.cos(twist) - radial * math.sin(twist)
        # Compress the cosine into a triangular section with a soft tool radius.
        crease = math.asin(0.977 * math.cos(pleats*t)) / math.asin(0.977)
        for j in range(width_steps):
            s = -1 + 2*j/(width_steps-1)
            bend = 0.12*s*s + 0.053*math.sin(2.4*s + t)
            amplitude = 0.075 + 0.063*(s+1)/2
            vertices.append(tuple(center + across*(s*width) + normal*(bend + amplitude*crease)))
    for index in range(segments):
        for j in range(width_steps-1):
            here = index*width_steps + j
            ahead = ((index+1) % segments)*width_steps + j
            faces.append((here, ahead, ahead+1, here+1))
    mesh = bpy.data.meshes.new("Folded, continuous sheet")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    sheet = bpy.data.objects.new("Lightfold / 68 pleats", mesh)
    scene.collection.objects.link(sheet)
    sheet.data.materials.append(metal("Satin aluminum", (0.78, 0.82, 0.86), 0.165))
    sheet.data.materials.append(metal("Polished cut edge", (0.96, 0.97, 1.0), 0.085))
    sheet.rotation_euler = tuple(math.radians(x) for x in (-12, -27, -12))
    for polygon in mesh.polygons:
        polygon.use_smooth = True
    thickness = sheet.modifiers.new("Cut edge", "SOLIDIFY")
    thickness.thickness = 0.033
    thickness.material_offset_rim = 1
    bevel = sheet.modifiers.new("Rim radius", "BEVEL")
    bevel.width = 0.014
    bevel.segments = 2


def aim_at(obj, target):
    obj.rotation_euler = (target - obj.location).to_track_quat("-Z", "Y").to_euler()


def softbox(scene, name, position, power, color, width, height):
    source = bpy.data.lights.new(name, "AREA")
    source.energy, source.color = power, color
    source.shape = "RECTANGLE"
    source.size, source.size_y = width, height
    lamp = bpy.data.objects.new(name, source)
    scene.collection.objects.link(lamp)
    lamp.location = position
    aim_at(lamp, Vector((0, 0, 0)))
    return lamp


def camera_position(camera, progress):
    distance = 9.7 - 4.7 * progress
    azimuth = 0.43 + 0.80 * progress
    relative = Vector((math.sin(azimuth)*distance, -math.cos(azimuth)*distance, 2.75 - 1.75*progress))
    target = Vector((0.99 * progress**2, 0.0, -0.04 + 0.44*progress))
    camera.location = target + relative
    aim_at(camera, target)
    camera.data.lens = 51 + 15*progress


def render():
    args = arguments()
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 5
    scene.cycles.diffuse_bounces = 1
    scene.cycles.glossy_bounces = 3
    scene.render.threads_mode = "FIXED"
    scene.render.threads = 5
    scene.render.film_transparent = True
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 89
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.view_settings.look = "None"
    scene.world = bpy.data.worlds.new("Light room")
    scene.world.color = (0.011, 0.012, 0.015)
    folded_ribbon(scene)
    softbox(scene, "Blade softbox", (3,-1,5.7), 560, (0.88,0.94,1), 4.7,0.72)
    softbox(scene, "White edge", (-3,0.6,3.9), 270, (1,0.98,0.94), 3,0.38)
    softbox(scene, "White return", (1,3,0.8), 630, (0.79,0.86,1), 3,1.15)
    origin = Vector((-2.7,-1.3,-1.9))
    pivot = Vector((-0.9,0,-0.7))
    ember = softbox(scene, "Ember strip", origin, 225, (1,0.028,0.001), 2.6,1.6)
    ember.data.spread = math.radians(93)
    aim_at(ember, pivot)
    camera = bpy.data.objects.new("Camera", bpy.data.cameras.new("Optic"))
    scene.collection.objects.link(camera)
    scene.camera = camera

    def photograph(name, resolution, samples):
        scene.render.resolution_x = scene.render.resolution_y = resolution
        scene.cycles.samples = samples
        scene.render.filepath = str(output / (name + ".webp"))
        bpy.ops.render.render(write_still=True)

    if args.set in ("all", "camera", "inbetweens"):
        for index in range(39):
            key = index in (0, 19, 38)
            if key and args.set == "inbetweens":
                continue
            camera_position(camera, index/38)
            photograph(f"shot-{index:02d}", 1440 if key else 850, 24 if key else 9)
    if args.set in ("all", "lights"):
        camera_position(camera, 1)
        offset = origin - pivot
        for index in range(9):
            if index == 4:
                continue  # The centered lamp is the last camera photograph.
            radians = math.radians((index-4)*15)
            angle_cos, angle_sin = math.cos(radians), math.sin(radians)
            ember.location = pivot + Vector((offset.x*angle_cos - offset.y*angle_sin,
                                             offset.x*angle_sin + offset.y*angle_cos,
                                             offset.z + 0.8*angle_sin))
            aim_at(ember, pivot)
            photograph(f"lamp-{index:02d}", 930, 14)


if __name__ == "__main__":
    render()
