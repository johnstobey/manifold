"""UF-T10 integration orchestration. Reuses original production adapter,
GI-PROSE, native replay, reciprocal and invariant interfaces, RMS typed DAG.
No new mathematical operator, semantic classifier, or production authority.
"""
import argparse,base64,hashlib,json,subprocess,sys
from pathlib import Path

def sha(b):return hashlib.sha256(b).hexdigest()
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode('utf-8')
def require(c,m):
    if not c:raise ValueError(m)
def filehash(p):return sha(p.read_bytes())
def gitblob(p):return subprocess.check_output(['git','hash-object',str(p)],text=True).strip()
def run(cmd,log):
    p=subprocess.run([str(x) for x in cmd],capture_output=True,text=True,timeout=120)
    log.write_text(p.stdout+p.stderr);require(p.returncode==0,f'command failed: {cmd}: {p.stderr}');return p.stdout

def restore(bundle,rms,output):
    sys.path.insert(0,str(rms));from rms_typed_dag import TypedDAG
    index=json.loads((bundle/'roots.json').read_bytes());store=TypedDAG.unpack((bundle/'state.rms').read_bytes())
    graph=store.get_bytes(index['graph']);essay=store.get_bytes(index['essay']);exchange=store.get_bytes(index['exchange']);native=store.get_bytes(index['native']);require(sha(graph)==index['graph_sha256'],'graph custody');require(sha(essay)==index['essay_sha256'],'essay custody');require(sha(exchange)==index['exchange_sha256'],'exchange custody');require(sha(native)==index['native_sha256'],'native custody')
    for key,entry in index['paths'].items():
        identity,digits=store.get_path(entry['root']);require(identity==key and list(digits)==entry['digits'],'RMS path inverse')
    output.write_bytes(essay)
    return {'paths':len(index['paths']),'essay_bytes':len(essay),'essay_sha256':sha(essay),'graph_sha256':sha(graph),'fresh_process':True}

