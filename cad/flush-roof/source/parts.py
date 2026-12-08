# Flush in-roof strap system: roof channel tray, ratchet cassette, separator (cadquery -> STEP + STL)
# Roof-local frame per channel: X across the car (+X = passenger/free side), Y fore-aft (+Y = front),
# Z up, roof skin top at Z=0. Units mm.
import cadquery as cq, os, sys
OUT=sys.argv[1] if len(sys.argv)>1 else '.'
def box(x0,x1,y0,y1,z0,z1): return cq.Workplane().box(x1-x0,y1-y0,z1-z0,centered=False).translate((x0,y0,z0))
def ycyl(r,x,z,y0,y1): return cq.Workplane('XZ').circle(r).extrude(-(y1-y0)).translate((x,y0,z))
def zcyl(r,x,y,z0,z1): return cq.Workplane().circle(r).extrude(z1-z0).translate((x,y,z0))
T=2.5                         # tray wall
X0,X1=-660.0,585.0            # inner channel ends
HW=66.0                       # inner half-width (link chord 123.7 + 4 mm gap each side)
D=26.0                        # channel depth (link 25 tall + 1)
CASS=(-660.0,-543.0); CD=84.0 # cassette pocket and depth
PINS=[550.0,30.0,-6.0,-526.0]; ZC=-15.0   # pin axes (along Y): free-end cap, mid fork cap, mid end cap (ball-lock); cassette-end cap (fixed pin)
XFIN=12.0                     # separator fin slot (gap between the two mid caps)
DP=34.0                       # deeper floor under the pivoting caps (R15 about Z=-15, plus gutter)
inner=(box(X0,X1,-HW,HW,-D,1)
       .union(box(X0,X1,-HW,-HW+8,-D-6,1)).union(box(X0,X1,HW-8,HW,-D-6,1))       # drain gutters
       .union(box(*CASS,-HW,HW,-CD,1))                                            # cassette pocket
       .union(box(530,X1,-HW,HW,-DP,1)).union(box(-26,50,-HW,HW,-DP,1)).union(box(-543,-500,-HW,HW,-DP,1))           # cap pivot pockets
       .union(box(525,575,HW,HW+44,-32,1)).union(box(-31,55,HW,HW+44,-32,1))      # pin-handle recesses (front side)
       .union(box(XFIN-3,XFIN+3,-HW-4,HW+4,-DP,1)))                               # fin slots in both walls
outer=(box(X0-T,X1+T,-HW-T,HW+T,-D-T,-0.8)
       .union(box(X0-T,X1+T,-HW-T,-HW+8+T,-D-6-T,-0.8)).union(box(X0-T,X1+T,HW-8-T,HW+T,-D-6-T,-0.8))
       .union(box(CASS[0]-T,CASS[1]+T,-HW-T,HW+T,-CD-T,-0.8))
       .union(box(530-T,X1+T,-HW-T,HW+T,-DP-T,-0.8)).union(box(-26-T,50+T,-HW-T,HW+T,-DP-T,-0.8)).union(box(-543-T,-500+T,-HW-T,HW+T,-DP-T,-0.8))
       .union(box(525-T,575+T,HW,HW+44+T,-32-T,-0.8)).union(box(-31-T,55+T,HW,HW+44+T,-32-T,-0.8))
       .union(box(538,562,-HW-12,-HW,-28,-0.8)).union(box(-18,42,-HW-12,-HW,-28,-0.8))  # rear pin bosses
       .union(box(XFIN-6,XFIN+6,-HW-7,HW+7,-DP-T,-0.8))
       .union(box(X0-T-20,X1+T+20,-HW-T-20,HW+T+20,-3.0,-0.8)))                   # bonding flange under the 0.8 mm skin
tray=outer.cut(inner)
for xp in PINS: tray=tray.cut(ycyl(4.15,xp,ZC,-HW-13,HW+1))                       # Ø8 ball-lock pin bores through both walls
for x in (CASS[1]+20, X1-40):
    for s in (-1,1): tray=tray.cut(zcyl(5,x,s*(HW-4),-D-6-T-1,-D-5))               # drain outlets (to sunroof-style drain hoses)
# ---- ratchet cassette (drops into the pocket) ----
cx0,cx1=CASS[0]+2,CASS[1]-2; cy=HW-2
house=box(cx0,cx1,-cy,cy,-CD+2,-4).cut(box(cx0+T,cx1-T,-cy+T,cy-T,-CD+2+T,-3))
house=house.cut(box(cx1-T-1,cx1+1,-15,15,-21,-13))                                # strap exit slot, in line with link strap channel (Z -20..-15)
reel=ycyl(32,-625,-46,-16,16).union(ycyl(6,-625,-46,-cy+T,cy-T))                    # spring-retract reel (webbing store)
spindle=ycyl(9,-574,-30,-cy+T,cy-T)
for s in (-1,1): spindle=spindle.union(ycyl(23,-574,-30,s*44-3 if s>0 else -47,s*44+3 if s>0 else -41)) # ratchet wheels
lid=box(cx0,cx1,-cy,cy,-3,0).cut(box(cx0+20,cx0+60,-20,20,-1,0.5))                 # flush lid = ratchet lever, finger pull
lid=lid.union(zcyl(7,cx0+100,30,0,0.8)).union(zcyl(7,cx0+100,-30,0,0.8))           # release + retract buttons
# ---- separator fin (removable): 5 mm plate dropped into the wall slots between the two mid caps ----
fin=box(XFIN-2.5,XFIN+2.5,-HW-3.5,HW+3.5,-DP+1,0).union(box(XFIN-2.5,XFIN+2.5,-95,95,0,90).edges('|X and >Z').fillet(25))
fin=fin.cut(box(XFIN-4,XFIN+4,-16,16,-24,-10))                                     # window the strap runs through
grip=box(XFIN-9,XFIN+9,-95,95,82,92).edges('|Y').fillet(4)                         # rubber edge / grip
sep=fin.union(grip)
for n,w in [('roof-channel-tray',tray),('ratchet-cassette_housing',house),('ratchet-cassette_reel',reel),
            ('ratchet-cassette_spindle',spindle),('ratchet-cassette_lid-lever',lid),('separator',sep)]:
    s=w.val(); print(n, round(s.Volume()), s.isValid())
    cq.exporters.export(w,os.path.join(OUT,f'{n}.step')); cq.exporters.export(w,os.path.join(OUT,f'{n}.stl'),tolerance=0.1,angularTolerance=0.2)
