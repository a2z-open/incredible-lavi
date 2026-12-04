"""Optional authoring source. Render the original lens with Blender (tested in 5.2).
blender -b -P render_lens.py -- /path/to/output 0 39 880
Arguments after the output are the first index, last index, square pixel size, and optional stride.
Frames 0–32 tell the story; 33–39 show the seven physical stop settings.
The site itself only needs the exported WebP files.
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

TAU = 2 * math.pi
args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
output = Path(args[0] if args else "renders").resolve()
first, last, size = (int(args[i]) if i < len(args) else value
                     for i, value in [(1, 0), (2, 39), (3, 880)])
stride = int(args[4]) if len(args) > 4 else 1
output.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = size
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "WEBP"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.quality = 91
scene.world.color = (0.55, 0.55, 0.55)
scene.view_settings.view_transform = 'AgX'

def material(name, color, metal=0, rough=.32):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = rough
    return mat

black = material("Anodized graphite", (.034, .039, .042), .86, .29)
black2 = material("Blacked grooves", (.009, .011, .012), .66, .36)
chrome = material("Brushed aluminum", (.54, .55, .50), .92, .24)
satin = material("Satin nickel", (.22, .235, .23), .88, .30)
engrave = material("Ivory enamel", (.93,.92,.85), .12, .38)
accent = material("Index vermilion", (1,.145,.025), .12, .32)
iris = [material("Spring steel %d" % i, (v, v * 1.015, v * 1.04), .83, .26 + .018*i)
        for i,v in enumerate([.13,.16,.19,.145,.17,.12,.155])]

def mesh(name, vertices, faces, mat, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    if smooth:
        for face in obj.data.polygons: face.use_smooth = True
    return obj

def lathe(name, profile, mat, teeth=0, depth=0):
    count = max(192, teeth * 4)
    vertices = []
    for z, radius in profile:
        for i in range(count):
            theta = i * TAU / count
            r = radius + (depth * (0.5 - 0.5*math.cos(teeth*theta)) if teeth else 0)
            vertices.append((r*math.cos(theta), r*math.sin(theta), z))
    faces = [(j*count+i, j*count+(i+1)%count, (j+1)*count+(i+1)%count,(j+1)*count+i)
             for j in range(len(profile)-1) for i in range(count)]
    return mesh(name, vertices, faces, mat, smooth=True)

def band(name, radius, start, end, mat, bevel=.009, teeth=0, depth=0):
    b=min(bevel,(end-start)/3)
    return lathe(name, [(start,radius-b),(start+b,radius),(end-b,radius),(end,radius-b)],mat,teeth,depth)

# Continuous barrel makes the shadow gaps between the individual control rings visible.
lathe("Barrel casting", [(-1.49,.01),(-1.49,.63),(-1.43,.66),(-1.17,.74),
      (-1.06,.86),(-.65,.91),(-.28,.94),(.305,.97),(.305,.91),(.22,.83),
      (.08,.70),(-.01,.62),(-.06,.56)],black)
band("Rear bayonet",.67,-1.48,-1.32,chrome,.02)
band("Bayonet seat",.72,-1.33,-1.18,black,.018)
for i in range(4): band("Bayonet groove",.732,-1.31+i*.034,-1.292+i*.034,satin,.006)
band("Rear silver bevel",.855,-1.16,-1.03,chrome,.03)
band("Aperture dial",.883,-1.03,-.88,black,.02,66,.016)
band("Aperture engraving band",.888,-.88,-.686,black,.015)
band("Datum collar",.902,-.68,-.561,chrome,.014)
band("Scale black edge",.921,-.563,-.54,black2,.004)
band("Focus scale",.924,-.54,-.27,black,.025)
band("Grip base",.954,-.27,.093,black2,.023)
for i in range(3):
    z=-.25+i*.114
    band("Milled focusing grip",.973,z,z+.100,black,.011,118,.024)
band("Front narrow collar",.986,.095,.171,satin,.014)
band("Filter thread ring",1.00,.175,.33,black,.012,146,.014)
band("Polished witness rim",1.006,.32,.35,chrome,.011)
lathe("Front bezel",[(.333,1.003),(.358,.985),(.365,.944),(.336,.828),(.304,.812)],black)
for i in range(8):
    z=.304-i*.019
    r=.812-i*.0125
    lathe("Inner baffle",[(z+.004,r+.014),(z,r),(z-.012,r+.003)], black2 if i%2 else black)
lathe("Glass retaining lip",[(.158,.721),(.153,.698),(.13,.675)],satin)
lathe("Blade chamber",[(.132,.681),(.093,.67),(.027,.629),(.008,.605)],black2)
# Coated rear glass is visible through the pupil. These two off-axis caustics
# are a deliberately illustrative studio reflection, not a ray-optics calculation.
rear = material("Coated rear element", (.012,.023,.035))
nodes = rear.node_tree.nodes
links = rear.node_tree.links
position = nodes.new('ShaderNodeNewGeometry').outputs['Position']
def halo(center, palette):
    distance = nodes.new('ShaderNodeVectorMath')
    distance.operation = 'DISTANCE'
    links.new(position, distance.inputs[0])
    distance.inputs[1].default_value = center
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'EASE'
    for i,(value,color) in enumerate(palette):
        point = ramp.color_ramp.elements[i] if i<2 else ramp.color_ramp.elements.new(value)
        point.position = value
        point.color = (*color,1)
    links.new(distance.outputs['Value'],ramp.inputs[0])
    return ramp.outputs[0]
amber = halo((.11,.11,-.02), [(0,(.014,.021,.028)),(.10,(.028,.055,.052)),
       (.19,(.038,.081,.068)),(.27,(.045,.033,.033)),(.37,(.31,.105,.029)),
       (.438,(.60,.29,.056)),(.49,(.18,.069,.025)),(.55,(.025,.017,.015)),
       (.66,(.015,.018,.021))])
blue = halo((-.18,-.25,-.02),[(0,(.012,.014,.018)),(.19,(.011,.016,.019)),
       (.26,(.020,.085,.109)),(.30,(.021,.123,.17)),(.34,(.013,.026,.054)),
       (.37,(.005,.005,.005)),(.42,(0,0,0))])
add = nodes.new('ShaderNodeMixRGB')
add.blend_type='ADD'
add.inputs[0].default_value=1
links.new(amber,add.inputs[1])
links.new(blue,add.inputs[2])
light=nodes.new('ShaderNodeEmission')
links.new(add.outputs[0],light.inputs[0])
links.new(light.outputs[0],nodes.get('Material Output').inputs['Surface'])
lathe("Rear of chamber",[(-.018,.649),(-.018,.0001)],rear)

def type_object(text, size, mat, loc, rot):
    curve=bpy.data.curves.new("Etching", "FONT")
    curve.body=text
    curve.align_x='CENTER'
    curve.align_y='CENTER'
    curve.size=size
    obj=bpy.data.objects.new("Etching "+text,curve)
    scene.collection.objects.link(obj)
    obj.location=loc
    obj.rotation_euler=rot
    curve.materials.append(mat)
    return obj

def face_text(text, center, radius, size, mat=engrave):
    step=size*.78/radius
    for j,char in enumerate(text):
        theta = math.radians(center) + ((len(text)-1)/2-j)*step
        type_object(char,size,mat,(radius*math.cos(theta),radius*math.sin(theta),.365),
                    (.245,0,theta-math.pi/2))

def sleeve_text(text, theta, z, r, size, mat):
    angle=math.radians(theta)
    normal=Vector((math.cos(angle),math.sin(angle),0))
    tangent=Vector((-math.sin(angle),math.cos(angle),0))
    rot=Matrix((tangent,Vector((0,0,1)),normal)).transposed().to_euler()
    type_object(text,size,mat,(normal.x*(r+.018),normal.y*(r+.018),z),rot)

face_text("F I E L D   O P T I C S",95,.9,.072)
face_text("5 0 M M",205,.905,.071)
face_text("1 : 2",278,.905,.066)
face_text("0 5 0",333,.904,.070,accent)
for j,text in enumerate(["16","11","8","5.6","4","2.8","2"]):
    sleeve_text(text,-133+j*18,-.785,.892,.089,engrave)
for j,text in enumerate(["0.45","0.6","0.8","1","1.2","1.5","2","3","5","10"]):
    sleeve_text(text,-138+j*17,-.423,.929,.093,engrave if j!=4 else accent)
    sleeve_text("I",-138+j*17,-.505,.929,.049,engrave)
sleeve_text("▏",-65,-.62,.904,.095,accent)

# The coating is mostly transparent head-on, reflective at glancing angles.
coat = bpy.data.materials.new("Amber antireflection coating")
coat.use_nodes=True
nodes=coat.node_tree.nodes
nodes.clear()
links=coat.node_tree.links
transparent=nodes.new('ShaderNodeBsdfTransparent')
transparent.inputs[0].default_value=(.975,.955,.90,1)
gloss=nodes.new('ShaderNodeBsdfGlossy')
gloss.inputs['Color'].default_value=(.88,.62,.30,1)
gloss.inputs['Roughness'].default_value=.105
mix=nodes.new('ShaderNodeMixShader')
fresnel=nodes.new('ShaderNodeFresnel')
fresnel.inputs[0].default_value=1.46
links.new(fresnel.outputs[0],mix.inputs[0])
links.new(transparent.outputs[0],mix.inputs[1])
links.new(gloss.outputs[0],mix.inputs[2])
out=nodes.new('ShaderNodeOutputMaterial')
links.new(mix.outputs[0],out.inputs[0])
lathe("Front convex optical element", [( .134+.080*(1-(i/18)**2), max(.0001,.69*i/18)) for i in range(18,-1,-1)],coat)

def update_blades(fnumber):
    blades=7
    inner=.51*2/fnumber
    for k in range(blades):
        name="Diaphragm blade "+str(k)
        theta=TAU*k/blades+.14
        verts=[]
        for j in range(12):
            f=j/11
            radius=inner+(.671-inner)*f
            twist=.79*math.sin(f*math.pi*.48)
            for side in (0,1):
                a=theta+side*TAU/blades+twist
                verts.append((radius*math.cos(a), radius*math.sin(a), .035+.020*f + .0015*side))
        old=bpy.data.objects.get(name)
        if old:
            for v,coord in zip(old.data.vertices,verts): v.co=coord
        else:
            mesh(name,verts,[(j*2,j*2+2,j*2+3,j*2+1) for j in range(11)],iris[k])

def softbox(name,position,power,width,height,color):
    lamp=bpy.data.lights.new(name,"AREA")
    lamp.energy=power
    lamp.shape="RECTANGLE"
    lamp.size=width
    lamp.size_y=height
    lamp.color=color
    obj=bpy.data.objects.new(name,lamp)
    scene.collection.objects.link(obj)
    obj.location=position
    obj.rotation_euler=(-Vector(position)).to_track_quat('-Z','Y').to_euler()

softbox("Broad northlight",(-3,-4,6),650,5,4,(1,.91,.77))
softbox("Long strip",(3,1.5,3.8),790,1.0,5,(.82,.89,1))
softbox("Rear strip",(-3.5,1,-3.0),680,1.05,4,(.91,.96,1))
softbox("Edge card",(2,-5,-.9),340,.58,4.3,(1,.77,.54))

cam_data=bpy.data.cameras.new("Product camera")
camera=bpy.data.objects.new("Product camera",cam_data)
scene.collection.objects.link(camera)
scene.camera=camera
cam_data.type='ORTHO'
def ease(t):
    return t*t*(3-2*t)
for index in range(first,last+1,stride):
    progress=min(index,32)/32
    t=ease(progress)
    tilt=math.radians(63*(1-t)+1.5*t)
    azimuth=math.radians(-55-35*t)
    target=Vector((0,0,-.43+.52*t))
    direction=Vector((math.sin(tilt)*math.cos(azimuth),math.sin(tilt)*math.sin(azimuth),math.cos(tilt)))
    camera.location=target+direction*7.8
    rotation=(-direction).to_track_quat('-Z','Y').to_matrix()
    roll=Matrix.Rotation(math.radians(-51*(1-t)),3,'Z')
    camera.rotation_euler=(rotation@roll).to_euler()
    cam_data.ortho_scale=2.85-.51*t
    stops=[2,2*math.sqrt(2),4,4*math.sqrt(2),8,8*math.sqrt(2),16]
    fnumber = (2*2**(2*math.sin(t*math.pi))) if index<33 else stops[index-33]
    update_blades(fnumber)
    bpy.context.view_layer.update()
    scene.render.filepath=str(output/("lens-%02d.webp" % index))
    bpy.ops.render.render(write_still=True)
