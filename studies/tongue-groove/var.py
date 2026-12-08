from sweep import *
def variant(L=15, W=40.0):
    m=base - box(40,75.5,4,46,25,30.5)
    m=m + box(40,40+L,25-W/2,25+W/2,25,30)
    if L<15: m=m + box(L,15.01,4.99,45.01,25,30)
    m=m - box(-0.5,L,5,45,25,30.5)
    return m
if __name__=='__main__':
    for L in [15,10,12,18,20,25]:
        m=variant(L,39.5)
        out=[]
        for p in [40,45,49.5,52,55,58,60.5]:
            out.append((p,)+tuple(float(x) if x is not None else None for x in sweep(m,p)))
        print('L',L,'vol',round(m.volume()),out,flush=True)
