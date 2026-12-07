// Differential integration of existing pinned operators; no new mathematical implementation.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync,execFileSync} from 'node:child_process';
const [runtime,binary,policy,out]=process.argv.slice(2);
const pins={'canonical_kernel_v2.mjs':'2cfd67e3aa6d38bba4811615aa48c67d67058e99','omega_adapter_v1.mjs':'3da1ca59a3d7086a46b901da39f9a6c10f9176ec','geometric_field_v0.mjs':'2476aee5b5a2219e3d59e7cf0d77bfe5ceff697b','riv_address_v1.mjs':'4f5b939ac70623f76861bf7c6c7f2860bf9ab4d0','kernel_contract_v1.mjs':'1d497cb51752635333b59b9c05a8f072337dc80b'};
for(const [p,h] of Object.entries(pins))assert.equal(execFileSync('git',['hash-object',path.join(runtime,p)],{encoding:'utf8'}).trim(),h);
const load=p=>import(pathToFileURL(path.resolve(runtime,p)));const K=await load('canonical_kernel_v2.mjs'),O=await load('omega_adapter_v1.mjs'),F=await load('geometric_field_v0.mjs'),R=await load('riv_address_v1.mjs');
const ctx={world:'UF-T09/differential',sourceIdentity:pins['canonical_kernel_v2.mjs'],evidence:'derived'};
const cases=[];for(const k of K.positions)for(const t of K.D12){const w=O.transform(O.value('Z12',k),'affine',{a:t.eps===1?1:11,b:t.a},ctx);assert(O.verifyTransformation(w));assert.equal(O.invertTransformation(w).data,k);assert.equal(F.transform(1<<k,t.a,t.eps),1<<w.output.data);assert.equal(K.dihedralApply(t,k),w.output.data);cases.push({k,t,w});}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'uf-invariant-'));const traces=[];
try{for(let start=0;start<cases.length;start+=24){const batch=cases.slice(start,start+24),events=[];for(let j=0;j<batch.length;j++){const {k,t}=batch[j],context=`c${start+j}`;events.push({kind:'set_position',context,position:k});if(t.eps===-1)events.push({kind:'reflect',context});events.push({kind:'move',context,steps:t.eps===1?t.a:K.norm(t.a-7)});}const job=path.join(dir,'job.json');fs.writeFileSync(job,JSON.stringify({version:1,events}));const p=spawnSync(binary,['--language','machine','--input',job,'--policy',policy],{encoding:'utf8',timeout:30000});assert.equal(p.status,0,p.stderr);const receipt=JSON.parse(p.stdout);batch.forEach(({w},j)=>assert.equal(receipt.positions[`c${start+j}`],w.output.data));traces.push({events,receipt});}}finally{fs.rmSync(dir,{recursive:true,force:true});}
let registers=0,addresses=0;for(const a of K.positions)for(const b of K.positions){const v=O.value('Z12xZ12',[a,b]);for(const profile of ['Omega-little/1','Recursiverse-big/1']){assert.deepEqual(O.decodeRegister(O.encodeRegister(v,profile),profile),v);registers++;}assert.deepEqual(R.decodeRivAddress(R.encodeRivAddress([0,a,b])),[0,a,b]);addresses++;}
assert.throws(()=>O.ringOperation(O.value('Z144',0),O.value('Z12xZ12',[0,0]),'add'));assert.throws(()=>R.decodeRivAddress({profile:'RIV-0-address/1',value:'144',depth:2}));const bad=structuredClone(cases[0].w);bad.output.data=(bad.output.data+1)%12;assert.throws(()=>O.verifyTransformation(bad));
const result={scope:'bounded existing native Machine and RK3 reference operators, not all nine frontends',pins,dihedral:cases.length,register_roundtrips:registers,leading_zero_addresses:addresses,negative_controls:3,cases,traces};fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({dihedral:cases.length,register_roundtrips:registers,leading_zero_addresses:addresses,negative_controls:3}));
