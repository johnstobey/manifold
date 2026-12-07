// UF-T10 additive interface: existing governed RK3 store + existing Rust preview.
// Caller supplies independently provisioned trust, signed proposal and current head.
// Never issues an approval, signature, or production credential.
import fs from 'node:fs';
import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync,execFileSync} from 'node:child_process';
const need=(v,m)=>{if(!v)throw Error(m)};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
export async function connect(rk3,binary,policy){
 const load=p=>import(pathToFileURL(path.resolve(rk3,'src',p)).href);
 const K=await load('kernel_contract_v1.mjs'),S=await load('governed_store_v1.mjs'),O=await load('omega_adapter_v1.mjs');
 need(sha(fs.readFileSync(binary))==='bbb428ab9bbf60a26e6b67610bf54567b0bc3b85ac87badbd0f804a49844b0cd','native source identity');
 need(execFileSync('git',['hash-object',policy],{encoding:'utf8'}).trim()==='bf00bb534ae7947c283fc55f674aad726269e25d','native governing policy identity');
 return {admit({store,proposal,trust,now,expectedStoreSha256,expectedGraphSha256}){
  need(typeof expectedStoreSha256==='string'&&store.sha256===expectedStoreSha256,'stale store or missing external head');
  const old=S.verifyStoreV1(store,trust),op=proposal.operation;
  need(op&&op.source&&op.source.sha256===expectedGraphSha256,'missing or stale trusted graph identity');
  const bytes=K.validateSpan(old.kernel,op.source);need(sha(bytes)===expectedGraphSha256,'operation source must retain exact graph bytes');
  const graph=JSON.parse(bytes.toString('utf8'));need(graph.schema==='GI-PROSE-01/recursive-candidate/2','unsupported source graph');
  const matches=graph.sections.flatMap(s=>s.paragraphs).filter(p=>p.id===op.id);need(matches.length===1,'undeclared or ambiguous occurrence');
  const witness=matches[0].edge.transform;O.verifyTransformation(witness);
  for(const k of ['input','operator','parameters'])need(K.hash(op[k])===K.hash(witness[k]),'signed operation/source witness disagreement: '+k);
  need(op.context.sourceIdentity===expectedGraphSha256&&op.input.type==='Z12','source context/type mismatch');
  const k=op.input.data,context=op.id;let event;
  if(op.operator==='antipode'&&matches[0].edge.op==='J')event={kind:'move',context,steps:6};
  else if(op.operator==='affine'&&op.parameters.a===11&&op.parameters.b===7&&matches[0].edge.op==='R')event={kind:'reflect',context};
  else throw Error('unsupported native authority binding profile');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'uf-authority-'));let trace;
  try{const job=path.join(dir,'job.json');fs.writeFileSync(job,JSON.stringify({version:1,events:[{kind:'set_position',context,position:k},event]}));const p=spawnSync(binary,['--language','machine','--input',job,'--policy',policy],{encoding:'utf8',timeout:30000});need(p.status===0,'native preview failed: '+p.stderr);trace=JSON.parse(p.stdout);}finally{fs.rmSync(dir,{recursive:true,force:true});}
  need(trace.positions[context]===witness.output.data,'native/source endpoint disagreement');
  // Pure calculation precedes signed admission. No persistent store is changed by a rejected request.
  const admitted=S.executeStoreV1(store,proposal,trust,now);const verified=S.verifyStoreV1(admitted.store,trust);
  const record=verified.kernel.transformations.find(x=>x.id===op.id);need(record&&record.receipt.output.data===trace.positions[context],'signed/native endpoint disagreement');
  return {...admitted,nativeTrace:trace,sourceGraphSha256:expectedGraphSha256};
 },verify(store,trust,expectedStoreSha256){need(store.sha256===expectedStoreSha256,'stale store or missing external head');return S.verifyStoreV1(store,trust);}};
}
