from fractions import Fraction as Q
from jigsaw_recovery import recover, semijoin_fixed_point
import json

def run():
    # Derived local sections: phase, radius, occurrence; coordinate 3*t+j.
    n=13
    phase={3*t:4*t%12 for t in range(n)}
    radius={3*t+1:str(Q(1,2)**t) for t in range(n)}
    occurrence={3*t+2:t for t in range(n)}
    overlap={3*t:4*t%12 for t in range(0,n,3)}
    patches=[phase,radius,occurrence,overlap]
    stages=[recover(3*n,patches[:i]) for i in range(1,5)]
    assert [s['status'] for s in stages]==['underdetermined','underdetermined','unique','unique']
    assert stages[2]['value']==stages[3]['value']
    bad=recover(3*n,patches+[{0:6}]); assert bad['status']=='inconsistent'
    v=stages[-1]['value']; states=[(v[3*t],Q(v[3*t+1]),v[3*t+2]) for t in range(n)]
    inverse=0; phase_returns=0
    for a,b in zip(states,states[1:]):
        assert b==((a[0]+4)%12,a[1]/2,a[2]+1)
        assert a==((b[0]-4)%12,b[1]*2,b[2]-1);inverse+=1
    for t in range(n-3):
        a,b=states[t],states[t+3];assert a[0]==b[0] and a!=b and b[1]==a[1]/8;phase_returns+=1
    # Contradiction: each pair compatible locally, globally impossible for three binary unequal variables.
    rel=[(('a','b'),{(0,1),(1,0)}),(('b','c'),{(0,1),(1,0)}),(('a','c'),{(0,1),(1,0)})]
    local=semijoin_fixed_point(rel);assert all(rows for _,rows in local)
    assert not any(a!=b and b!=c and a!=c for a in (0,1) for b in (0,1) for c in (0,1))
    # Collapsed spatial coordinate does not reconstruct distinct parent states.
    assert (0,0)==(0,0) and states[0]!=states[3]
    return {'stages':[{'status':s['status'],'missing':len(s['missing']),'comparisons':s['comparisons']} for s in stages],'negative':bad['status'],'inverse_steps':inverse,'phase_returns_not_state_returns':phase_returns,'semijoin_nonempty_not_global':True,'scope':'authored exact control; not measured neural spiral'}

if __name__=='__main__': print(json.dumps(run(),indent=2))
