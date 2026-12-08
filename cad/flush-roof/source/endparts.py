# Pivoting caps and the cassette clevis, in the link frame (see links.py).
#  end-cap      : keyed tongue (couples into a section-start fork) + block rounded R15 about a Ø8 ball-lock pin bore.
#                 Used at the free end (strap loop wraps the pin) and on the cassette-side half at the mid station.
#  mid-fork-cap : gated fork (receives a section-end tongue) + the same rounded pin block. Free-side half at the mid station.
#  The mid-fork-cap is also used at the cassette end, on a fixed pin.
import trimesh, numpy as np, os, sys
from trimesh.creation import box, cylinder
OUT=sys.argv[1] if len(sys.argv)>1 else '.'
U=lambda a,b: trimesh.boolean.union([a,b],engine='manifold')
D=lambda a,b: trimesh.boolean.difference([a,b],engine='manifold')
I=lambda a,b: trimesh.boolean.intersection([a,b],engine='manifold')
B=lambda x0,x1,y0,y1,z0,z1: box(bounds=[[x0,y0,z0],[x1,y1,z1]])
YC=44.35; Y0,Y1=-17.5,106.2
def ycyl(r,x,z,h=140):
    c=cylinder(radius=r,height=h,sections=64); c.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[1,0,0])); c.apply_translation([x,YC,z]); return c
def pinblock(xp,xin):   # chord-wide block between the coupling side (xin) and a rounded end centred on the pin at xp
    lo,hi=sorted([xp,xin]); blk=I(B(lo,hi,Y0,Y1,5,30),B(-999,999,Y0,Y1,5,30))
    rnd=I(ycyl(15,xp,15,Y1-Y0),B(-999,999,Y0,Y1,5,30)); rnd.apply_translation([0,(Y0+Y1)/2-YC,0])
    b=U(blk,rnd)
    b=D(b,B(min(xp,xin)-20,max(xp,xin)+20,8,42,8,22))      # strap slot right through (loop wraps the pin at the free end)
    return D(b,ycyl(4.15,xp,15))
end=trimesh.load(os.path.join(OUT,'Flush_v6_section-end-link.stl'))
start=trimesh.load(os.path.join(OUT,'Flush_v6_section-start-link.stl'))
std=trimesh.load(os.path.join(OUT,'Flush_v6_standard-link.stl'))
tong=I(end,B(34,80,-30,120,0,40)); tong.apply_translation([-40,0,0])          # keyed pin at x=30, in the next fork's slot at closed pitch
endcap=U(D(tong,B(-40,-6,-30,120,0,40)),pinblock(-20,-4))
fork=I(start,B(-1,36,-30,120,0,40))
midcap=D(U(fork,pinblock(60,34)),B(33,38.5,5.5,44.5,14.5,25.5))   # clearance for the incoming tongue nose
for n,m in [('end-cap',endcap),('mid-fork-cap',midcap)]:
    print(n, round(m.volume), m.is_watertight, len(m.split()))
    m.export(os.path.join(OUT,f'{n}.stl'))
