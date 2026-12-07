"""Transport the existing GI-PROSE witness through its codec and Rust Machine.
Read-only evidence packet; not a replacement for the sovereign handshake.
"""
import argparse, base64, hashlib, json, pathlib, subprocess, sys
P=pathlib.Path

def digest(b): return hashlib.sha256(b).hexdigest()
def canonical(x): return json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()
def require(v,msg):
    if not v: raise ValueError(msg)
def invoke(runtime,op,**args):
    p=subprocess.run(['node',str(runtime/'native.mjs')],input=json.dumps({'op':op,'args':args}),text=True,capture_output=True,check=True,timeout=30)
    r=json.loads(p.stdout);require(r['ok'],'existing codec error');return r['result']
def rust(binary,policy,events):
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        job=P(d)/'job.json';job.write_bytes(canonical({'version':1,'events':events}))
        return json.loads(subprocess.run([str(binary),'--language','machine','--input',str(job),'--policy',str(policy)],capture_output=True,text=True,check=True,timeout=30).stdout)
def build(runtime,binary,policy):
    graph_bytes=(runtime/'turn4_graph.json').read_bytes(); require(digest(graph_bytes)=='5e1e609e6e01fed4d3f1775e68409828b8c6402310bc6b891393740c8c0ca7dd','stale source graph')
    text=(runtime/'turn4_essay.md').read_text();require(digest(text.encode())=='0545fcc9351d9afad1158d2473aac98319f0cf140160dbbfc2c86243e7ced1b6','stale source essay')
    require(digest(binary.read_bytes())=='bbb428ab9bbf60a26e6b67610bf54567b0bc3b85ac87badbd0f804a49844b0cd','stale native binary')
    graph=json.loads(graph_bytes); anchor=json.loads((runtime/'anchors.json').read_text()); rows={r[0]:r for r in anchor['rows']}
    events=[];expected=[];witnesses=[]
    for n in graph['sections']:
        row=rows[n['id']];k=n['sector'];literal=invoke(runtime,'phrase',text=row[1]);require(literal['positions']==[k] and literal['role']==n['role'] and literal['scope']==n['scope'],'source phrase conflict')
        for p in n['paragraphs']:
            w=p['edge']; t=w['transform'];require(invoke(runtime,'verify',witness=t) is True,'invalid Omega witness');require(invoke(runtime,'decode_address',record=p['address']['encoded'])==p['address']['digits'],'address decode mismatch')
            context=p['id'];events.extend([{'kind':'set_position','context':context,'position':k},{'kind':'move','context':context,'steps':6} if w['op']=='J' else {'kind':'reflect','context':context}]);expected.append((context,w['sector']))
            witnesses.append({'source_phrase':row[1],'literal':literal,'address':p['address'],'source':n['source'],'transform':t})
    native=rust(binary,policy,events)
    for ctx,k in expected: require(native['positions'][ctx]==k,'native/Omega endpoint disagreement')
    codec=invoke(runtime,'codec',text=text);require(base64.b64decode(codec['restored_base64'])==text.encode(),'source inverse mismatch')
    body={'schema':'UF-evidence-exchange/1','scope':'read-only correspondence, no mutation authority','graph_sha256':digest(graph_bytes),'essay_codec':codec,'native_binary_sha256':digest(binary.read_bytes()),'policy_sha256':digest(policy.read_bytes()),'witnesses':witnesses,'native':native,'semantic_status':'existing declared source phrase correspondences; unrestricted surface entailment not inferred','authority':'NO_ACTIVATION'}
    return {'body':body,'sha256':digest(canonical(body))}
def verify(packet,runtime,binary,policy):
    require(packet['body']['authority']=='NO_ACTIVATION','unauthorized activation')
    require(digest(canonical(packet['body']))==packet['sha256'],'packet integrity')
    require(packet==build(runtime,binary,policy),'stale or conflicting evidence')
    return {'source_bytes':packet['body']['essay_codec']['bytes'],'source_phrase_transformation_witnesses':len(packet['body']['witnesses']),'fresh_process_replay':True}
def main():
    p=argparse.ArgumentParser();p.add_argument('mode',choices=['export','import','negative']);p.add_argument('--runtime',type=P,required=True);p.add_argument('--binary',type=P,required=True);p.add_argument('--policy',type=P,required=True);p.add_argument('--packet',type=P,required=True);a=p.parse_args();rt=a.runtime.resolve();b=a.binary.resolve();pol=a.policy.resolve()
    if a.mode=='export':
        packet=build(rt,b,pol);a.packet.write_bytes(canonical(packet)+b'\n');print(json.dumps({'export':True,'packet_sha256':digest(a.packet.read_bytes()),'witnesses':len(packet['body']['witnesses'])}));return
    packet=json.loads(a.packet.read_bytes())
    if a.mode=='import': print(json.dumps(verify(packet,rt,b,pol)));return
    import copy
    for name,mutate in [('stale graph',lambda x:x['body'].__setitem__('graph_sha256','0'*64)),('conflicting endpoint',lambda x:x['body']['witnesses'][0]['transform']['output'].__setitem__('data',0)),('unauthorized activation',lambda x:x['body'].__setitem__('authority','EXECUTE'))]:
        q=copy.deepcopy(packet);mutate(q);q['sha256']=digest(canonical(q['body']))
        try: verify(q,rt,b,pol)
        except ValueError as e: print(json.dumps({'negative':name,'rejected':str(e)}))
        else: raise RuntimeError('accepted '+name)
if __name__=='__main__':main()
