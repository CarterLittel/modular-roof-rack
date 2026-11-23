import cadquery as cq, math, sys
A=cq.importers.importStep('end.step').val()      # pin owner (section end)
B=cq.importers.importStep('start.step').val()    # gated fork (section start)
S=cq.importers.importStep('standard.step').val()
def place(body,pitch,phi,drop=0.0):
    # body's fork receives pin at A's (70,15). pin in body local at (70-pitch, 15). rotate about +y through pin by phi; drop = pin moves down in body frame (body moves up along its own z)
    b=body.translate(cq.Vector(pitch,0,drop))
    return b.rotate(cq.Vector(70,0,15),cq.Vector(70,1,15),phi)
def iv(a,b):
    try: return a.intersect(b).Volume()
    except Exception as e: return -1
mode=sys.argv[1]
if mode=="sweep":
    fork=B if sys.argv[2]=="start" else S
    pitch=float(sys.argv[3])
    for phi in [float(x) for x in sys.argv[4].split(",")]:
        print(pitch,phi,round(iv(A,place(fork,pitch,phi)),2),flush=True)
if mode=="drop":
    fork=B if sys.argv[2]=="start" else S
    pitch=float(sys.argv[3]); phi=float(sys.argv[4])
    for d in [0,2,3,4,5,6,8,10,13]:
        print(phi,d,round(iv(A,place(fork,pitch,phi,d)),2),flush=True)
