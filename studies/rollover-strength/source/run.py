import numpy as np, json, time, sys
from fea import *
name=sys.argv[1]; d=np.load(name+'.npz'); P=d['p'].astype(float); T=d['t'].astype(np.int64)
X=P[T]; v=np.einsum('ij,ij->i',np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]),X[:,3]-X[:,0])
T[v<0]=T[v<0][:,[0,2,1,3]]
F=surf(T); c=P[F].mean(1); n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); n/=np.linalg.norm(n,axis=1)[:,None]
zmin,zmax=P[:,2].min(),P[:,2].max()
top=(n[:,2]>0.9)&(c[:,2]>zmax-0.5); bot=(n[:,2]<-0.9)&(c[:,2]<zmin+0.5)
r=np.hypot(c[:,0]-70,c[:,2]-15); ears=(c[:,1]<5.5)|(c[:,1]>44.5)
pin=(r<2.8)&ears&(n[:,0]<-0.3)&(c[:,0]<70)
slot=ears&(c[:,0]>6.5)&(c[:,0]<10)&(np.abs(c[:,2]-15)<3.2)&(n[:,0]>0.5)
print(name,'nodes',len(P),'tets',len(T),'faces top/bot/pin/slot',top.sum(),bot.sum(),pin.sum(),slot.sum())
t0=time.time(); K,B,D,dof,V=stiffness(P,T,E=70000.,nu=0.33); print('assembled',round(time.time()-t0))
out={}
def run(label,f,fixed):
    u,it,rr=solve(K,f,fixed,P); s=vm(B,D,dof,u)
    # nodal average for plotting
    sn=np.zeros(len(P)); cnt=np.zeros(len(P)); np.add.at(sn,T.ravel(),np.repeat(s*V,4)); np.add.at(cnt,T.ravel(),np.repeat(V,4)); sn/=cnt
    ce=P[T].mean(1); k=np.argmax(s)
    out[label]=dict(max=float(s.max()),p999=float(np.percentile(s,99.9)),p99=float(np.percentile(s,99)),
        max_at=ce[k].round(1).tolist(),umax_mm_alu=float(np.abs(u).max()),iters=it)
    order=np.argsort(s)[::-1][:2000]
    out[label]['hot_99.9_centroid']=ce[s>=np.percentile(s,99.9)].mean(0).round(1).tolist()
    np.save(f'{name}_{label}_sn.npy',sn); print(label,{k:v for k,v in out[label].items()},'res',rr)
N=len(P)
# LC1 crush 1 kN on top, bottom fixed
wt=face_area_nodes(P,F,top); wb=face_area_nodes(P,F,bot)
fixb=np.where(wb>0)[0]; fixed=np.sort(np.concatenate([3*fixb,3*fixb+1,3*fixb+2]))
f=np.zeros(3*N); f[2::3]=-1000*wt/wt.sum(); run('crush',f,fixed)
out['top_area_mm2']=float(wt.sum()); out['bottom_area_mm2']=float(wb.sum())
# LC2 crush + scrape (mu 0.6 along chain x)
f2=f.copy(); f2[0::3]=600*wt/wt.sum(); run('crush_scrape',f2,fixed)
# LC3 pin pull 1 kN, slot end fixed
wp=face_area_nodes(P,F,pin); ws=face_area_nodes(P,F,slot)
fs=np.where(ws>0)[0]; fixed3=np.sort(np.concatenate([3*fs,3*fs+1,3*fs+2]))
f3=np.zeros(3*N); f3[0::3]=1000*wp/wp.sum(); run('pin_pull',f3,fixed3)
out['volume_mm3']=float(V.sum()); out['pin_area']=float(wp.sum()); out['slot_area']=float(ws.sum())
np.savez(name+'_mesh.npz',P=P,F=F,T=T)
json.dump(out,open(name+'_res.json','w'),indent=1)
