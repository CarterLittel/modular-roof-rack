# STL -> faceted STEP solid, keeping internal voids (lightening pockets) as inner shells.
import sys
from OCP.StlAPI import StlAPI_Reader
from OCP.TopoDS import TopoDS_Shape, TopoDS
from OCP.BRepBuilderAPI import BRepBuilderAPI_Sewing, BRepBuilderAPI_MakeSolid
from OCP.TopExp import TopExp_Explorer
from OCP.TopAbs import TopAbs_SHELL
from OCP.BRepClass3d import BRepClass3d_SolidClassifier
from OCP.ShapeFix import ShapeFix_Solid
import cadquery as cq
f=sys.argv[1]; sh=TopoDS_Shape(); StlAPI_Reader().Read(sh,f)
sew=BRepBuilderAPI_Sewing(1e-3); sew.Add(sh); sew.Perform(); s=sew.SewedShape()
shells=[]; e=TopExp_Explorer(s,TopAbs_SHELL)
while e.More(): shells.append(TopoDS.Shell_s(e.Current())); e.Next()
shells.sort(key=lambda x: -cq.Shell(x).Area())
mk=BRepBuilderAPI_MakeSolid(shells[0])
for x in shells[1:]: mk.Add(x)
fx=ShapeFix_Solid(mk.Solid()); fx.Perform()
sol=cq.Solid(fx.Solid()); print(len(shells),'shells', round(sol.Volume()), sol.isValid())
cq.exporters.export(cq.Workplane().add(sol), f[:-4]+'.step')
