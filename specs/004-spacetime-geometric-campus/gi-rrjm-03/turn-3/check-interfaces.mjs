import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const suite = resolve(process.argv[2]);
assert.equal(execFileSync('git', ['-C', suite, 'rev-parse', 'HEAD'], {encoding:'utf8'}).trim(),
  'a992c82a42a96235a5b93957c4325be4d5c51942');
assert.equal(execFileSync('git', ['-C', suite, 'status', '--porcelain', '--untracked-files=no'], {encoding:'utf8'}), '');
const load = path => import(pathToFileURL(resolve(suite,path)));
const { geometricDispatch } = await load('execution/RGA-01/RMS/course_dispatch.mjs');
const native = 'integrations/rvc_master_20261029/native/rk3/src/';
const { compileSealTopology, replaySealTopology, compileSealRoute, replaySealRoute, PERIPHERAL, HUB } =
  await load(native+'sacred_seal_geometry_v1.mjs');
const { encodeRivAddress, decodeRivAddress, parentAddress } = await load(native+'riv_address_v1.mjs');

const input = name => JSON.parse(readFileSync(new URL(name,import.meta.url)));
const {vertices} = input('../turn-1/relational-field.json');
const {supports,incidence} = input('../turn-2/operator-field.json');
const counts = {};
function verify(group, actual, expected) {
  assert.deepEqual(actual,expected,group);
  counts[group]=(counts[group]??0)+1;
}
function reject(group, run, pattern) {
  assert.throws(run,pattern);
  counts[group]=(counts[group]??0)+1;
}
const range = n => Array.from({length:n},(_,i)=>i);
const mod = (x,n) => ((x%n)+n)%n;
const key = xs => [...xs].sort((a,b)=>a-b).join(',');
const byId = new Map(incidence.map(row=>[row.id,row]));
verify('seven supports',supports.length,7);
verify('all ordered witnesses retained',supports.flatMap(row=>row.members).sort(),[...byId.keys()].sort());
for (const {signature,members} of supports) {
  for (const id of members) {
    const source = byId.get(id);
    verify('order and origin from typed dispatcher',geometricDispatch(id).vertices,source.order);
    verify('support membership',key(source.order),signature);
    for (const k of range(12)) {
      if (source.order.includes(k)) {
        verify('completion independent of chosen support origin',
          key(geometricDispatch(id,{vertices:[k]}).missing),key(source.order.filter(x=>x!==k)));
      } else {
        reject('incompatible incidence',()=>geometricDispatch(id,{vertices:[k]}),/incompatible jigsaw vertices/);
      }
    }
  }
}
const {order:orderA}=byId.get('M01');
const {order:orderB}=byId.get('M05');
verify('support-equivalent origin counterexample',[key(orderA),key(orderB),orderA[0],orderB[0]],['0,4,8','0,4,8',0,4]);

// Existing Suite sacred-seal test fixture, with no grant of authority.
const law = 'Φ.CPT.D00.00.A.01.W.C.G.E.55.66.61.00.00.00.01.00000000.7B2A4F.4.7B.2A.54.7.4.12.DS.8.0.0';
const topology = replaySealTopology(compileSealTopology(law));
const hubLinks = topology.edges.filter(edge=>edge.kind==='hub');
verify('twelve distinct hub-to-periphery edges',hubLinks.map(edge=>edge.b).sort(),PERIPHERAL.map(n=>n.id).sort());
for (const edge of hubLinks) {
  verify('hub has own nonangular type',edge,{a:HUB.id,b:edge.b,kind:'hub',angular:false,relation:'INTEGRATION_INTERFACE'});
}
reject('hub cannot dispatch angularly',()=>compileSealRoute(law,[HUB.id,PERIPHERAL[0].id]),/hub has no angular sector/);
const endpoints = [PERIPHERAL[0],PERIPHERAL[4]];
const edge = topology.edges.find(e=>e.a===endpoints[0].id&&e.b===endpoints[1].id);
const forward = replaySealRoute(edge.forward), reverse = replaySealRoute(edge.reverse);
verify('peripheral ordered forward and inverse',
  [edge.angular,forward.start,forward.end,reverse.start,reverse.end],[true,0,4,4,0]);
const roleValues = JSON.parse(execFileSync('python3',['-B','-c',
  'import json, runpy, sys; p=runpy.run_path(sys.argv[1]); print(json.dumps([p["triadic_role"](k) for k in range(12)]))',
  resolve(suite,'runtime/obsidian_fulgurite/rk3_adapter.py')],{encoding:'utf8'}));
