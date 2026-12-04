import json, random
from jigsaw_recovery import recover, semijoin_fixed_point
r=random.Random(20261204)
counts={'unique':0,'inconsistent':0,'underdetermined':0,'cycle_counterexample':0}
for _ in range(256):
    w=[r.randrange(-8,8) for _ in range(144)]
    patches=[{i:w[i] for i in range(a,min(a+24,144))} for a in range(0,144,12)]
    r.shuffle(patches)
    q=recover(144,patches)
    assert q['status']=='unique' and q['value']==w
    counts['unique']+=1
    bad=patches+[ {0:w[0]+1} ]
    assert recover(144,bad)['status']=='inconsistent'
    counts['inconsistent']+=1
    missing=[{i:v for i,v in p.items() if i!=143} for p in patches]
    q=recover(144,missing)
    assert q['status']=='underdetermined' and q['missing']==[143]
    counts['underdetermined']+=1
neq={(0,1),(1,0)}
rel=[((0,1),neq),((1,2),neq),((0,2),neq)]
fixed=semijoin_fixed_point(rel)
assert all(rows for _,rows in fixed)
assert not any(a!=b and b!=c and a!=c for a in range(2) for b in range(2) for c in range(2))
counts['cycle_counterexample']=1
print(json.dumps(counts,sort_keys=True))
