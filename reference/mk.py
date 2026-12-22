import bpy, math, sys, numpy as np
from mathutils import Matrix
from PIL import Image
from scipy import ndimage
W='/home/claude/w/'; O=bpy.ops
NAME=sys.argv[1]
FBX={n:f'characters/Meshy_AI_{n}_character_20261221_generate.fbx' for n in ('alexandro','marcus','mako','andy','barney')}
PIC=dict(alexandro='alexandro_mattia_style',marcus='marcus_single_front',mako='mako_concept',andy='andy_shorter_front',barney='barney_concept')
H=1.75
# ---- picture: background filled, plus a mask of recolourable regions
im=np.array(Image.open(W+f'characters/Meshy_AI_{PIC[NAME]}.png').convert('RGB')).astype(float)
if NAME=='mako':   # plain shoulder patches and blank name tag
    from PIL import ImageDraw
    p=Image.fromarray(im.astype(np.uint8)); d=ImageDraw.Draw(p)
    for x0 in (278,677): d.rounded_rectangle((x0,229,x0+54,296),14,fill=(24,28,45),outline=(70,75,95),width=3); d.ellipse((x0+17,252,x0+37,272),fill=(80,75,60))
    d.rectangle((405,252,463,268),fill=(22,24,34)); im=np.array(p).astype(float)
bg=np.median(im[:20,:20].reshape(-1,3),axis=0)
fg=ndimage.binary_opening(np.abs(im-bg).sum(2)>28,iterations=1)
lab,n=ndimage.label(fg); fg=ndimage.binary_fill_holes(lab==1+np.argmax(ndimage.sum(fg,lab,range(1,n+1))))
ys,xs=np.nonzero(fg); top,bot=ys.min(),ys.max(); S=(bot-top)/H
cx=np.median(xs[ys<top+(bot-top)*.12])
core=ndimage.binary_erosion(fg,iterations=2)
idx=ndimage.distance_transform_edt(~core,return_distances=False,return_indices=True)
filled=im[idx[0],idx[1]]
h,w=fg.shape; yy,xx=np.mgrid[0:h,0:w]; z=(bot-yy)/S; ax=np.abs(xx-cx)/S
r,g,b=filled[...,0],filled[...,1],filled[...,2]
skin=(r>g)&(g>=b)&(r-b>18)&(r>55)&(g>r*.55)&((z>1.18)|((ax>.2)&(z>.68)&(z<1.05)))
mask=np.zeros((h,w),np.uint8)
mask[(z>.09)&(z<1.0)]=3; mask[(z>=1.0)&(z<1.5)]=2; mask[z<=.09]=4
head=z>=1.5; mask[head&((z>1.66)|(ax>.062))]=5
if NAME=='barney': mask[head&(r>g*1.6)]=0
mask[(z>1.675)&(ax<.2)&(mask==5)]=6
if NAME=='barney': mask[(z>1.62)&(r>g*1.6)&(ax<.2)]=6
mask[skin&(mask!=6)]=1
def tex(a,m): return Image.fromarray(a.astype(np.uint8)).resize((512,512),m)
tex(filled,Image.LANCZOS).save(f'/home/claude/{NAME}.jpg',quality=88)
Image.fromarray(mask*40).resize((512,512),Image.NEAREST).save(f'/home/claude/{NAME}_m.png')
# ---- mesh, skeleton, weights
O.wm.read_factory_settings(use_empty=True)
C=bpy.context
def imp(f):
    old=set(bpy.data.objects); O.import_scene.fbx(filepath=W+f); return [o for o in bpy.data.objects if o not in old]
def sel(objs,act=None):
    O.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    C.view_layer.objects.active=act or objs[0]
def flat(objs):
    sel(objs); O.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); O.object.transform_apply(location=True,rotation=True,scale=True)
def fit(objs,ms):
    v=[o.matrix_world@p.co for o in ms for p in o.data.vertices]
    lo=[min(c[i] for c in v) for i in range(3)]; hi=[max(c[i] for c in v) for i in range(3)]
    M=Matrix.Scale(H/(hi[2]-lo[2]),4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2]))
    for o in objs: o.parent=None; o.matrix_world=M@o.matrix_world
    sel(objs); O.object.transform_apply(location=True,rotation=True,scale=True)
x=imp('animations/X_Bot.fbx'); arm=next(o for o in x if o.type=='ARMATURE'); xm=[o for o in x if o.type=='MESH']
arm.animation_data_clear(); flat(x); fit(x,xm)
bm=[o for o in imp(FBX[NAME]) if o.type=='MESH']; flat(bm); sel(bm)
if len(bm)>1: O.object.join()
B=C.view_layer.objects.active; fit([B],[B])
if len(B.data.polygons)>6000:
    d=B.modifiers.new('d','DECIMATE'); d.ratio=6000/len(B.data.polygons); sel([B]); O.object.modifier_apply(modifier='d')
for o in xm:
    m=o.modifiers.get('Armature') or o.modifiers.new('Armature','ARMATURE'); m.object=arm
