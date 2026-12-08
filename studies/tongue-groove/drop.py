from sweep import *
from var import variant
def place2(m,p,th,drop):
    return place(m.translate([0,0,drop]),p,th)
pincyl=mf.Manifold.cylinder(60,3.2,3.2,48).rotate([-90,0,0]).translate([70,-5,15])
for L in [15,10,8,5]:
    m=variant(L,39.5); own=m-pincyl
    print('L',L,[(d,round((own^place2(m,49.5,110,d)).volume(),1)) for d in [0,3,6,8,10,13]], 'concave@60.5,58', sweep(m,60.5)[0], sweep(m,58)[0],flush=True)
