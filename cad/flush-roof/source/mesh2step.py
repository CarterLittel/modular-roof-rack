# Convert the mesh-built parts (links, cap, anchor fork) to STEP solids (faceted) so they open in Fusion/SolidWorks.
import sys, os
from OCP.StlAPI import StlAPI_Reader
from OCP.TopoDS import TopoDS_Shape, TopoDS
from OCP.BRepBuilderAPI import BRepBuilderAPI_Sewing, BRepBuilderAPI_MakeSolid
from OCP.ShapeUpgrade import ShapeUpgrade_UnifySameDomain
import cadquery as cq
for f in sys.argv[1:]:
    sh=TopoDS_Shape(); StlAPI_Reader().Read(sh,f)
    sew=BRepBuilderAPI_Sewing(1e-3); sew.Add(sh); sew.Perform(); shell=TopoDS.Shell_s(sew.SewedShape())
    sol=BRepBuilderAPI_MakeSolid(shell).Solid()
    u=ShapeUpgrade_UnifySameDomain(sol,True,True,True); u.Build()
    s=cq.Solid(u.Shape()); print(os.path.basename(f), round(s.Volume()), s.isValid())
    cq.exporters.export(cq.Workplane().add(s), f[:-4]+'.step')
