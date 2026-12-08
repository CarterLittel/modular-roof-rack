# Sweep each pivot (ball-lock pins and cassette clevis) and report interference with the tray / neighbours.
import trimesh, numpy as np
exec(open('../source/assemble.py').read().split("fixed=")[0].replace("OUT=sys.argv[1] if len(sys.argv)>1 else '.'","OUT='.'"))
d=dict(parts); tray=trimesh.load('roof-channel-tray.stl'); clev=d['cassette-end-cap']
I=lambda a,b: trimesh.boolean.intersection([a,b],engine='manifold').volume
def rot(ms,X,ang):  # rotate about Y-axis line through (X, *, -15); ang>0 lifts the -X side
    R=trimesh.transformations.rotation_matrix(np.radians(ang),[0,1,0],[X,0,-15]); out=[]
    for m in ms: m=m.copy(); m.apply_transform(R); out.append(m)
    return out
cases=[('free-end cap + R00 (lifts toward -X)',[d['R_end-cap'],d['R00_section-start']],550,1,[tray]),
       ('mid fork cap + R10 (lifts toward +X)',[d['mid-fork-cap'],d['R10_section-end']],30,-1,[tray]),
       ('mid end cap + L00 (lifts toward -X)',[d['L_end-cap'],d['L00_section-start']],-6,1,[tray]),
       ('cassette-end cap + L10 (lifts toward +X)',[d['cassette-end-cap'],d['L10_section-end']],-526,-1,[tray])]
for name,ms,X,s,obs in cases:
    row=[]
    for a in [15,30,45,60,75,90]:
        v=sum(I(m,o) for m in rot(ms,X,s*a) for o in obs); row.append(f'{a}°:{v:.0f}')
    print(name,' '.join(row))
