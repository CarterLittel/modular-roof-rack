from sweep import *
from var import variant
for L,c in [(8,0),(5,0),(8,0.3),(15,0.3)]:
    m=variant(L,39.4)
    if c: m=m-box(40+L,75.5,4,46,25-c,25.01)
    out=[(p,)+tuple(float(x) if x is not None else None for x in sweep(m,p,thr=0.5)) for p in [40,45,49.5,55,58,60.5]]
    print('L',L,'clr',c,'v0@40',round(vol(m,place(m,40,0)),2),out,flush=True)
