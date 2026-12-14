#!/usr/bin/env python3
"""Build fixtures.jsonl for codec-parity (byte-level, no codec code used).

Fixture classes:
  valid    - encode->wire->decode->exact q/scales/descriptor roundtrip; SHA256(q_before)==SHA256(q_after)
  negative - encode must reject (never produce a wire)
  corrupt  - start from a valid encoded wire, then deterministic byte-level tamper; decode must reject

Expected values are computed from the raw fixture bytes (LCG payload, IEEE-754 LE scales).
The codec under test is never consulted while building this file.
"""
import json, struct

SOURCE = '3da1ca59a3d7086a46b901da39f9a6c10f9176ec'

def desc(rows, cols, occ, role='neural-fiber'):
    return {"profile":"GM-Q8-row/1","rows":rows,"cols":cols,"path":[[0,0],[1,2]],
            "role":role,"frame":"row-major","occurrence":occ,"operator":"RUK-antipode/1",
            "source":SOURCE,"dtype":"int8","layout":"row-major",
            "scaleEncoding":"f32le-per-row","zeroPoint":0}

def lcg_q(rows, cols):
    q = bytearray(rows*cols); seed = 123
    for i in range(len(q)):
        seed = (seed*1664525 + 1013904223) & 0xFFFFFFFF
        q[i] = seed >> 24
    return q

def sym_fill(q):
    for a in range(6):
        for j in range(12):
            q[(a+6)*12 + (j+6)%12] = q[a*12 + j]

def scales(rows):
    return b''.join(struct.pack('<f', (i+1)/32) for i in range(rows))

F = []
def add(fid, kind, d, q, s, expect, corrupt=None):
    r = {"id":fid,"kind":kind,"descriptor":d,"q":bytes(q).hex(),"scales":s.hex(),"expect":expect}
    if corrupt: r["corruption"] = corrupt
    F.append(r)

# valid: the four original test.mjs shapes (LCG seed 123 mirrored from test.mjs)
for rows, cols, kind in [(12,12,'structured'),(12,12,'defects'),(25,29,'raw'),(192,192,'raw')]:
    q = lcg_q(rows, cols)
    if kind != 'raw':
        sym_fill(q)
        if kind == 'defects': q[99] ^= 1
    add(f'orig-{rows}x{cols}-{kind}','valid',desc(rows,cols,'test-'+kind),q,scales(rows),'accept')

# all 256 byte values
q = bytes(range(256))
add('all256-column','valid',desc(256,1,'all256-column'),q,scales(256),'accept')
add('all256-matrix','valid',desc(16,16,'all256-matrix'),q,scales(16),'accept')

# UTF-8 / escapes in descriptor strings (NUL covered via \u0000 escape in JSON below)
q = lcg_q(13,7)
d = desc(13,7,'cafe-Omega-CJK\t"quoted"\\back'); d['occurrence']='café-Ω-中文\t"quoted"\\back'; d['role']='rôle-λ'
add('utf8-descriptor','valid',d,q,scales(13),'accept')
d = desc(5,5,'nulXbyte'); d['occurrence']='nul\x00byte'
add('nul-in-string','valid',d,q[:25],scales(5),'accept')

# defect-count boundaries on 12x12: 35 -> structured, 36 -> raw fallback
for n in (35, 36):
    q = bytearray(lcg_q(12,12)); sym_fill(q)
    x = 0
    for a in range(6):
        for k in range(12):
            if x < n:
                y = (a+6)*12 + (k+6)%12
                q[y] = q[x] ^ 1
                x += 1
    add(f'defect-boundary-{n}','valid',desc(12,12,f'defects-{n}'),q,scales(12),'accept')

# shape edges + scale edges
add('one-cell','valid',desc(1,1,'one'),bytes([7]),struct.pack('<f',1e-45),'accept')
q = lcg_q(37,1); s = scales(37); s = s[:4] + struct.pack('<f', 3.4e38) + s[8:]
add('tall-37x1-scale-edge','valid',desc(37,1,'tall'),q,s,'accept')
add('wide-1x37','valid',desc(1,37,'wide'),lcg_q(1,37),scales(1),'accept')

