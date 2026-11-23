import cadquery as cq, math
base=cq.importers.importStep('/mnt/project-files/reference/roof-rack-design-chat/cad/Wings_v4.step').val()
PX,PZ=70.0,15.0
GATE=4.0; FLATS=3.6; TH_R=-110.0      # release fold angle (deg, convex) of the next link
EAR_IN=2.6                              # outer-wall depth to treat (y<2.6 and y>50-2.6)
def ybands():
    return [(-1.0,EAR_IN),(50-EAR_IN,51.0)]
# --- gated ears (section-start link): 4 mm gate through outer wall, under the slot, centred on the 7 mm inner notch
gate=None
for y0,y1 in ybands():
    b=cq.Workplane().box(GATE,y1-y0,12.5-3.0,centered=False).translate((20.5-GATE/2,y0,3.0)).val()
    gate=b if gate is None else gate.fuse(b)
start=base.cut(gate)
# --- keyed pin tip (section-end link): full Ø5 tip through the outer wall zone, with two flats FLATS apart
# flat normal n at TH_R in x-z, so the tip only fits the 4 mm gate when the next link is folded TH_R
tips=None
for y0,y1 in [(0.5,EAR_IN),(50-EAR_IN,49.5)]:
    cyl=cq.Solid.makeCylinder(2.5,y1-y0,cq.Vector(PX,y0,PZ),cq.Vector(0,1,0))
    slab=cq.Solid.makeBox(FLATS,y1-y0+2,40,cq.Vector(PX-FLATS/2,y0-1,PZ-20))
    slab=slab.rotate(cq.Vector(PX,0,PZ),cq.Vector(PX,1,PZ),-TH_R)
    t=cyl.intersect(slab)
    tips=t if tips is None else tips.fuse(t)
# remove the old chamfered tip in that zone, then add the keyed tip
old=None
for y0,y1 in ybands():
    r=cq.Solid.makeBox(8,y1-y0,8,cq.Vector(PX-4,y0,PZ-4)); old=r if old is None else old.fuse(r)
body_only=base.cut(old.intersect(cq.Solid.makeCylinder(3.2,60,cq.Vector(PX,-5,PZ),cq.Vector(0,1,0))))
end=body_only.fuse(tips).clean()
for n,s in [('standard',base),('start',start),('end',end)]:
    print(n,round(s.Volume(),1),s.isValid())
import pickle
cq.exporters.export(cq.Workplane().add(start),'start.step'); cq.exporters.export(cq.Workplane().add(end),'end.step')
cq.exporters.export(cq.Workplane().add(base),'standard.step')
for n,s in [('standard',base),('start',start),('end',end)]:
    cq.exporters.export(cq.Workplane().add(s),n+'.stl',tolerance=0.05,angularTolerance=0.1)
