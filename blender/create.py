import bpy as b, random
from math import *
from mathutils import Vector
random.seed(43)
R=random.uniform
from pathlib import Path
path=str(Path(__file__).resolve().parents[1])+'/'
s=b.data.scenes.new('larrinabrows')
b.context.window.scene=s
def mat(name,c,r,m=0):
 a=b.data.materials.new(name)
 a.use_nodes=True
 p=next(n for n in a.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 p.inputs['Base Color'].default_value=(*c,1)
 p.inputs['Roughness'].default_value=r
 p.inputs['Metallic'].default_value=m
 return a
black=mat('Satin',[.009]*3,.43,.28)
metal=mat('Lacquer',[.025]*3,.18,.72)
hair=[mat('Sable',(x,x*.39,x*.22),.48) for x in [.074,.125,.18]]
ny=mat('Nylon',[.008]*3,.31)
def obj(name,data=None,parent=None):
 o=b.data.objects.new(name,data)
 s.collection.objects.link(o)
 o.parent=parent
 return o
def lathe(name,P,M,N=48,power=1):
 v=[]; f=[]
 def h(x):return copysign(abs(x)**power,x)
 for z,x,*rest in P:
  for i in range(N):
   a=tau*i/N
   v.append((x*h(cos(a)),(rest or [x])[0]*h(sin(a)),z))
   k=len(v)-1;j=k+1 if i<N-1 else k+1-N
   if k>=N:f.append((k-N,j-N,j,k))
 f+=[tuple(reversed(range(N))),tuple(range(len(v)-N,len(v)))]
 d=b.data.meshes.new(name);d.from_pydata(v,[],f);d.materials.append(M)
 for p in d.polygons:p.use_smooth=True
 return d
roots=[]
for i in range(2):
 root=obj(['brush','spoolie'][i]);roots.append(root);root.location.x=i*1.6-.8
 def add(n,p,m,powr=1):return obj(n,lathe(n,p,m,48,powr),root)
 add('Grip',[(-7,.16),(-6.98,.23),(-6.91,.276),(-5,.295),(2.97,.299),(3,.287)],black)
 P=[(3,.28),(3.02,.29),(3.34,.291),(3.36,.282),(3.39,.29),(3.54,.302),(3.72,.28),(3.75,.287)]
 add('Ferrule',P+([(4.3,.28),(5.76,.165),(5.81,.15),(5.87,.067)] if i else [(4.2,.30,.23),(5.5,.36,.13),(5.97,.398,.11),(6,.39,.105)]),metal,1 if i else .76)
 if not i:
  fibers=[lathe('Fiber',[(0,.013),(.91,.011),(1,.002)],m,5) for m in hair]
  for j in range(51):
   for k in range(12):
    x=(j-25)*.0145
    o=obj('Sable',random.choice(fibers),root)
    o.location=(x+R(-.003,.003),(k-5.5)*.014,5.98)
    o.scale.z=.61+.28*x+R(-.019,.019)
    o.rotation_euler=(o.location.y*.58,R(-.017,.017),0)
 else:
  add('Core',[(5.82,.06),(8.18,.042),(8.22,.012)],metal)
  fiber=lathe('Bristle',[(0,.011),(.84,.009),(1,.003)],ny,5)
  for j in range(1680):
   t=j/1680;a=t*tau*12+pi*(j%2)+R(-.1,.1)
   o=obj('Nylon',fiber,root)
   o.location=(0,0,5.87+t*2.31+R(-.024,.024))
   o.rotation_euler=(0,pi/2-R(-.09,.15)-t**14*.6,a)
   o.scale.z=(.374-.149*t**4)*R(.89,1.05)
s.world=b.data.worlds.new('Studio');s.world.color=(.55,)*3
def aim(o):o.rotation_euler=(Vector((0,0,5.9))-o.location).to_track_quat('-Z','Y').to_euler()
for x,y,w in [(-4,-3,480),(4,1,650),(1,-5,110)]:
 l=obj('Strip',b.data.lights.new('Softbox','AREA'));l.location=(x,y,6);aim(l)
 l.data.shape='RECTANGLE';l.data.size=1;l.data.size_y=12;l.data.energy=w
c=obj('Camera',b.data.cameras.new('Studio'));s.camera=c;c.data.type='ORTHO';c.data.ortho_scale=5.6
s.render.engine='CYCLES';s.cycles.samples=3;s.render.film_transparent=True
s.render.resolution_x=340;s.render.resolution_y=480;s.render.resolution_percentage=100
for i,x in enumerate([0,5]):
 c.location=(x,-9,6.4);aim(c)
 s.render.filepath=path+'blender/view%d.png'%i
 b.ops.render.render(write_still=True,scene=s.name)
print(len(s.objects))

