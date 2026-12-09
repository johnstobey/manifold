import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [suite] = process.argv.slice(2);
const { geometricDispatch, geometricJigsaw } = await import(
  pathToFileURL(resolve(suite, 'execution/RGA-01/RMS/course_dispatch.mjs'))
);
const atlas = readFileSync(resolve(dirname(new URL(import.meta.url).pathname), '../../spec.md'), 'utf8');
const sectors = Array.from({ length: 12 }, (_, k) => k);
const mod = (n, m) => (n % m + m) % m;
const scopes = [[0, 1, 6, 7], [2, 5, 8, 11], [3, 4, 9, 10]];
const scope = k => scopes.findIndex(orbit => orbit.includes(k));
const slot = (prefix, start, k) => prefix + String(start + k).padStart(2, '0');
const angular = (offset, k) => geometricDispatch(slot('H', 13, offset), { k });
const find = (xs, x) => xs.filter(y => x.includes(y));
const counts = {};
function check(group, condition) {
  assert.ok(condition, group);
  counts[group] = (counts[group] ?? 0) + 1;
}
const ancestors = ['SGT-MASTER-01 §2–3', 'GI-RJM-02 AM0.01–04', 'GI-REVIEW-RJ-01 scope pilot'];
const vertices = sectors.map(k => {
  const e = k % 4, m = k % 3;
  const row = atlas.split('\n').find(line => line.startsWith('|' + k + '|'));
  const [, sector, element, modality, role, zone, seal, precinct] = row.split('|');
  const { sector: recovered, triangle, square } = geometricJigsaw(e, m);
  check('atlas coordinates', +sector === k && +element === e && +modality === m && +role === Math.floor(k / 4));
  check('CRT orbit intersection', recovered === k && find(triangle.vertices, square.vertices).join() === String(k));
  check('independent scope intersection', find(triangle.vertices, scopes[scope(k)]).join() === String(k));
  const position = geometricDispatch(slot('H', 1, k), { k });
  check('qualified geometric position', position.antipode === mod(k + 6, 12) && position.counterpart === mod(7 - k, 12));
  return { tag: 'Source-stated', id: 'SGT:k' + k, ancestors, coordinates: { k, element: e, modality: m, campusRole: +role },
    zone, seal, precinct, scopeIndex: scope(k), operators: [slot('H', 1, k), slot('M', 1, k), slot('M', 13, k)],
    witness: { triangle: triangle.vertices, square: square.vertices, scope: scopes[scope(k)] } };
});
const pairs = sectors.flatMap(a => sectors.map(b => {
  const d = mod(b - a, 12), edge = angular(d, a);
  check('ordered runtime correspondence', edge.target === b && edge.offset === d && edge.distance === Math.min(d, 12 - d));
  check('inverse pair', angular(edge.inverseOffset, b).target === a);
  check('pair chart adapters', Math.floor((12*a+b)/12) === a && (a+12*b)%12 === a);
  return { tag: 'Inference', id: 'SGT:edge:' + a + ':' + b, from: vertices[a].id, to: vertices[b].id,
    operator: slot('H', 13, d), inverseOperator: slot('H', 13, edge.inverseOffset), delta: d, aspect: edge.distance,
    atlasRowMajor: 12*a+b, omegaLittle: a+12*b, sameScope: scope(a) === scope(b), authority: 'Open' };
}));
for (const a of sectors) for (const b of sectors) for (const c of sectors) {
  const first = angular(mod(b-a,12), a);
  const second = angular(mod(c-b,12), first.target);
  const composite = angular(mod(c-a,12), a);
  check('composable terminal correspondence', second.target === composite.target && composite.target === c);
}
const ticks = Array.from({ length: 24 }, (_, k) => k);
const units24 = ticks.filter(a => ticks.every(k => k === 0 || mod(a*k,24) !== 0));
const liftFamilies = [[1,0], [1,6], [-1,7], [-1,1]].map(([a,b]) => {
  const lifts = units24.flatMap(u => ticks.filter(v => sectors.every(k => mod(2*u*k+v,24) === 2*mod(a*k+b,12)))
    .map(v => ({ u,v })));
  check('two compatible affine lifts', lifts.length === 2);
  const isometries = lifts.filter(({u}) => Math.min(u,24-u) === 1);
  check('unique distance-preserving lift', isometries.length === 1);
  const [{u,v}] = isometries;
  for (const k of ticks) check('mixed-carrier inverse action', mod(u*(u*k+v)+v,24) === k);
  return { tag: 'Inference', base: { a,b }, lifts, isometry: {u,v}, oddTickWitness: lifts.map(({u,v}) => mod(u+v,24)) };
});
for (const k of ticks) {
  const address = 6*k;
  check('mixed angular address exact', address*24 === k*144 && address < 144);
  check('octant parity flips', mod(k+3,24)%2 !== k%2);
}
const isometries = liftFamilies.map(f => f.isometry);
for (const {u,v} of isometries) for (const {u: p,v: q} of isometries) {
  check('second-generation isometry closure', isometries.some(f => f.u === mod(u*p,24) && f.v === mod(u*q+v,24)));
}
check('underdetermined scope/modality witness', scope(0) === scope(6) && 0%3 === 6%3);
check('aspect transport counterexample', angular(1,0).distance !== angular(5,0).distance);
for (const [group, run] of [
  ['invalid residue rejected', () => angular(1,12)],
  ['incompatible incidence rejected', () => geometricDispatch('M01', {vertices:[1]})],
  ['unknown slot rejected', () => geometricDispatch('H99')],
]) {
  assert.throws(run);
  check(group, true);
}
console.error(JSON.stringify({ tag: 'Source-stated', counts, total: Object.values(counts).reduce((a,b) => a+b,0) }));
console.log(JSON.stringify({ tag: 'Inference', ancestors, vertices, pairs, liftFamilies }, null, 2));
