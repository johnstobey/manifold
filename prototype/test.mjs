import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {encodePath,decodePath,transport,crt,RUK_SOURCE} from './geometry.mjs';import {encode,decode,matvec,digest} from './codec.mjs';import {fileMatvec,onlineAttention} from './stream.mjs';
import {packedMatvec} from './packed.mjs';
let packed=[];
let tests=0;function check(f){f();tests++}function reject(f){check(()=>assert.throws(f))}
for(let h=0;h<12;h++)check(()=>assert.equal(crt(h),h));
for(const n of [0,1,4,32,256,512]){const p=Array.from({length:n},(_,i)=>[i%12,(i*7)%12]);check(()=>assert.deepEqual(decodePath(encodePath(p)),p));check(()=>assert.deepEqual(transport(transport(p,[6,6]),[6,6]),p));}
reject(()=>encodePath([[12,0]]));reject(()=>decodePath({profile:'GM-product-path/1',depth:1,integer:'144'}));
const tmp=mkdtempSync(join(tmpdir(),'gm01-'));let stats=[];
try{for(const [rows,cols,kind] of [[12,12,'structured'],[12,12,'defects'],[25,29,'raw'],[192,192,'raw']]){
const d={profile:'GM-Q8-row/1',rows,cols,path:[[0,0],[1,2]],role:'neural-fiber',frame:'row-major',occurrence:'test-'+kind,operator:'RUK-antipode/1',source:RUK_SOURCE,dtype:'int8',layout:'row-major',scaleEncoding:'f32le-per-row',zeroPoint:0};
const q=Buffer.alloc(rows*cols);let seed=123;for(let i=0;i<q.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;q[i]=seed>>>24;}if(kind!=='raw'){for(let a=0;a<6;a++)for(let j=0;j<12;j++)q[(a+6)*12+(j+6)%12]=q[a*12+j];if(kind==='defects')q[99]^=1;}
const s=Buffer.alloc(rows*4);for(let i=0;i<rows;i++)s.writeFloatLE((i+1)/32,i*4);
const e=encode(d,q,s),z=decode(e.wire);check(()=>assert.deepEqual(z.q,q));check(()=>assert.deepEqual(z.scales,s));check(()=>assert.deepEqual(z.descriptor,d));check(()=>assert.equal(e.structured,kind==='raw'?0:1));
let bad=Buffer.from(e.wire);bad[12]^=1;reject(()=>decode(bad));reject(()=>encode({...d,source:'bad'},q,s));reject(()=>encode(d,q,s.subarray(1)));reject(()=>encode({...d,cols:cols+1},q,s));let zero=Buffer.from(s);zero.writeFloatLE(0,0);reject(()=>encode(d,q,zero));
const x=Float64Array.from({length:cols},(_,i)=>(i%11)-5),sv=Float64Array.from({length:rows},(_,i)=>s.readFloatLE(i*4)),f=join(tmp,'q8');writeFileSync(f,q);
const y=matvec(z.q,d,z.scales,x),m=fileMatvec(f,rows,cols,sv,x,17);check(()=>assert.deepEqual(m.y,y));check(()=>assert.equal(m.traffic,q.length));reject(()=>fileMatvec(f,rows,cols+1,sv,x,17));const pf=join(tmp,'packed');writeFileSync(pf,e.wire);const pp=packedMatvec(pf,x,z.witness);check(()=>assert.deepEqual(pp.y,y));check(()=>assert.equal(pp.traffic,e.wire.length));reject(()=>packedMatvec(pf,x,'0'.repeat(64)));reject(()=>packedMatvec(pf,x,z.witness,{headerBudget:8}));writeFileSync(pf,bad);reject(()=>packedMatvec(pf,x,z.witness));packed.push({rows,cols,kind,products:pp.products,denseProducts:q.length,traffic:pp.traffic,explicitBufferSubtotal:pp.explicitBufferSubtotal});stats.push({rows,cols,kind,wire:e.wire.length,rawCodes:q.length,scaleBytes:s.length,structured:e.structured,raw:e.raw,traffic:m.traffic,explicitBuffers:m.explicitBufferBytes});
}
const q=Float64Array.from([1,-2,3,4]);for(const n of [1,12,144,1024]){const kv=Array.from({length:n},(_,j)=>({k:Float64Array.from(q,(x,i)=>Math.sin(j+i)*x),v:Float64Array.from(q,(x,i)=>Math.cos(j-i)*x),masked:j%7===6}));const valid=kv.filter(x=>!x.masked),scores=valid.map(r=>q.reduce((s,x,i)=>s+x*r.k[i],0)/2),m=Math.max(...scores),w=scores.map(x=>Math.exp(x-m)),den=w.reduce((a,b)=>a+b,0),oracle=Float64Array.from(q,(_,i)=>valid.reduce((s,r,j)=>s+w[j]*r.v[i],0)/den);const y=onlineAttention(q,kv);check(()=>assert.ok(y.every((v,i)=>Math.abs(v-oracle[i])<=1e-12)));}
reject(()=>onlineAttention(q,[]));reject(()=>onlineAttention(q,[{k:[1],v:[1]}]));
}finally{rmSync(tmp,{recursive:true,force:true});}
console.log(JSON.stringify({status:'PASS',tests,stats,packed,scope:'CPU synthetic controls; raw fallback and complete wire accounting; not trained model economics or optimized attention benchmark'},null,2));