P='mixamorig:'
for side,sg in (('Left',1),('Right',-1)):
    pb=arm.pose.bones[P+side+'Arm']; sh=pb.head.copy(); hand=arm.pose.bones[P+side+'Hand'].head.copy()
    t=max([v.co for v in B.data.vertices if sg*v.co.x>0.1 and 0.6<v.co.z<1.05],key=lambda c:sg*c.x)
    a0=math.atan2(hand.z-sh.z,abs(hand.x-sh.x)); a1=math.atan2(t.z-sh.z,abs(t.x-sh.x))
    R=Matrix.Rotation(sg*(a0-a1),4,'Y'); pb.matrix=Matrix.Translation(sh)@R@Matrix.Translation(-sh)@pb.matrix; C.view_layer.update()
for o in xm:
    sel([o]); O.object.modifier_apply(modifier='Armature')
sel([arm]); O.object.mode_set(mode='POSE'); O.pose.armature_apply(); O.object.mode_set(mode='OBJECT')
sel(xm)
if len(xm)>1: O.object.join()
src=C.view_layer.objects.active
for g_ in src.vertex_groups:
    if g_.name not in B.vertex_groups: B.vertex_groups.new(name=g_.name)
m=B.modifiers.new('dt','DATA_TRANSFER'); m.object=src; m.use_vert_data=True; m.data_types_verts={'VGROUP_WEIGHTS'}; m.vert_mapping='POLYINTERP_NEAREST'; m.layers_vgroup_select_src='ALL'; m.layers_vgroup_select_dst='NAME'
sel([B]); O.object.modifier_apply(modifier='dt'); bpy.data.objects.remove(src)
if NAME=='andy':   # her arms hang close to wide trousers: separate them by position
    G={g.index:g.name for g in B.vertex_groups}
    isarm=lambda nm:any(k in nm for k in ('Arm','Hand')) and 'Shoulder' not in nm
    for v in B.data.vertices:
        x,z=v.co.x,v.co.z
        if z>1.25: continue
        side='Left' if x>0 else 'Right'
        arm_=(0.68<z<=1.0 and abs(x)>.215) or (1.0<z<=1.25 and abs(x)>.17)
        old=[(g.group,g.weight) for g in v.groups]
        for gi,_ in old:
            if arm_ or isarm(G[gi]): B.vertex_groups[gi].remove([v.index])
        if arm_:
            B.vertex_groups[P+side+('Arm' if z>1.12 else 'ForeArm' if z>0.9 else 'Hand')].add([v.index],1,'REPLACE')
        elif not [g for g in v.groups if g.weight>.01]:
            B.vertex_groups[P+('Hips' if z<1.05 else 'Spine1')].add([v.index],1,'REPLACE')
B.modifiers.new('a','ARMATURE').object=arm; B.parent=arm
# ---- UVs: the picture projected from the front; the back reuses hair / plain cloth
me=B.data; me.materials.clear(); me.materials.append(bpy.data.materials.new(NAME))
while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
uv=me.uv_layers.new()
for p in me.polygons:
    p.material_index=0; back=p.normal.y>0.25
    for li in p.loop_indices:
        c=me.vertices[me.loops[li].vertex_index].co; X,Z=c.x,c.z
        if back:
            if Z>1.5 and abs(X)<.12: X,Z=X*.3,1.665+(Z-1.62)*.3
            elif 1.0<Z<1.5 and abs(X)<.13: X=(.11 if X>0 else -.11)+X*.2
        uv.data[li].uv=((cx+X*S)/w,1-(bot-Z*S)/h)
arm.animation_data_create(); done=[]
for name in ('Idle','Walking','Running'):
    new=imp(f'animations/{name}.fbx'); s=next(o for o in new if o.type=='ARMATURE'); f0,f1=(int(v) for v in s.animation_data.action.frame_range)
    sel([arm]); O.object.mode_set(mode='POSE'); O.pose.select_all(action='SELECT')
    for pb in arm.pose.bones:
        if pb.name in s.pose.bones: pb.constraints.new('COPY_ROTATION').target=s; pb.constraints[-1].subtarget=pb.name
    O.nla.bake(frame_start=f0,frame_end=f1,only_selected=True,visual_keying=True,clear_constraints=True,use_current_action=False,bake_types={'POSE'},channel_types={'ROTATION'})
    O.object.mode_set(mode='OBJECT')
    a=arm.animation_data.action; a.name=name; done.append((name,a,f0)); arm.animation_data.action=None
    for o in new: bpy.data.objects.remove(o)
    for pb in arm.pose.bones: pb.rotation_quaternion=(1,0,0,0)
for name,a,f0 in done:
    t=arm.animation_data.nla_tracks.new(); t.name=name; t.strips.new(name,int(f0),a)
sel([arm,B],arm)
O.export_scene.gltf(filepath=f'/home/claude/{NAME}.glb',use_selection=True,export_animation_mode='NLA_TRACKS',export_materials='EXPORT')
print('OK',NAME)
