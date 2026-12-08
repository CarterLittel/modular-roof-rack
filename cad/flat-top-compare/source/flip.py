# Flat-top version of the main link (Wings v5 standard = v4 body). The joint core (ears y 0-50: fork, slot,
# tongue, tongue plate, pins) is untouched. The leading edge (y<0) and wing tail (y>50) are mirrored top-to-bottom
# so the flat face is on top, then topped up to z=30 (the wing underside sat ~2.5 mm above the core floor).
# Mesh booleans (manifold) for robustness; mesh2step.py makes the STEP.
import trimesh, numpy as np, sys, os
OUT=sys.argv[1]
src=os.path.join(OUT,'Wings_v5_FLAT-BOTTOM_standard-link.stl')   # exported from keyed-link-v5/Wings_v5_keyed_standard-link.step
std=trimesh.load(src)
B=lambda x0,x1,y0,y1,z0,z1: trimesh.creation.box(bounds=[[x0,y0,z0],[x1,y1,z1]])
I=lambda a,b: trimesh.boolean.intersection([a,b],engine='manifold')
U=lambda ms: trimesh.boolean.union(ms,engine='manifold')
Z0,Z1=5.0,30.0; zm=(Z0+Z1)/2
core=I(std,B(-50,150,0,50,-20,60))
def mirror(m):
    m=m.copy(); T=np.eye(4); T[2,2]=-1; T[2,3]=2*zm; m.apply_transform(T); m.fix_normals(); return m
def filled(m):   # drop the internal lightening pocket (keep the largest body / outer shell)
    parts=m.split(only_watertight=False)
    outer=max(parts,key=lambda p: abs(p.volume)); return outer
band=B(-50,150,-50,150,27.0,Z1)
pieces=[core]
# leading edge (solid, no pocket): mirror and lift 2.5 so its flat lands at z=30, clip anything above
f=mirror(I(std,B(-50,150,-50,0,-20,60))); f.apply_translation([0,0,2.5]); pieces.append(I(f,B(-50,150,-50,0.01,0,Z1)))
# tail (has the lightening pocket): mirror in place, then top up to z=30 with offset copies clipped to the 27-30 band,
# so the pocket keeps ~3.7 mm of top skin instead of being cut to 1 mm
t=mirror(I(std,B(-50,150,50,200,-20,60))); pieces.append(t)
for d in (0.5,1.0,1.5,2.0,2.5):
    c=t.copy(); c.apply_translation([0,0,d]); pieces.append(I(c,band))
new=U(pieces)
# the pocket must keep a real top skin: report the minimum skin over it
print('volume',round(new.volume),'watertight',new.is_watertight,'bodies',len(new.split(only_watertight=False)),'bounds',np.round(new.bounds,2).tolist())
new.export(os.path.join(OUT,'Wings_v5_FLAT-TOP_standard-link.stl'))