const roles = vertices.map(({id,coordinates:{k,campusRole}})=>{
  verify('Campus role preserved',campusRole,Math.floor(k/4));
  verify('RK3 adapter anchor role preserved',roleValues[k],({0:'Witness',4:'Shadow',8:'Echo'})[k]??'Unassigned');
  return {id,campus:{profile:'SGT-MASTER-01-floor',index:campusRole},rk3:{profile:'RK3.0-anchor-label',label:roleValues[k]}};
});

// Candidate witness profile: one bit selects a lift given an exact base chart.
// RIV paths encode occurrence and angle separately. The angle is an exact tick
// carried into a finer radix-12 representation; arbitrary fine-cell action is out of scope.
const angularAt = (tick, depth) => {
  const value = (BigInt(tick)*12n**BigInt(depth))/24n;
  return {profile:'RIV-0-address/1',value:value.toString(),depth};
};
const exactTick = (address) => {
  decodeRivAddress(address);
  if (address.depth<2) throw new RangeError('C24 angular depth must be at least two');
  const numerator = BigInt(address.value)*24n;
  const denominator = 12n**BigInt(address.depth);
  if (numerator%denominator!==0n) throw new RangeError('outside exact C24 grid');
  return Number(numerator/denominator);
};
function transport(address, {a,b}, liftBit) {
  if (![1,5,7,11].includes(a) || !Number.isInteger(b) || b<0 || b>=12)
    throw new RangeError('canonical base affine pair required');
  const tick=exactTick(address.angle);
  if (liftBit!==0 && liftBit!==1) throw new RangeError('exact replay requires a lift bit');
  return {angle:angularAt(mod((a+12*liftBit)*tick+2*b,24),address.angle.depth),occurrence:address.occurrence};
}
const parentOccurrence=encodeRivAddress([0,5]), childOccurrence=encodeRivAddress([0,5,0]);
verify('leading-zero parent/child occurrence',parentAddress(decodeRivAddress(childOccurrence)),decodeRivAddress(parentOccurrence));
for (const a of [1,5,7,11]) for (const b of range(12)) for (const t of range(24)) {
  const parent={angle:angularAt(t,2),occurrence:parentOccurrence};
  const child={angle:angularAt(t,3),occurrence:childOccurrence};
  const parentResults=[0,1].map(bit=>transport(parent,{a,b},bit));
  const childResults=[0,1].map(bit=>transport(child,{a,b},bit));
  for (const bit of [0,1]) {
    const p=parentResults[bit],c=childResults[bit];
    verify('exact-angle re-encoding commutes with transport',
      [p.angle.depth,c.angle.depth,exactTick(c.angle),BigInt(c.angle.value)],
      [2,3,exactTick(p.angle),12n*BigInt(p.angle.value)]);
    verify('transport conserves occurrence and ancestry',
      [p.occurrence,c.occurrence,parentAddress(decodeRivAddress(c.occurrence))],
      [parentOccurrence,childOccurrence,decodeRivAddress(parentOccurrence)]);
  }
  const [u,v]=childResults.map(r=>exactTick(r.angle));
  verify(t%2===0?'even lift agreement':'odd lift opposition',mod(v-u,24),t%2===0?0:12);
  if (t%2===0) verify('commutation with Z12 projection',u/2,mod(a*(t/2)+b,12));
}
const sample={angle:angularAt(1,3),occurrence:childOccurrence};
const base={a:5,b:0};
reject('missing lift witness rejected by exact replay',()=>transport(sample,base),/lift bit/);
reject('invalid lift rejected',()=>transport(sample,base,2),/lift bit/);
reject('invalid base pair rejected',()=>transport(sample,{a:13,b:0},0),/canonical base/);
reject('insufficient angular depth rejected',()=>transport({...sample,angle:angularAt(2,1)},base,0),/at least two/);
reject('off-grid refinement rejected',()=>transport({...sample,angle:{...sample.angle,value:'1'}},base,0),/exact C24 grid/);
const alternatives=[0,1].map(liftBit=>({liftBit,result:transport(sample,base,liftBit)}));
verify('omitting lift would leave two different replay outcomes',alternatives.map(x=>exactTick(x.result.angle)),[5,17]);

console.log(JSON.stringify({tag:'Source-stated',counts,total:Object.values(counts).reduce((a,b)=>a+b,0),
  witnesses:{supportEquivalent:[orderA,orderB],hub:hubLinks[0],peripheral:{from:forward.start,to:forward.end},roles,
    mixedReplay:{input:sample,base,alternatives}}},null,2));
