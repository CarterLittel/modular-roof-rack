import cadquery as cq, json
A=cq.importers.importStep('end.step').val(); B=cq.importers.importStep('start.step').val(); S=cq.importers.importStep('standard.step').val()
bodies={'start':B,'standard':S,'end':A}
cols={'start':cq.Color(0.09,0.64,0.65),'standard':cq.Color(0.17,0.18,0.2),'end':cq.Color(0.88,0.45,0.11)}
def chain(seq,pitch=40.0,x0=0.0):
    out=[]; 
    for i,k in enumerate(seq): out.append((k,bodies[k].translate(cq.Vector(x0+i*pitch,0,0))))
    return out
scenes={}
scenes['section5']=chain(['start','standard','standard','standard','end'])
scenes['coupled']=chain(['start','standard','end','start','standard','end'])
# release: section 1 (3 links) flat; section 2 start link folded 110 deg about the coupler pin at 49.5 mm pitch, pulled 6 mm off down the gate
def place(body,base_x,pitch,phi,drop=0.0):
    b=body.translate(cq.Vector(base_x+pitch,0,drop))
    return b.rotate(cq.Vector(base_x+70,0,15),cq.Vector(base_x+70,1,15),phi)
rel=chain(['start','standard','end'])
xe=80.0
for name,phi,drop in [('release_engaged',110,0.0),('release_out',110,7.0)]:
    nxt=place(B,xe,49.5,phi,drop)
    # and its section mate behind it, rigidly following (straight, pitch 40)
    nxt2=place(S,xe+40.0,49.5,phi,drop).rotate(cq.Vector(0,0,0),cq.Vector(0,1,0),0)
    # simpler: second link of section 2 = standard translated 40 in start-link frame, then same transform
    nxt2=S.translate(cq.Vector(xe+49.5+40,0,drop)).rotate(cq.Vector(xe+70,0,15),cq.Vector(xe+70,1,15),phi)
    scenes[name]=rel+[('start',nxt),('standard',nxt2)]
for n,parts in scenes.items():
    asm=cq.Assembly(name=n)
    for i,(k,s) in enumerate(parts):
        asm.add(s,name=f"{i+1:02d}_{k}",color=cols[k])
        cq.exporters.export(cq.Workplane().add(s),f"stl/{n}_{i:02d}_{k}.stl",tolerance=0.03,angularTolerance=0.08)
    if n in ('section5','coupled','release_out'): asm.save(f"asm_{n}.step")
    print(n,len(parts),flush=True)
json.dump({n:[f"{n}_{i:02d}_{k}.stl" for i,(k,_) in enumerate(p)] for n,p in scenes.items()},open('stl/scenes.json','w'),indent=1)
