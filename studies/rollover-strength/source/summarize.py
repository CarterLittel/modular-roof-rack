import json, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
# governing peak stress per 1 kN (nodal-averaged, >1.5 mm from supports), from postproc
sig={'flush_crush':14.6,'wing_crush':12.5,'flush_pin':77.5,'wing_pin':177.4}
mats=[('6061-T6 aluminum',276,'276'),('7075-T6 aluminum',503,'503'),('PA66-GF30 nylon (conditioned)',120,'120'),('Polycarbonate',62,'62')]
hot={'PA66-GF30 nylon (conditioned)':75,'Polycarbonate':45,'6061-T6 aluminum':250,'7075-T6 aluminum':470}
rho={'6061-T6 aluminum':2.70,'7075-T6 aluminum':2.81,'PA66-GF30 nylon (conditioned)':1.36,'Polycarbonate':1.20}
vol={'flush':84292,'wing':69560}
bolt={'6061-T6 aluminum':min(37.2,8*10*1.5*276/1000),'7075-T6 aluminum':min(37.2,8*10*1.5*503/1000),'PA66-GF30 nylon (conditioned)':8*10*120/1000,'Polycarbonate':8*10*62/1000}
rows=[]
for m,S,_ in mats:
    r=dict(material=m,yield_MPa=S,hot80C_MPa=hot[m])
    for k,s in sig.items(): r[k+'_kN']=round(S/s,2); r[k+'_hot_kN']=round(hot[m]/s,2)
    r['bolt_M8_joint_kN']=round(bolt[m],1)
    for k,v in vol.items(): r[k+'_mass_g']=round(v*rho[m]/1000)
    rows.append(r)
json.dump(rows,open('capacities.json','w'),indent=1)
for r in rows: print(r)
# chart: small multiples
names=['6061-T6 Al','7075-T6 Al','PA66-GF30','Polycarbonate']
panels=[('Flush v6 link, roof crush + scrape','flush_crush_kN',[(1.25,'plate load shared by 60 links'),(7.5,'edge contact, 10 links')]),
        ('Wings v5 link on crossbar, crush','wing_crush_kN',[(3.1,'plate load, 24 links'),(12.5,'edge contact, 6 links')]),
        ('Joint pull (one link-to-link joint)',None,[(6.7,'1" ratchet strap break load')])]
fig,axs=plt.subplots(1,3,figsize=(15,4.6),dpi=150,sharey=True)
blue='#257de0'; grey='#666666'
for ax,(t,key,dem) in zip(axs,panels):
    if key:
        vals=[r[key] for r in rows]; ys=np.arange(4); hv=[r[key.replace('_kN','_hot_kN')] for r in rows]
        ax.barh(ys,vals,color=blue,height=0.55); ax.barh(ys,hv,color='none',edgecolor='#191919',height=0.55,linestyle=':',linewidth=1)
        for y,v in zip(ys,vals): ax.text(v+0.4,y,f'{v:.1f}',va='center',fontsize=9,color='#191919')
        ax.set_yticks(ys,names)
    else:
        lab=[];vals=[];ys=[]
        for i,r in enumerate(rows):
            ax.barh(i-0.17,r['flush_pin_kN'],color=blue,height=0.3); ax.barh(i+0.17,r['bolt_M8_joint_kN'],color='#f47230',height=0.3)
            ax.text(r['flush_pin_kN']+0.4,i-0.17,f"{r['flush_pin_kN']:.1f}",va='center',fontsize=8)
            ax.text(r['bolt_M8_joint_kN']+0.4,i+0.17,f"{r['bolt_M8_joint_kN']:.1f}",va='center',fontsize=8)
        from matplotlib.patches import Patch
        ax.legend(handles=[Patch(color=blue,label='printed Ø5 pin stubs (Flush v6)'),Patch(color='#f47230',label='Ø8 steel through-bolt')],loc='lower right',fontsize=8,frameon=False)
    for j,(v,l) in enumerate(dem):
        ax.axvline(v,color=grey,linestyle='--',linewidth=1); ax.text(v,-1.1+0.45*j,' '+l,fontsize=7.5,color=grey,va='center')
    ax.set_title(t,fontsize=10.5,loc='left'); ax.set_xlabel('load per link at first yield, kN')
    ax.grid(axis='x',color='#e6e6e6',linewidth=0.6); ax.set_axisbelow(True)
    for s in ['top','right']: ax.spines[s].set_visible(False)
    ax.set_ylim(3.6,-1.3)
axs[0].invert_yaxis(); axs[0].set_ylim(3.6,-1.3)
fig.suptitle('Load each link carries before it first yields (solid = room temperature, dotted outline = 80 °C roof)',fontsize=11.5,x=0.02,ha='left')
plt.tight_layout(); plt.savefig('/mnt/project-files/rollover-strength/renders/0-capacity-vs-rollover-demand.png',bbox_inches='tight')
