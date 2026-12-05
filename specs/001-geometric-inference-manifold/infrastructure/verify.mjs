import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {check,selfTest} from './conservation-core.mjs';
import {selfTest as recaTest,verify as replay} from './reca-v0.3.mjs';
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const s=load('./baseline.json'), l=load('./linear-readback.json');
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:32*1024*1024});
const current=Object.fromEntries(git('ls-tree','-r','-z','HEAD').split('\0').filter(Boolean).map(x=>{const i=x.indexOf('\t');return [x.slice(i+1),x.slice(0,i).split(' ')[2]]}));
const errors=check(s,current,l,{sequence:1});
if(git('hash-object','specs/001-geometric-inference-manifold/infrastructure/reca-v0.3.mjs').trim()!=='9ae549e225c05b6a69d2acbf36edef677e18c441')errors.push('RECA kernel source mismatch');
for(const p of ['pre-engineering/RECA_DISPOSITION_07.json','design-concept/EBD_RECA_TERMINAL_RECEIPT.json']){
 const x=JSON.parse(git('show','HEAD:'+p));if(!replay(x.baseline,x.catalogue,x.state))errors.push('RECA replay failed: '+p);
}
const tests=selfTest(s), native=recaTest();
if(errors.length||native.passed!==117){console.error(errors);process.exit(1)}
console.log(JSON.stringify({status:'PASS',nativeTests:native.passed,fixtures:tests.length,conserved:Object.keys(s.blobs).length,linear:'pinned snapshot only; no live Linear API write or authentication',prototypeActivated:false},null,2));
