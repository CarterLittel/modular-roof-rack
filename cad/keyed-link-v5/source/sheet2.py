import trimesh, numpy as np, math, matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
from shapely.ops import unary_union; from shapely import affinity
from shapely.geometry import box
M=np.array([[1,0,0,0],[0,0,1,0],[0,1,0,0],[0,0,0,1]])
def sec(f,y):
    m=trimesh.load(f); s=m.section(plane_origin=[0,y,0],plane_normal=[0,1,0]); pl,_=s.to_2D(to_2D=M); return unary_union(pl.polygons_full)
def geoms(g): return list(getattr(g,'geoms',[g]))
def fill(ax,g,col,alpha=1,ec='k'):
    for p in geoms(g):
        if p.is_empty: continue
        ax.fill(*p.exterior.xy,fc=col,ec=ec,lw=1,alpha=alpha)
        for i in p.interiors: ax.fill(*i.xy,fc='white',ec=ec,lw=1)
Y=1.3
fork=lambda f: sec(f,Y).intersection(box(-5,0,44,40))
st=fork('start.stl'); sd=fork('standard.stl')
tip=sec('end.stl',1.5).intersection(box(62,0,80,40))
print(st.bounds, tip.bounds, tip.area)
fig,axs=plt.subplots(2,2,figsize=(16,11))
for ax,g,col,t in [(axs[0,0],st,'#17a3a5','Section start link: outer ear wall, cut 1.3 mm in from the outside face'),(axs[0,1],sd,'#5a6068','Standard link: same plane, wall closed under the slot')]:
    fill(ax,g,col); ax.set_xlim(-3,44); ax.set_ylim(1,33); ax.set_aspect('equal'); ax.set_title(t,fontsize=12,loc='left'); ax.grid(alpha=.25)
axs[0,0].annotate('4.0 mm gate (x 18.5 to 22.5)',xy=(20.5,7),xytext=(25,2.2),fontsize=11,arrowprops=dict(arrowstyle='->'))
axs[0,0].annotate('6 mm slot: pin slides,\npitch 40 to 60.5 mm',xy=(28,15),xytext=(20,24),fontsize=11,arrowprops=dict(arrowstyle='->'))
axs[0,1].annotate('closed wall: pin is captive',xy=(20.5,9),xytext=(25,2.2),fontsize=11,arrowprops=dict(arrowstyle='->'))
def place(phi,d=0):
    # tip in the fork's frame: rotate by fold, centre at slot x=20.5 (49.5 mm pitch), drop d
    t=affinity.translate(tip,-70+20.5,0)
    t=affinity.rotate(t,phi,origin=(20.5,15))   # shapely CCW in (x,z) == fork frame view
    return affinity.translate(t,0,-d)
for ax,phi,ds,ttl in [(axs[1,0],0,[0],'Straight or wrapped (0 to 100°): tip is wider than the gate, joint stays locked'),
                      (axs[1,1],110,[0,4,8],'Folded to about 110° at the stop: flats line up, tip slides down and out')]:
    fill(ax,st,'#17a3a5',alpha=.9)
    for d in ds[::-1]: fill(ax,place(phi,d),'#e0731c',alpha=1 if d==0 else .4)
    ax.set_xlim(8,33); ax.set_ylim(1,22); ax.set_aspect('equal'); ax.set_title(ttl,fontsize=12,loc='left'); ax.grid(alpha=.25)
axs[1,0].annotate('5 mm tip with flats 3.6 mm apart\n(section end link)',xy=(21.5,15.5),xytext=(24,19.3),fontsize=11,arrowprops=dict(arrowstyle='->'))
fig.suptitle('Keyed coupler, cross-sections through the outer ear wall (mm). 3D collision check: releases only from 103° to 117° of fold; concave is blocked past 0° at this pitch.',fontsize=13)
plt.tight_layout(rect=[0,0,1,.96]); plt.savefig('render_sections.png',dpi=110)
