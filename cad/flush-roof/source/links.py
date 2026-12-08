# Flush v6 links: "Scale Cutout 0.5 0.75" body (flat top) + 8 mm tongue plate/groove + v5 keyed coupler cuts.
# Mesh booleans (trimesh + manifold3d). Frame: x along chain (fork x0-40, tongue to 75, pin x70 z15),
# y fore-aft chord (-17.5..106.2, ears y0-50), z up (bottom 5, flat top 30).
import trimesh, numpy as np, sys, os
from trimesh.creation import box, cylinder
OUT=sys.argv[1] if len(sys.argv)>1 else '.'
base=trimesh.load('/mnt/project-files/Scale Cutout 0.5 0.75.stl')
def B(x0,x1,y0,y1,z0,z1): return box(bounds=[[x0,y0,z0],[x1,y1,z1]])
U=lambda a,b: trimesh.boolean.union([a,b],engine='manifold')
D=lambda a,b: trimesh.boolean.difference([a,b],engine='manifold')
I=lambda a,b: trimesh.boolean.intersection([a,b],engine='manifold')
PL=8.0; PW=39.4; GW=40.0           # tongue-groove study recommendation
std=D(base,B(-1,PL,25-GW/2,25+GW/2,25.0,31))          # groove through the fork top skin, like v3's 15 mm groove
std=U(std,B(40,40+PL,25-PW/2,25+PW/2,24.9,30))         # tongue plate on the tongue top (z25), flush with the flat top at z30
# --- v5 keyed coupler ---
PX,PZ=70.0,15.0; GATE=4.0; FL=3.6; TH=-110.0; EI=2.6
start=std
for y0,y1 in [(-1,EI),(50-EI,51)]: start=D(start,B(20.5-GATE/2,20.5+GATE/2,y0,y1,3.0,12.5))
def ycyl(r,y0,y1):
    c=cylinder(radius=r,height=y1-y0,sections=64); c.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[1,0,0]))
    c.apply_translation([PX,(y0+y1)/2,PZ]); return c
end=std
for y0,y1 in [(-1,EI),(50-EI,51)]: end=D(end,I(B(PX-4,PX+4,y0,y1,PZ-4,PZ+4),ycyl(3.2,y0,y1)))
for y0,y1 in [(0.5,EI),(50-EI,49.5)]:
    slab=B(PX-FL/2,PX+FL/2,y0-1,y1+1,PZ-20,PZ+20)
    slab.apply_transform(trimesh.transformations.rotation_matrix(np.radians(TH),[0,1,0],[PX,0,PZ]))
    end=U(end,I(ycyl(2.5,y0,y1),slab))
for n,m in [('standard',std),('section-start',start),('section-end',end)]:
    print(n, round(m.volume), m.is_watertight, m.body_count if hasattr(m,'body_count') else len(m.split()))
    m.export(os.path.join(OUT,f'Flush_v6_{n}-link.stl'))
