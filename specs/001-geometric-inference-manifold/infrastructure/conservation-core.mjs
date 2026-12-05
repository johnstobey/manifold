export function check(snapshot,current,linear,previous){
 const errors=[];
 for(const [p,s] of Object.entries(snapshot.blobs))if(current[p]!==s)errors.push("locked blob changed: "+p);
 if(linear.project!==snapshot.project||linear.prototypeActivated!==false)errors.push("scope/activation mismatch");
 if(linear.revision!==snapshot.revision)errors.push("stale or unrelated revision");
 for(const [id,status] of Object.entries(snapshot.statuses)){
  if(linear.statuses[id]!==status)errors.push("unexpected status: "+id);
 }
 for(const [id,parents] of Object.entries(snapshot.blockers)){
  if(JSON.stringify([...(linear.blockers[id]||[])].sort())!==JSON.stringify([...parents].sort()))errors.push("changed dependencies: "+id);
 }
 if(previous&&linear.sequence<=previous.sequence)errors.push("stale or replayed update");
 return errors;
}
export function selfTest(s,checkFn=check){
 const clone=x=>JSON.parse(JSON.stringify(x)), l={project:s.project,revision:s.revision,prototypeActivated:false,statuses:clone(s.statuses),blockers:clone(s.blockers),sequence:2};
 const tests=[];function test(name,mutate,want){let a=clone(s.blobs),b=clone(l);mutate(a,b);let errs=checkFn(s,a,b,{sequence:1});if((errs.length===0)!==want)throw Error(name);tests.push({name,errors:errs});}
 test("baseline",()=>{},true);
 test("deleted requirement",(a)=>delete a["specs/001-geometric-inference-manifold/spec.md"],false);
 test("weakened acceptance",(a)=>a["specs/001-geometric-inference-manifold/spec.md"]="changed",false);
 test("changed plan",(a)=>a["specs/001-geometric-inference-manifold/plan.md"]="changed",false);
 test("changed source lock",(a)=>a["specs/001-geometric-inference-manifold/source-lock.json"]="changed",false);
 test("negative control removed",(a)=>delete a["design-concept/EXPERIMENTAL_VERIFICATION_RECEIPTS.json"],false);
 test("false completion",(a,b)=>b.statuses["RAV-89"]="Done",false);
 test("stale revision",(a,b)=>b.revision="stale",false);
 test("replay sequence",(a,b)=>b.sequence=1,false);
 test("dependency dilution",(a,b)=>b.blockers["RAV-92"]=[],false);
 test("unauthorized activation",(a,b)=>b.prototypeActivated=true,false);
 return tests;
}
