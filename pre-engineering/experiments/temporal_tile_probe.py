import json, tempfile, time
import numpy as np
rng=np.random.default_rng(20261204)
results=[]
for n in (192,768,1536):
    w=rng.integers(-8,8,size=(n,n),dtype=np.int8)
    x=rng.integers(-8,8,size=n,dtype=np.int64)
    ref=w.astype(np.int64)@x
    with tempfile.TemporaryFile() as f:
        for i in range(0,n,12):
            for j in range(0,n,12):
                f.write(w[i:i+12,j:j+12].tobytes())
        f.seek(0)
        start=time.perf_counter()
        y=np.zeros(n,dtype=np.int64)
        for i in range(0,n,12):
            for j in range(0,n,12):
                b=f.read(144)
                assert len(b)==144
                tile=np.frombuffer(b,dtype=np.int8).reshape(12,12).astype(np.int64)
                y[i:i+12]+=tile@x[j:j+12]
        elapsed=time.perf_counter()-start
        assert np.array_equal(y,ref) and not f.read(1)
    results.append(dict(n=n,weights_bytes=n*n,bytes_read=n*n,explicit_active_bytes=2*n*8+144+144*8+12*8,exact=True,seconds=elapsed))
print(json.dumps(results))
