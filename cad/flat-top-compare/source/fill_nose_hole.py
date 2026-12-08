# Fill the Ø6 nose access hole in the rounded leading edge (x 15.8-21.8, y -11..0) of the flat-top link.
import trimesh, numpy as np, sys
f=sys.argv[1]; m=trimesh.load(f)
B=lambda x0,x1,y0,y1,z0,z1: trimesh.creation.box(bounds=[[x0,y0,z0],[x1,y1,z1]])
I=lambda a,b: trimesh.boolean.intersection([a,b],engine='manifold')
U=lambda a,b: trimesh.boolean.union([a,b],engine='manifold')
le=I(m,B(-1,76,-20,0,0,40)).convex_hull            # outer envelope of the leading edge
plug=I(le,B(15.0,22.6,-20,0.6,18.7,26.3))
out=U(m,plug)
print('vol before',round(m.volume),'after',round(out.volume),'watertight',out.is_watertight)
for y in (-8,-3):
    s=out.section(plane_origin=[0,y,0],plane_normal=[0,1,0])
    print('loops at y',y,len(s.entities))
out.export(sys.argv[2])
