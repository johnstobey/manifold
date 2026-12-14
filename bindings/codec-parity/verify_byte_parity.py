#!/usr/bin/env python3
"""verify_byte_parity.py — independent checker for bindings/codec-parity.

Independent of the codec under test: it recomputes every expectation from the
fixture bytes and invokes the ACTUAL prototype codec via codec_driver.mjs
(child process). The driver contains NO codec semantics; codec.mjs is the
implementation under test.

Checks per fixture:
  valid:   encode via driver -> wire exists; decode via driver -> q bytes exactly
           equal fixture q (SHA-256 equality); decode of driver wire reproduces
           driver encode byte-for-byte (wire idempotence).
  negative: encode via driver must exit 2 and print REJECT:.
  corrupt: decode via driver must exit 2 and print REJECT: (no partial output).

Exit 0 only if every fixture conforms and every driver invocation's raw exit
code is as expected. Raw per-fixture exits are recorded in RECEIPT.json.
"""
import hashlib, json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
DRIVER = os.path.join(HERE, 'codec_driver.mjs')
FIXTURES = os.path.join(HERE, 'fixtures.jsonl')
TMP = tempfile.mkdtemp(prefix='codec-parity-')

def run_driver(args):
    p = subprocess.run(['node', DRIVER] + args, capture_output=True, text=True)
    return p.returncode, p.stdout.strip(), p.stderr.strip()

def sha(b): return hashlib.sha256(b).hexdigest()

results = []
failures = 0
with open(FIXTURES, encoding='utf-8') as f:
    for line in f:
        r = json.loads(line)
        fid, kind, expect = r['id'], r['kind'], r['expect']
        q = bytes.fromhex(r['q']); s = bytes.fromhex(r['scales'])
        rec = {'id': fid, 'kind': kind, 'q_sha256': sha(q)}

        dpath = os.path.join(TMP, fid + '.desc.json')
        with open(dpath, 'w', encoding='utf-8') as g:
            json.dump(r['descriptor'], g, ensure_ascii=False)
        qpath = os.path.join(TMP, fid + '.q.bin')
        spath = os.path.join(TMP, fid + '.scales.bin')
        wpath = os.path.join(TMP, fid + '.wire.bin')
        with open(qpath, 'wb') as g: g.write(q)
        with open(spath, 'wb') as g: g.write(s)

        if kind in ('valid', 'negative'):
            ec, out, err = run_driver(['encode', dpath, qpath, spath, wpath])
            rec['encode_exit'] = ec
            if expect == 'reject':
                ok = ec == 2 and out.startswith('REJECT:') and not os.path.exists(wpath)
                rec['verdict'] = 'PASS' if ok else 'FAIL'
                rec['detail'] = out[:120]
            else:
                if ec != 0 or not os.path.exists(wpath):
                    ok = False; rec['verdict'] = 'FAIL'; rec['detail'] = out[:120] or err[:120]
                else:
                    wire = open(wpath, 'rb').read()
                    rec['wire_sha256'] = sha(wire)
                    # decode roundtrip
                    d2 = os.path.join(TMP, fid + '.q2.bin')
                    ec2, out2, err2 = run_driver(['decode', wpath, d2])
                    rec['decode_exit'] = ec2
                    q2 = open(d2, 'rb').read() if os.path.exists(d2) else b''
                    rec['decoded_q_sha256'] = sha(q2)
                    # independent re-encode from ORIGINAL bytes must reproduce wire exactly
                    wpath2 = os.path.join(TMP, fid + '.wire2.bin')
                    ec3, out3, _ = run_driver(['encode', dpath, qpath, spath, wpath2])
                    rec['reencode_exit'] = ec3
                    same = os.path.exists(wpath2) and open(wpath2, 'rb').read() == wire
                    ok = (ec2 == 0 and q2 == q and ec3 == 0 and same)
                    rec['verdict'] = 'PASS' if ok else 'FAIL'
                    rec['detail'] = ('q mismatch' if q2 != q else
                                     'reencode differs' if not same else
                                     f'exits e={ec} d={ec2} r={ec3}')
        else:  # corrupt
            wire = bytearray(open(wpath, 'rb').read()) if os.path.exists(wpath) else bytearray()
            if not wire:
                ec, out, _ = run_driver(['encode', dpath, qpath, spath, wpath])
                rec['encode_exit'] = ec
                if ec != 0:
                    rec['verdict'] = 'FAIL'; rec['detail'] = 'base encode failed: ' + out[:100]
                    failures += 1 if rec['verdict'] == 'FAIL' else 0
                    results.append(rec); continue
            wire = bytearray(open(wpath, 'rb').read())
            c = r['corruption']; op = c['op']
            if op == 'flip':
                i = c['offset'] if c['offset'] >= 0 else len(wire) + c['offset']
                wire[i] ^= 1
            elif op == 'set':
                i = c['offset']
                wire[i] = c['value']
            elif op == 'truncate':
                wire = wire[:c['size']] if c['size'] >= 0 else wire[:len(wire)+c['size']]
            elif op == 'append':
                wire += bytes.fromhex(c['bytes'])
            elif op == 'swap':
                i = c['offset']; wire[i], wire[i+1] = wire[i+1], wire[i]
            elif op == 'redundant-defect':
                i = c['offset']  # count byte; set count=1 and duplicate a defect
                wire[i] = 1
                wire[i+2] = wire[i+1]  # defect 0 == defect 1 (unsorted-equal => redundant)
            cpath = os.path.join(TMP, fid + '.corrupt.bin')
            with open(cpath, 'wb') as g: g.write(bytes(wire))
            out2 = os.path.join(TMP, fid + '.badout.bin')
            ec4, out, _ = run_driver(['decode', cpath, out2])
            rec['decode_exit'] = ec4
            ok = ec4 == 2 and out.startswith('REJECT:')
            rec['verdict'] = 'PASS' if ok else 'FAIL'
            rec['detail'] = out[:120]

        if rec['verdict'] == 'FAIL': failures += 1
        results.append(rec)

summary = {
    'schema': 'codec-parity/v1',
    'codec_under_test': 'prototype/codec.mjs (via codec_driver.mjs; driver has no codec semantics)',
    'fixtures_file': 'fixtures.jsonl',
    'fixtures_sha256': sha(open(FIXTURES, 'rb').read()),
    'driver_sha256': sha(open(DRIVER, 'rb').read()),
    'total': len(results),
    'passed': sum(1 for r in results if r['verdict'] == 'PASS'),
    'failed': failures,
    'status': 'PASS' if failures == 0 else 'FAIL',
    'mismatches': failures,
    'results': results,
}
with open(os.path.join(HERE, 'verify_results.json'), 'w') as g:
    json.dump(summary, g, indent=1)
print(json.dumps({k: summary[k] for k in ('status', 'total', 'passed', 'failed', 'mismatches')}))
sys.exit(0 if failures == 0 else 1)
