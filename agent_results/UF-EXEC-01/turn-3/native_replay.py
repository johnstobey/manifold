"""Replay existing GI-PROSE witnesses through the existing Rust Machine CLI.
No new geometry, semantics, or authority is inferred. Run in a scratch copy.
"""
import argparse, copy, hashlib, json, pathlib, subprocess, tempfile

P = pathlib.Path

def sha(p): return hashlib.sha256(P(p).read_bytes()).hexdigest()

def check(condition, label):
    if not condition: raise ValueError(label)

def run_native(binary, policy, events, governed=True):
    with tempfile.TemporaryDirectory() as tmp:
        job=P(tmp)/'job.json'; job.write_text(json.dumps({'version':1,'events':events}))
        args=[str(binary),'--language','machine','--input',str(job)]
        if governed: args+=['--policy',str(policy)]
        p=subprocess.run(args,capture_output=True,text=True,timeout=30)
        if p.returncode: raise ValueError(p.stderr.strip())
        return json.loads(p.stdout)

def replay(binary, policy, graph):
    counts={'paragraph_edges':0,'proposition_edges':0,'composites':0,'J':0,'R':0,'fields':0,'scope_transports':0}
    traces=[]
    for section in graph['sections']:
        events=[]; expected=[]
        def event(e, match): events.append(e); expected.append(match)
        def position(ctx,k): event({'kind':'set_position','context':ctx,'position':k},{'kind':'set_position','position':k})
        def edge(ctx,w,category=None):
            t=w['transform']; k=t['input']['data']; end=t['output']['data']
            check(w['sector']==end and w['thread'][-1]['before']==[k] and w['thread'][-1]['after']==[end], 'edge witness disagreement')
            if w['op']=='J':
                check(t['operator']=='antipode','J profile'); e={'kind':'move','context':ctx,'steps':6}; kind='move'
            elif w['op']=='R':
                check(t['operator']=='affine' and t['parameters']=={'a':11,'b':7},'R profile'); e={'kind':'reflect','context':ctx}; kind='reflect'
            else: raise ValueError('unknown source operator')
            event(e,{'kind':kind,'before':k,'after':end})
            if category: counts[category]+=1; counts[w['op']]+=1
        k=section['sector']; f=section['field']; check(f['position']==k,'field position')
        event({'kind':'compute','operator':{'op':'product_coordinate','position':k}},{'kind':'compute','value':{'four':f['element'],'three':f['quality'],'inverse':k}}); counts['fields']+=1
        for paragraph in section['paragraphs']:
            w=paragraph['edge']; ctx=paragraph['id']; position(ctx,k); edge(ctx,w,'paragraph_edges')
            check(paragraph['address']['digits']==[k,w['sector']],'paragraph path')
            for prop in paragraph['propositions']:
                v=prop['edge']; ctx=prop['id']; position(ctx,w['sector']); edge(ctx,v,'proposition_edges')
                check(prop['address']['digits']==[k,w['sector'],v['sector']],'proposition path')
                c=prop['composition']; check(c['input']['data']==k and c['output']['data']==v['sector'] and c['steps']==[w['transform'],v['transform']],'composition witness disagreement')
                ctx+=':composite'; position(ctx,k); edge(ctx,w); edge(ctx,v); counts['composites']+=1
        r=run_native(binary,policy,events); check(len(r['receipts'])==len(expected),'receipt count')
        for got,want in zip(r['receipts'],expected): check(all(got['result'].get(key)==value for key,value in want.items()),'native trace mismatch')
        traces.append({'section':section['id'],'events':events,'receipt':r})
    for i,s in enumerate(graph['scopes']):
        t=s['transport']; k=t['input']['data']; end=t['output']['data']; ctx=f'scope:{i}'
        check(t['operator']=='affine' and t['parameters']['a']==1,'scope profile')
        events=[{'kind':'set_position','context':ctx,'position':k},{'kind':'move','context':ctx,'steps':t['parameters']['b']}]
        r=run_native(binary,policy,events); check(r['positions'][ctx]==end,'scope transport mismatch'); counts['scope_transports']+=1; traces.append({'scope':s['scope'],'events':events,'receipt':r})
    return counts,traces

