import numpy as np, scipy.sparse as sp, pyamg, json, sys
def surf(T):
    F=np.vstack([T[:,[0,2,1]],T[:,[0,1,3]],T[:,[0,3,2]],T[:,[1,2,3]]])
    s=np.sort(F,1); _,i,c=np.unique(s,axis=0,return_index=True,return_counts=True)
    return F[i[c==1]]
def stiffness(P,T,E=1.0,nu=0.33):
    X=P[T]; n=len(T)
    M=np.ones((n,4,4)); M[:,:,1:]=X
    Minv=np.linalg.inv(M); G=Minv[:,1:,:]          # dN/dx: (n,3,4)
    V=np.abs(np.linalg.det(M))/6
    B=np.zeros((n,6,12))
    for a in range(4):
        gx,gy,gz=G[:,0,a],G[:,1,a],G[:,2,a]
        B[:,0,3*a]=gx;B[:,1,3*a+1]=gy;B[:,2,3*a+2]=gz
        B[:,3,3*a]=gy;B[:,3,3*a+1]=gx
        B[:,4,3*a+1]=gz;B[:,4,3*a+2]=gy
        B[:,5,3*a]=gz;B[:,5,3*a+2]=gx
    lam=E*nu/((1+nu)*(1-2*nu)); mu=E/(2*(1+nu))
    D=np.zeros((6,6)); D[:3,:3]=lam; D[[0,1,2],[0,1,2]]+=2*mu; D[[3,4,5],[3,4,5]]=mu
    K=np.einsum('nji,jk,nkl->nil',B,D,B)*V[:,None,None]
    dof=(3*T[:,:,None]+np.arange(3)).reshape(n,12)
    r=np.repeat(dof,12,1).ravel(); c=np.tile(dof,(1,12)).ravel()
    Kg=sp.csr_matrix((K.ravel(),(r,c)),shape=(3*len(P),)*2)
    return Kg,B,D,dof,V
def solve(K,f,fixed,P=None):
    N=K.shape[0]; free=np.setdiff1d(np.arange(N),fixed)
    Kf=K[free][:,free].tocsr()
    Bm=None
    if P is not None:
        x,y,z=P.T; R=np.zeros((N,6)); R[0::3,0]=1;R[1::3,1]=1;R[2::3,2]=1
        R[0::3,3]=-y;R[1::3,3]=x; R[1::3,4]=-z;R[2::3,4]=y; R[0::3,5]=z;R[2::3,5]=-x
        Bm=R[free]
    ml=pyamg.smoothed_aggregation_solver(Kf,B=Bm,max_coarse=2000)
    res=[]
    x=ml.solve(f[free],tol=1e-9,accel='cg',maxiter=3000,residuals=res)
    u=np.zeros(N); u[free]=x; return u,len(res),res[-1]/res[0]
def vm(B,D,dof,u):
    s=np.einsum('ij,njk,nk->ni',D,B,u[dof])
    sx,sy,sz,txy,tyz,tzx=s.T
    return np.sqrt(0.5*((sx-sy)**2+(sy-sz)**2+(sz-sx)**2)+3*(txy**2+tyz**2+tzx**2))
def face_area_nodes(P,F,mask):
    a=0.5*np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1)
    w=np.zeros(len(P)); np.add.at(w,F[mask].ravel(),np.repeat(a[mask]/3,3)); return w
