import numpy as np, matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt, matplotlib.colors as mc, sys
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
name,label,title,out=sys.argv[1:5]
m=np.load(name+'_mesh.npz'); P,F=m['P'],m['F']; sn=np.load(f'{name}_{label}_sn.npy')
fv=sn[F].mean(1)
norm=mc.LogNorm(0.1,100); cmap=plt.get_cmap('turbo')
fig=plt.figure(figsize=(15,6),dpi=110)
for i,(el,az,sub) in enumerate([(30,-50,'top / fork side'),(-35,130,'underside / tongue side')]):
    ax=fig.add_axes([0.0+0.45*i,0.0,0.5,0.92],projection="3d")
    pc=Poly3DCollection(P[F],facecolors=cmap(norm(np.clip(fv,0.1,100))),edgecolor='none')
    ax.add_collection3d(pc)
    ax.set_xlim(0,75);ax.set_ylim(-18,107);ax.set_zlim(5,30);ax.set_box_aspect((75,125,25),zoom=1.0)
    ax.view_init(el,az); ax.set_axis_off(); ax.set_title(sub,fontsize=11)
sm=plt.cm.ScalarMappable(norm=norm,cmap=cmap)
cb=fig.colorbar(sm,ax=fig.axes,shrink=0.7,pad=0.02,location="right"); cb.set_label('von Mises stress, MPa per 1 kN of load (log)')
fig.suptitle(title,fontsize=13,y=1.02); plt.savefig(out,bbox_inches='tight'); print(out)