# negative: encode-side rejection
def addneg(fid, d, q, s):
    add(fid,'negative',d,q,s,'reject')
addneg('neg-empty-0x0',desc(0,0,'empty'),b'',b'')
addneg('neg-empty-rows',desc(0,5,'empty-rows'),b'',b'')
addneg('neg-empty-cols',desc(12,0,'empty-cols'),b'',b'')
e = desc(12,12,'norch'); del e['role']; addneg('neg-missing-role',e,lcg_q(12,12),scales(12))
e = desc(12,12,'badprof'); e['profile']='GM-Q9-row/1'; addneg('neg-bad-profile',e,lcg_q(12,12),scales(12))
e = desc(12,12,'badop'); e['operator']='RUK-identity/1'; addneg('neg-bad-operator',e,lcg_q(12,12),scales(12))
e = desc(12,12,'badsrc'); e['source']='deadbeef'; addneg('neg-bad-source',e,lcg_q(12,12),scales(12))
e = desc(12,12,'f32'); e['dtype']='float32'; addneg('neg-bad-dtype',e,lcg_q(12,12),scales(12))
addneg('neg-zero-scale',desc(12,12,'zeroscale'),lcg_q(12,12),b''.join(struct.pack('<f',0) for _ in range(12)))
addneg('neg-neg-scale',desc(12,12,'negscale'),lcg_q(12,12),b''.join(struct.pack('<f',-1) for _ in range(12)))
addneg('neg-scale-size',desc(12,12,'scalesize'),lcg_q(12,12),scales(11))
addneg('neg-payload-size',desc(12,12,'paysize'),lcg_q(12,12)[:-1],scales(12))
addneg('neg-rows-times-cols-overflow',desc(4096,4097,'toobig'),b'',b'')

# corrupt: deterministic byte tamper of a valid wire
d0 = desc(12,12,'corrupt-base')
head = json.dumps(d0,separators=(',',':'),ensure_ascii=False).encode()
tile0 = 8 + len(head) + 4*12  # first tile tag offset within body (wire = body + 32)
def corr(fid, spec):
    add(fid,'corrupt',d0,lcg_q(12,12),scales(12),'reject',corrupt=spec)
corr('c-flip-magic',{'op':'flip','offset':2})
corr('c-flip-header',{'op':'flip','offset':10})
corr('c-flip-mid-tile',{'op':'flip','offset':tile0+60})
corr('c-flip-witness',{'op':'flip','offset':-1})
corr('c-truncate-0',{'op':'truncate','size':0})
corr('c-truncate-30',{'op':'truncate','size':30})
corr('c-truncate-mid-tile',{'op':'truncate','size':tile0+50})
corr('c-truncate-last',{'op':'truncate','size':-1})
corr('c-append',{'op':'append','bytes':'00'})
corr('c-bad-tile-tag',{'op':'set','offset':tile0,'value':2})
d1 = desc(25,29,'raw-corrupt')
add('c-structured-tag-on-raw','corrupt',d1,lcg_q(25,29),scales(25),'reject',
    corrupt={'op':'set','offset':8+len(json.dumps(d1,separators=(',',':'),ensure_ascii=False).encode())+4*25,'value':1})
dd = tile0 + 1 + 72  # defect count byte on the structured wire
corr('c-defect-count-36',{'op':'set','offset':dd,'value':36})
corr('c-defect-unsorted',{'op':'swap','offset':dd+1})
corr('c-defect-redundant',{'op':'redundant-defect','offset':dd})

with open('fixtures.jsonl','w') as f:
    for r in F:
        f.write(json.dumps(r,ensure_ascii=False,separators=(',',':'))+'\n')
print('fixtures:',len(F),
      'valid:',sum(1 for r in F if r['kind']=='valid'),
      'negative:',sum(1 for r in F if r['kind']=='negative'),
      'corrupt:',sum(1 for r in F if r['kind']=='corrupt'))
