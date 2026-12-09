import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const suite = resolve(process.argv[2]);
const pin = 'a992c82a42a96235a5b93957c4325be4d5c51942';
assert.equal(execFileSync('git', ['-C', suite, 'rev-parse', 'HEAD'], {encoding: 'utf8'}).trim(), pin);
assert.equal(execFileSync('git', ['-C', suite, 'status', '--porcelain', '--untracked-files=no'], {encoding: 'utf8'}), '');
const { geometricDispatch, correspondence } = await import(
  pathToFileURL(resolve(suite, 'execution/RGA-01/RMS/course_dispatch.mjs'))
);
const base = JSON.parse(readFileSync(new URL('../turn-1/relational-field.json', import.meta.url)));
const mod = (x,n) => ((x % n) + n) % n;
const range = n => Array.from({length:n}, (_,k) => k);
const sectors = range(12), ticks = range(24);
const slot = (prefix,n) => prefix + String(n).padStart(2,'0');
const angular = (d,k) => geometricDispatch(slot('H',13 + d), {k});
const names = correspondence().slots;
const counts = {};
function check(group, condition) {
  assert.ok(condition, group);
  counts[group] = (counts[group] ?? 0) + 1;
}
const key = xs => [...new Set(xs)].sort((a,b) => a-b).join(',');
const census = (entries, fingerprint) => {
  const classes = new Map();
  for (const entry of entries) {
    const signature = fingerprint(entry);
    const members = classes.get(signature) ?? [];
    members.push(entry.id);
    classes.set(signature, members);
  }
  return [...classes].map(([signature,members]) => ({signature,members}));
};

check('registry population', names.length === 48 && new Set(names.map(row => row.slot)).size === 48);
check('predecessor population', base.vertices.length === 12 && base.pairs.length === 144);
const positions = sectors.map(k => {
  const id = slot('H', k+1);
  const position = geometricDispatch(id, {k});
  const {element,modality} = base.vertices[k].coordinates;
  check('position witnesses', position.sector === k && position.element === element && position.modality === modality &&
    position.antipode === mod(k+6,12) && position.counterpart === mod(7-k,12));
  assert.throws(() => geometricDispatch(id,{k:mod(k+1,12)}));
  check('position rejects conflicting input', true);
  return {id, position};
});
const translations = sectors.map(d => ({
  id: slot('H',13+d), images: sectors.map(k => {
    const edge = angular(d,k);
    check('angular first order', edge.origin === k && edge.target === mod(k+d,12) &&
      edge.distance === Math.min(d,12-d) && edge.inverseOffset === mod(-d,12));
    check('angular inverse', angular(edge.inverseOffset,edge.target).target === k);
    return edge.target;
  })
}));
const incidence = [4,3].flatMap((step,family) => sectors.map(k => {
  const id = slot('M',1+12*family+k);
  const orbit = geometricDispatch(id);
  check('incidence support', orbit.origin === k && orbit.step === step &&
    key(orbit.vertices) === key(sectors.filter(x => x%step === k%step)));
  for (const mask of range(2**orbit.vertices.length)) {
    const observed = orbit.vertices.filter((_,i) => mask & (1<<i));
    const completed = geometricDispatch(id,{vertices:observed});
    check('incidence completion', key(completed.missing) === key(orbit.vertices.filter(v=>!observed.includes(v))));
  }
  for (const x of sectors.filter(x => !orbit.vertices.includes(x))) {
    assert.throws(() => geometricDispatch(id,{vertices:[x]}));
    check('incidence rejects incompatible observation', true);
  }
  return {id, step, origin:k, support:key(orbit.vertices), order:orbit.vertices};
}));
const supports = census(incidence, x => x.support);
check('support quotient population', supports.length === 7);
check('24 origin-ordered incidence witnesses', census(incidence, x=>x.order.join(',')).length === 24);
check('12 distinct angular functions', census(translations,x=>x.images.join(',')).length === 12);
for (const d of sectors) for (const e of sectors) for (const k of sectors) {
  check('angular composition', angular(e,angular(d,k).target).target === angular(mod(d+e,12),k).target);
}
for (const t of incidence.filter(x=>x.step===4)) for (const s of incidence.filter(x=>x.step===3)) {
  const intersection = t.order.filter(x=>s.order.includes(x));
  check('incidence intersection', intersection.length===1 && intersection[0]===mod(9*(t.origin%4)+4*(s.origin%3),12));
}

const units = [1,5,7,11];
const affine = units.flatMap(a => sectors.map(b=>({a,b})));
const lifts = affine.flatMap(({a,b})=>[a,a+12].map(u=>({u,v:2*b,a,b})));
const action = ({a,b},k) => mod(a*k+b,12);
const extend = ({u,v},k) => mod(u*k+v,24);
const span = (a,b,n) => Math.min(mod(a-b,n),mod(b-a,n));
for (const p of affine) {
  for (const item of incidence) {
    const transported = item.order.map(k=>action(p,k));
    const observed = geometricDispatch(slot('M',(item.step===4?1:13)+action(p,item.origin))).vertices;
    check('affine transports support', key(transported)===key(observed));
    const orbitLength = 12/item.step;
    const order = range(orbitLength).map(i=>observed[mod(p.a*i,orbitLength)]);
    check('cyclic order transport', transported.join()===order.join());
  }
}
for (const lift of lifts) {
  for (const k of sectors) check('lift restricts to even chart', extend(lift,2*k)===2*action(lift,k));
  const isometric = lift.u===1 || lift.u===23;
  check('unit-step metric discriminator', (span(extend(lift,0),extend(lift,1),24)===1)===isometric);
}
for (const {a,b} of affine) for (const t of ticks) {
  const left = extend({u:a,v:2*b},t), right = extend({u:a+12,v:2*b},t);
  check('lift alternative parity', mod(right-left,24)===(t%2===0?0:12));
}
const liftByParameter = new Map(lifts.map(l=>[l.u+','+l.v,l]));
for (const p of lifts) for (const q of lifts) {
  const composite = liftByParameter.get(mod(p.u*q.u,24)+','+mod(p.u*q.v+p.v,24));
  check('lift closure', !!composite);
  for (const t of ticks) check('full composed action', extend(composite,t)===extend(p,extend(q,t)));
  for (const k of sectors) check('composed restriction', extend(composite,2*k)===2*action(p,action(q,k)));
}
const kernel = lifts.filter(l=>sectors.every(k=>extend(l,2*k)===2*k));
check('restriction kernel', kernel.map(l=>l.u+','+l.v).join(';')==='1,0;13,0');
const witnesses = [1,5,7,11,13,17,19,23].map(u=>({
  u, imageOdd:extend({u,v:0},1), distance:span(0,u,24)
}));
const provenance = names.map(({slot:id,geometricBody,status,historicalIdentity}) => ({
  id, geometricBody, inheritedStatus:status,historicalIdentity
}));
console.log(JSON.stringify({tag:'Inference',positionWitnesses:positions,translations,incidence,supports,
  affineRestriction:{baseActions:affine.length,lifts,kernel,oddTickWitnesses:witnesses},provenance},null,2));
console.error(JSON.stringify({tag:'Source-stated', counts,total:Object.values(counts).reduce((a,b)=>a+b,0)}));
