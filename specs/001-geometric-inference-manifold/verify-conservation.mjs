#!/usr/bin/env node
// GM-01 read-only baseline drift detector. Run at repository root:
// node specs/001-geometric-inference-manifold/verify-conservation.mjs
// Examines committed HEAD, not uncommitted work. A failure requires explicit
// source-bound review; it does not adjudicate or authorize amendments.
import { execFileSync } from "node:child_process";
const base="15c36533f01a1ddbb7f6449193ab2bde68e212aa";
const anchor="a4126b76b1b883686f1ac37af98d7ba785d99fb0";
const dir="specs/001-geometric-inference-manifold/";
const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:32*1024*1024});
function tree(ref){
 return Object.fromEntries(git("ls-tree","-r","-z",ref).split("\0").filter(Boolean).map(x=>{
  const i=x.indexOf("\t");const [,type,sha]=x.slice(0,i).split(" ");
  return [x.slice(i+1),type==="blob"?sha:null];
 }).filter(x=>x[1]));
}
const read=(ref,path)=>git("show",ref+":"+path);
function verify(baseline,current,originalSpec,currentSpec,originalTasks,currentTasks,originalLock,currentLock,originalGov,currentGov){
 const errors=[];
 for(const [path,sha] of Object.entries(baseline))if(current[path]!==sha)errors.push("Conserved blob changed or missing: "+path);
 const rows=s=>s.split(/\r?\n/).filter(x=>/^\|\s*GM-R\d+\s*\|/.test(x)).map(x=>x.trim());
 const tasks=s=>s.split(/\r?\n/).filter(x=>/^- \[[ xX]\] (GM-[DR]\d+|Shared RAV-)/.test(x)).map(x=>x.replace(/^- \[[ xX]\]/,"- [ ]").trim());
 for(const [label,old,next] of [["requirement",rows(originalSpec),rows(currentSpec)],["task",tasks(originalTasks),tasks(currentTasks)]]){
  for(const x of old)if(next.filter(y=>y===x).length!==1)errors.push("Missing, altered or duplicated "+label+": "+x);
  if(next.length!==old.length)errors.push("Unreviewed "+label+" count change");
 }
 if(originalLock!==currentLock)errors.push("Source lock changed; explicit review required");
 if(originalGov!==currentGov)errors.push("Governance adapter changed; explicit review required");
 return errors;
}
try {
 const errors=verify(tree(base),tree("HEAD"),read(anchor,dir+"spec.md"),read("HEAD",dir+"spec.md"),read(anchor,dir+"tasks.md"),read("HEAD",dir+"tasks.md"),read(anchor,dir+"source-lock.json"),read("HEAD",dir+"source-lock.json"),read(anchor,".specify/memory/constitution.md"),read("HEAD",".specify/memory/constitution.md"));
 if(errors.length){for(const error of errors)console.error(error);process.exitCode=1;}
 else console.log("PASS: conserved publication blobs and pinned requirement/task/source/governance records. Checkbox status is not evidence of acceptance.");
} catch(error){console.error("Verification unavailable:",error.message);process.exitCode=2;}
