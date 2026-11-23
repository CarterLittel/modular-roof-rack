import trimesh, numpy as np
from shapely.ops import unary_union
from shapely import affinity
M=np.array([[1,0,0,0],[0,0,1,0],[0,1,0,0],[0,0,0,1]])
def sec(f,y):
    m=trimesh.load(f); s=m.section(plane_origin=[0,y,0],plane_normal=[0,1,0]); pl,_=s.to_2D(to_2D=M); return unary_union(pl.polygons_full)
for f in ['standard.stl','end.stl']:
    for y in [1.25,1.75,2.2,2.5,3.0,48.5]:
        P=sec(f,y); pins=[g for g in getattr(P,'geoms',[P]) if g.bounds[0]>60]
        print(f,y,[np.round(g.bounds,2).tolist() for g in pins])
# gate
for f in ['standard.stl','start.stl']:
    P=sec(f,1.0); print(f,'ring interiors',[len(g.interiors) for g in getattr(P,'geoms',[P])], np.round(P.bounds,1))
# pass window: tip polygon at worst (widest) y in ring zone, union of y samples
tips=[]
for y in np.arange(1.0,2.0,0.1):
    P=sec('end.stl',y); tips+= [g for g in getattr(P,'geoms',[P]) if g.bounds[0]>60]
tip=unary_union(tips)
print('tip area',round(tip.area,2), np.round(tip.bounds,2))
ok=[]
for th in range(-180,181,1):
    # in next-link frame: rotate tip by -th about pin; width along local x
    t=affinity.rotate(tip,-th,origin=(70,15)); w=t.bounds[2]-t.bounds[0]
    if w<4.0-0.1: ok.append(th)
print('passes gate (0.05 clearance each side) at th:',ok)
