import trimesh, numpy as np, manifold3d as mf, sys, math
src=trimesh.load('/home/user/repo/cad/reference/Wings v3 90 angle.stl')
base=mf.Manifold(mf.Mesh(vert_properties=np.asarray(src.vertices,np.float32),tri_verts=np.asarray(src.faces,np.uint32)))
print('base vol',base.volume(), base.status())
def box(x0,x1,y0,y1,z0,z1): return mf.Manifold.cube([x1-x0,y1-y0,z1-z0]).translate([x0,y0,z0])
def variant(L=15, W=40.0):
    """tongue plate on top: x 40..40+L, width W centred y25; notch in next: x 0..L, 40 wide"""
    m=base
    m=m - box(40,75.5,4,46,25,30.5)   # remove existing tongue plate (z25-30, x40-55)
    # restore tongue body top below plate? body is solid z5..30 at x40-55 (6..44); rebuild body to z25 only where it was
    m=m + (box(40,73,6,44,24.9,25.0+0.0001)) if False else m
    m=m + box(40,40+L,25-W/2,25+W/2,25,30)
    m=m - box(-0.5,L,5,45,25,30.5)   # notch
    return m
def place(m,p,th):
    # next link: its slot point (70-p,15) on our pin (70,15), rotated th (deg, + = convex)
    t=math.radians(th); c,s=math.cos(t),math.sin(t)
    xs=70-p
    M=np.array([[c,0,s, 70 - (c*xs + s*15)],[0,1,0,0],[-s,0,c, 15-(-s*xs + c*15)]],dtype=np.float32)
    return m.transform(M)
def vol(a,b): return (a^b).volume()
def sweep(m,p,thr=2.0):
    # concave limit: smallest |th|<=0 where collision
    cc=None
    for th in np.arange(0,-91,-0.5):
        if vol(m,place(m,p,th))>thr: cc=th;break
    cv=None
    for th in np.arange(0,131,1.0):
        if vol(m,place(m,p,th))>thr: cv=th;break
    return cc,cv
if __name__=='__main__':
    for p in [40,41,45,50,55,60.5]:
        print('base p',p, 'v0',round(vol(base,place(base,p,0)),2), sweep(base,p))
