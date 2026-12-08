# Place one stowed channel in the roof-local frame, check interference, export a GLB assembly.
# Chain layout (free side +X):  end-cap(pin X=550) | right half 5,3,3 | mid-fork-cap(pin X=30) | fin X=12 |
#                              end-cap(pin X=-6) | left half 5,3,3 | fork cap (fixed pin X=-526) | cassette
import trimesh, numpy as np, os, sys, json
OUT=sys.argv[1] if len(sys.argv)>1 else '.'
L=lambda n: trimesh.load(os.path.join(OUT,n))
YC=44.35
def M(xf,k):
    T=np.eye(4); T[:3,:3]=np.diag([-1,-1,1]); T[:3,3]=[xf-40*k, YC, -30]; return T
HALF=[5,3,3]
kinds=[]
for n in HALF: kinds+=['section-start']+['standard']*(n-2)+['section-end']
parts=[]; poses={}
for side,xf in [('R',530.0),('L',-26.0)]:
    for k,kd in enumerate(kinds):
        m=L(f'Flush_v6_{kd}-link.stl'); m.apply_transform(M(xf,k)); parts.append((f'{side}{k:02d}_{kd}',m))
    c=L('end-cap.stl'); c.apply_transform(M(xf,0)); parts.append((f'{side}_end-cap',c))
mc=L('mid-fork-cap.stl'); mc.apply_transform(M(530.0,11)); parts.append(('mid-fork-cap',mc))
cv=L('mid-fork-cap.stl'); cv.apply_transform(M(-26.0,11)); parts.append(('cassette-end-cap',cv))   # same part as the mid fork cap, fixed pin at X=-526
fixed=[(n,L(n+'.stl')) for n in ['roof-channel-tray','ratchet-cassette_housing','ratchet-cassette_lid-lever','separator']]
I=lambda a,b: trimesh.boolean.intersection([a,b],engine='manifold')
tray=fixed[0][1]; bad=0
for n,m in parts+fixed[1:]:
    v=I(m,tray).volume
    if v>20: print('HIT tray',n,round(v)); bad+=1
allp=parts+fixed[1:]
for i in range(len(allp)):
    for j in range(i+1,len(allp)):
        a,b=allp[i][1],allp[j][1]
        if (a.bounds[0]<=b.bounds[1]).all() and (b.bounds[0]<=a.bounds[1]).all():
            v=I(a,b).volume
            if v>20: print('HIT',allp[i][0],allp[j][0],round(v)); bad+=1
for n,m in parts:
    if m.bounds[1][2]>0.01: print('ABOVE ROOF',n,m.bounds[1][2])
print('parts',len(allp),'interference hits',bad)
sc=trimesh.Scene(); [sc.add_geometry(m,node_name=n) for n,m in parts+fixed]
sc.export(os.path.join(OUT,'channel-assembly_stowed.glb'))