def main():
    p=argparse.ArgumentParser(); p.add_argument('--runtime',type=P,required=True);p.add_argument('--binary',type=P,required=True);p.add_argument('--policy',type=P,required=True);p.add_argument('--output',type=P,required=True);a=p.parse_args()
    binary=a.binary.resolve();policy=a.policy.resolve(); root=a.runtime.resolve()
    gpath=root/'turn4_graph.json'; check(sha(gpath)=='5e1e609e6e01fed4d3f1775e68409828b8c6402310bc6b891393740c8c0ca7dd','original graph hash')
    check(sha(root/'turn4_essay.md')=='0545fcc9351d9afad1158d2473aac98319f0cf140160dbbfc2c86243e7ced1b6','original essay hash')
    g=json.loads(gpath.read_text()); counts,traces=replay(binary,policy,g)
    negatives=[]
    def reject(name,fn):
        try: fn()
        except ValueError as e: negatives.append({'name':name,'error':str(e)}); return
        raise RuntimeError('negative control accepted: '+name)
    altered=copy.deepcopy(g); w=altered['sections'][0]['paragraphs'][0]['edge']; end=(w['sector']+1)%12;w['sector']=end;w['transform']['output']['data']=end;w['thread'][-1]['after']=[end];altered['sections'][0]['paragraphs'][0]['address']['digits'][-1]=end
    # Alter the original paragraph witness alone; dependent composition detects conflict.
    reject('altered dependent edge',lambda:replay(binary,policy,altered))
    altered=copy.deepcopy(g);altered['sections'][0]['paragraphs'][0]['propositions'][0]['composition']['output']['data']=11
    reject('altered composition endpoint',lambda:replay(binary,policy,altered))
    reject('missing governing policy',lambda:run_native(binary,policy,[{'kind':'set_position','context':'x','position':0}],False))
    reject('invalid ring position',lambda:run_native(binary,policy,[{'kind':'set_position','context':'x','position':12}]))
    reject('undeclared operator',lambda:run_native(binary,policy,[{'kind':'oracle'}]))
    # Existing native observation and conflict operations: retain both observations and expose discrepancy.
    events=[{'kind':'observe','context':'audit','key':'position','units':'sign_index','value':k} for k in [3,4]]+[{'kind':'recall','context':'audit','key':'position','units':'sign_index'}]
    audit=run_native(binary,policy,events);r=audit['receipts'][-1]['result'];check(r['status']=='conflict' and [o['value'] for o in r['observations']]==[3,4],'error transparency')
    # Existing native relation solver: preserve two declared alternatives independently, reject contradictory pins.
    alts=[]
    for pins in [[True,False],[False,True],[True,True]]:
        rel=[{'scope':[0,1],'allowed':[[True,False],[False,True]]}]+[{'scope':[i],'allowed':[[v]]} for i,v in enumerate(pins)]
        r=run_native(binary,policy,[{'kind':'select','size':2,'relations':rel}]);result=r['receipts'][0]['result']; check(result['status']==('unsat' if pins==[True,True] else 'sat'),'alternative witness');alts.append(r)
    out={'scope':'existing GI-PROSE graph native replay; bounded structural verification, not surface entailment or full Grace enforcement','counts':counts,'negative_controls':negatives,'graph_sha256':sha(gpath),'essay_sha256':sha(root/'turn4_essay.md'),'binary_sha256':sha(binary),'policy_sha256':sha(policy),'native_traces':traces,'error_transparency':audit,'alternative_witnesses':alts}
    a.output.write_text(json.dumps(out,indent=2)+'\n');print(json.dumps({k:out[k] for k in ['counts','negative_controls','graph_sha256','binary_sha256','policy_sha256']},indent=2))
if __name__=='__main__':main()