def main():
    p=argparse.ArgumentParser();p.add_argument('mode',choices=['execute','restore']);p.add_argument('--runtime',type=Path,required=True);p.add_argument('--rms',type=Path,required=True);p.add_argument('--binary',type=Path,required=True);p.add_argument('--policy',type=Path,required=True);p.add_argument('--corpus',type=Path,required=True);p.add_argument('--adapters',type=Path,required=True);p.add_argument('--output',type=Path,required=True);a=p.parse_args();rt=a.runtime.resolve();rms=a.rms.resolve();binary=a.binary.resolve();policy=a.policy.resolve();ad=a.adapters.resolve();out=a.output.resolve();out.mkdir(parents=True,exist_ok=True)
    if a.mode=='restore':print(json.dumps(restore(out,rms,out/'restored_essay.md')));return
    pins={ad/'turn-3/native_replay.py':'9bbb6e66c20ea329b7f18efd026c586d50152916',ad/'turn-4/reciprocal_replay.py':'c755d7a36ac32194dcb993cf8998a5f21758a566',ad/'turn-4/invariant_replay.mjs':'50dffdd12690d66099f6e40b4d4d45a38bce3891',policy:'bf00bb534ae7947c283fc55f674aad726269e25d'}
    for f,h in pins.items():require(gitblob(f)==h,'stale source '+str(f))
    require(filehash(binary)=='bbb428ab9bbf60a26e6b67610bf54567b0bc3b85ac87badbd0f804a49844b0cd','native identity')
    sys.path.insert(0,str(rt));sys.path.insert(0,str(rms));sys.path.insert(0,str(ad/'turn-3'))
    from extension import open_composition,call
    from engine import invoke
    from native_replay import replay
    from rms_typed_dag import TypedDAG
    from continuity import append,replay as replay_continuity,checkpoint,restore as restore_continuity,verify_completion,sha as continuity_sha
    from rms_geometric import encode_mask
    e=open_composition(a.corpus);corpus=e.dictionary.receipt();require(corpus['mode']=='production' and corpus['counts']['forms']==184647 and corpus['counts']['relations']==7293,'production source population')
    # Actual graph construction and Rust execution BEFORE any submission or surface fixture read.
    graph=e.plan('A resilient institution must preserve what sustains life while remaining capable of correction.',source_anchor='Individual Survival Dynamic');require(graph==json.loads((rt/'turn4_graph.json').read_bytes()),'original plan identity')
    counts,traces=replay(binary,policy,graph);require(counts=={'paragraph_edges':24,'proposition_edges':48,'composites':48,'J':36,'R':36,'fields':12,'scope_transports':3},'native preflight coverage')
    (out/'preflight.json').write_bytes(canonical({'counts':counts,'traces':traces,'scope':'before surface submission'}));texts=json.loads((rt/'turn4_texts.json').read_bytes());packets=[]
    for s in graph['sections']:
        p=e.constraints(s['id'],forms=['survival','reform']);require(p['dictionary']['provenance']['mode']=='production','production constraint packet');packets.append(p)
        witness={'role':s['role'],'scope':s['scope'],'sector':s['sector'],'polarity':'affirmed'};paragraphs={x['id']:texts[x['id']] for x in s['paragraphs']}
        if not e.parts:
            require(e.submit(s['id'],paragraphs,{**witness,'polarity':'negated'})['status'].startswith('REJECTED'),'negation control')
            require(e.submit(s['id'],{next(iter(paragraphs)):next(iter(paragraphs.values()))},witness)['status'].startswith('REJECTED'),'missing paragraph control')
        require(e.submit(s['id'],paragraphs,witness)['status']=='TYPED_WITNESS_MATCH_BYTE_EXACT','submission')
    f=e.finalize();require(f['status']=='CANDIDATE_COMPLETE','composition');require(f['essay'].encode()==(rt/'turn4_essay.md').read_bytes(),'original essay inverse')
    (out/'composition.json').write_bytes(canonical(f));(out/'production_packets.json').write_bytes(canonical(packets));(out/'corpus_receipt.json').write_bytes(canonical(corpus))
    # New controlled source-language specimen, constructed only from existing source role/scope and native endpoints.
    # This is a source-literal correspondence fixture, not a claim about literary quality or arbitrary English entailment.
    source_rows=json.loads((rt/'anchors.json').read_bytes())['rows'];labels={r[0]:r[1] for r in source_rows};fixture=[]
    for s in graph['sections']:
        literal=call('literal',text=labels[s['id']],expected=s['sector']);require(literal['status']=='MATCH_SOURCE_LITERAL','source phrase inverse')
        for para in s['paragraphs']:
            edge=para['edge'];dest=para['target'];target=call('literal',text=labels[dest],expected=edge['sector']);require(target['status']=='MATCH_SOURCE_LITERAL','target phrase inverse');fixture.append({'paragraph':para['id'],'source':labels[s['id']],'operation':edge['op'],'destination':labels[dest],'source_sector':s['sector'],'destination_sector':edge['sector'],'source_witness':literal,'target_witness':target})
    require(len(fixture)==24,'source fixture count');(out/'source_language_fixture.json').write_bytes(canonical(fixture))
    # Reuse the pinned existing native, reciprocal, and invariant regression scripts.
    common=['--runtime',rt,'--binary',binary,'--policy',policy];run([sys.executable,ad/'turn-3/native_replay.py',*common,'--output',out/'native.json'],out/'native.log')
    for mode in ['export','import','negative']:run([sys.executable,ad/'turn-4/reciprocal_replay.py',mode,*common,'--packet',out/'exchange.json'],out/f'exchange-{mode}.log')
    run(['node',ad/'turn-4/invariant_replay.mjs',rt,binary,policy,out/'invariant.json'],out/'invariant.log')
    # Persist exact source, graph, native evidence and exchange using the inherited RMS typed DAG codec.
    store=TypedDAG();roots={};paths={}
    for key,b in [('graph',(rt/'turn4_graph.json').read_bytes()),('essay',f['essay'].encode()),('exchange',(out/'exchange.json').read_bytes()),('native',(out/'native.json').read_bytes())]:roots[key]=store.add_bytes(b);roots[key+'_sha256']=sha(b)
    for s in graph['sections']:
        nodes=[s]+s['paragraphs']+[q for pp in s['paragraphs'] for q in pp['propositions']]
        for n in nodes:
            digits=n['address']['digits'];paths[n['id']]={'root':store.add_path(n['id'],digits),'digits':digits}
    require(len(paths)==84,'address population');roots['paths']=paths;(out/'roots.json').write_bytes(canonical(roots));(out/'state.rms').write_bytes(store.pack());result=run([sys.executable,Path(__file__).resolve(),'restore','--runtime',rt,'--rms',rms,'--binary',binary,'--policy',policy,'--corpus',a.corpus,'--adapters',ad,'--output',out],out/'restore.log');recovered=json.loads(result);require(recovered['essay_sha256']==roots['essay_sha256'],'fresh process')
    # Existing continuity controller linked to the actual source-bound antipodal pair of the graph anchor.
    # Fixture authority is explicitly limited to candidate evidence; never a production approval.
    anchor=graph['sections'][0];j=next(x['edge']['sector'] for x in anchor['paragraphs'] if x['edge']['op']=='J');mask=encode_mask({anchor['sector'],j});contract={'objective':'UF-T10 candidate evidence continuity','authorities':['fixture-worker'],'revision_authorities':[],'sources':[roots['graph_sha256']],'obligations':['native-preflight','byte-inverse','independent-acceptance']};events=[]
    for ring in ['C','A']:events=append(contract,events,{'operation':'add','ring':ring,'constraint':ring+'-native-source-pair','mask':mask,'authority':'fixture-worker','source':roots['graph_sha256'],'reason':None})
    st=replay_continuity(contract,events);require(st['status']=='ELIGIBLE_NOT_ACCEPTED' and st['lens']['joint']==mask,'continuity binding');checkpoint(out/'continuity.json',contract,events);require(restore_continuity(out/'continuity.json',contract,st['head'])[1]==st,'continuity restore')
    candidate_receipt={'contract':continuity_sha(contract),'head':st['head'],'objective':contract['objective'],'obligations':contract['obligations'],'worker':'fixture-worker','verifier':'unappointed-external-verifier'};require(not verify_completion(contract,events,candidate_receipt,lambda _:False),'independent acceptance fail-closed')
    summary={'scope':'terminal integrated candidate; production corpus and original composition API; no arbitrary semantics or external acceptance','corpus':corpus['counts'],'native_preflight':counts,'source_language_pairs':len(fixture),'fresh_process':recovered,'continuity_state':st,'independent_acceptance':False,'invariant':json.loads((out/'invariant.log').read_text()),'negative_controls':{'preflight_submissions':2,'native':len(json.loads((out/'native.json').read_bytes())['negative_controls']),'exchange':len((out/'exchange-negative.log').read_text().splitlines()),'invariant':3,'external_acceptance_denial':1}}
    (out/'summary.json').write_bytes(canonical(summary));print(json.dumps(summary,indent=2))
if __name__=='__main__':main()
