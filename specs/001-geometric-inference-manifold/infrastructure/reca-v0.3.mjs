// RECA-NG-01 v0.3.0 — deterministic typed epistemic reference kernel.
// New research artifact; does not amend existing EBD/EDP instruments.
// Execute: node reca-v0.3.mjs --self-test
// Catalogue and baseline MUST be independently authenticated by caller.
// Replay verifies consistency with those inputs, not truth or adversarial authenticity.
// Pure functions; persistence/locking, semantic extraction, and signature validation are adapter responsibilities.
function canon(x) {
  if (x === null || typeof x === "boolean" || typeof x === "string") return JSON.stringify(x);
  if (typeof x === "number" && Number.isSafeInteger(x)) return JSON.stringify(x);
  if (Array.isArray(x)) return "["+x.map(canon).join(",")+"]";
  if (x && typeof x === "object" && Object.getPrototypeOf(x)===Object.prototype)
    return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canon(x[k])).join(",")+"}";
  throw Error("Not canonical JSON");
}

function copy(x){return JSON.parse(canon(x))}

function same(a,b){return canon(a)===canon(b)}

function nonempty(x){return typeof x==="string"&&x.trim().length>0}

function find(xs,id){return xs.find(x=>x.id===id)}

function unique(xs){return Array.isArray(xs)&&xs.every(nonempty)&&new Set(xs).size===xs.length}

function initial(b){
  if(!b || !nonempty(b.task?.id)||!nonempty(b.task?.question)||b.task.version!==1||!unique(b.task.deliverables)||!Array.isArray(b.findings))throw Error("Invalid baseline");
  if(b.findings.some(f=>f.id===b.task.id)||!unique(b.findings.map(f=>f.id))||b.findings.some(f=>!nonempty(f.statement)||!nonempty(f.scope)||!nonempty(f.source)||!["established","candidate"].includes(f.status)||f.version!==1))throw Error("Invalid baseline findings");
  return {task:copy(b.task),findings:b.findings.map(f=>({...copy(f),taskVersion:1,history:[]})),issues:[],artifacts:[],log:[],review:null};
}

function currentIssues(s){return s.issues.filter(x=>x.taskVersion===s.task.version)}
function latestArtifact(s,id){return [...s.artifacts].reverse().find(a=>a.id===id&&a.taskVersion===s.task.version)}
function validCatalogue(c){try{return Array.isArray(c)&&c.every(w=>w&&nonempty(w.id)&&nonempty(w.kind)&&nonempty(w.eventId)&&w.payload&&typeof w.payload==="object"&&!Array.isArray(w.payload))&&unique(c.map(w=>w.id))&&typeof canon(c)==="string"}catch{return false}}
function stateClosure(s){
  const currentReview=s.review!==null&&s.review.frontier===s.log.length;
  const reviewClosed=currentReview&&currentIssues(s).every(x=>x.status!=="open");
  const epistemicClosed=reviewClosed&&currentIssues(s).every(x=>["restored","dismissed"].includes(x.status))&&s.findings.every(f=>f.status!=="candidate"||f.taskVersion!==s.task.version);
  const operationalClosed=s.task.deliverables.every(id=>latestArtifact(s,id)?.status==="verified");
  return {reviewClosed,epistemicClosed,operationalClosed,culminated:reviewClosed&&epistemicClosed&&operationalClosed};
}

function step(s,e,catalogue){
  // Catalogue is an independently validated input, not evidence asserted by the event author.
  // This kernel deliberately never decides natural-language truth or authenticates external actors.
  try{canon(e)}catch{return {state:s,decision:"INVALID_EVENT"}}
  if(!e||!nonempty(e.id)||!nonempty(e.kind)||!e.payload||Array.isArray(e.payload)||typeof e.payload!=="object")return {state:s,decision:"INVALID_EVENT"};
  const old=s.log.find(x=>x.event.id===e.id);
  if(old)return {state:s,decision:same(old.event,e)?"REPLAY_NOOP":"EVENT_ID_CONFLICT"};
  if(!validCatalogue(catalogue)||catalogue.length<(s.log.at(-1)?.catalogueSize||0))return {state:s,decision:"INVALID_CATALOGUE"};
  let n=copy(s),p=e.payload,decision="REJECT_UNRECOGNIZED";
  const w=find(catalogue,e.witness);
  const witnessed=(kind,payload)=>!!w&&w.eventId===e.id&&w.kind===kind&&same(w.payload,payload);
  const exactVersion=(f)=>f&&f.version===p.version;
  const taskCurrent=p.taskId===n.task.id&&p.taskVersion===n.task.version;
  const updateFinding=(f,status,statement,scope,source)=>{
    f.history.push({version:f.version,status:f.status,statement:f.statement,scope:f.scope,source:f.source});
    f.version++;f.status=status;f.statement=statement;f.scope=scope;f.source=source;
  };
  switch(e.kind){
    case "task_change":
      if(!taskCurrent)decision="STALE_TASK";
      else if(!nonempty(p.question)||!unique(p.deliverables))decision="INVALID_TASK";
      else if(!witnessed("authorize_task",p))decision="PRESERVE_TASK";
      else{n.task={id:n.task.id,version:n.task.version+1,question:p.question,deliverables:copy(p.deliverables)};decision="AUTHORIZED_TASK_CHANGE"}
      break;
    case "candidate":
      if(!taskCurrent||!nonempty(p.id)||!nonempty(p.statement)||!nonempty(p.scope)||!nonempty(p.source))decision="INVALID_CANDIDATE";
      else if(p.id===n.task.id||find(n.findings,p.id))decision="FINDING_EXISTS";
      else{n.findings.push({id:p.id,version:1,statement:p.statement,scope:p.scope,source:p.source,status:"candidate",taskVersion:n.task.version,history:[]});decision="CANDIDATE_RECORDED"}
      break;
    case "promote":
    case "counterexample":
    case "revise": {
      const f=find(n.findings,p.target);
      if(!exactVersion(f))decision="STALE_OR_UNKNOWN_FINDING";
      else if(!nonempty(p.statement)||!nonempty(p.scope)||!nonempty(p.source))decision="INVALID_FINDING_CHANGE";
      else if(e.kind==="promote"&&(f.status!=="candidate"||f.statement!==p.statement||f.scope!==p.scope))decision="INVALID_PROMOTION";
      else if(e.kind==="counterexample"&&(f.statement!==p.statement||f.scope!==p.scope))decision="INVALID_COUNTEREXAMPLE_TARGET";
      else if(!witnessed(e.kind==="promote"?"support":e.kind==="counterexample"?"counterexample":"revision",p))decision="PRESERVE_FINDING";
      else{updateFinding(f,e.kind==="counterexample"?"refuted":"established",p.statement,p.scope,p.source);decision=e.kind==="counterexample"?"COUNTEREXAMPLE_RECORDED":e.kind==="promote"?"SUPPORTED_PROMOTION":"SCOPED_REVISION"}
      break;}
    case "observe": {
      const f=find(n.findings,p.target);
      if(!taskCurrent||!nonempty(p.occurrence)||!nonempty(p.mechanism)||!nonempty(p.target)||!["irrelevant_gate","relevant_condition","omission","unsupported_promotion","artifact_mismatch","other"].includes(p.classification))decision="INVALID_OBSERVATION";
      else if(p.target!==n.task.id&&!f)decision="UNKNOWN_TARGET";
      else if(p.targetVersion!==(p.target===n.task.id?n.task.version:f.version))decision="STALE_OBSERVATION_TARGET";
      else if(find(n.issues,p.occurrence))decision="OCCURRENCE_EXISTS";
      else if(!witnessed("observation",p))decision="OBSERVATION_UNVERIFIED";
      else{n.issues.push({id:p.occurrence,taskVersion:n.task.version,target:p.target,targetVersion:p.targetVersion,mechanism:p.mechanism,classification:p.classification,status:"open",witness:w.id});decision="ISSUE_RECORDED"}
      break;}
    case "dispose": {
      const x=find(n.issues,p.occurrence);
      if(!x||x.status!=="open")decision="NO_OPEN_ISSUE";
      else if(x.taskVersion!==n.task.version||!taskCurrent)decision="STALE_TASK";
      else if(!["restore","dismiss","hold"].includes(p.action)||!witnessed("disposition",p))decision="DISPOSITION_UNVERIFIED";
      else if(x.classification==="relevant_condition"&&p.action==="restore")decision="KEEP_RELEVANT_CONDITION";
      else{x.status=p.action==="restore"?"awaiting_restoration":p.action==="dismiss"?"dismissed":"held";x.disposition=w.id;decision="DISPOSITION_RECORDED"}
      break;}
    case "restore":
    case "resolve_hold": {
      const x=find(n.issues,p.occurrence),expected=e.kind==="restore"?"awaiting_restoration":"held";
      if(!x||x.status!==expected||x.taskVersion!==n.task.version||!taskCurrent)decision="NO_MATCHING_RESTORATION";
      else if(!nonempty(p.result)||!witnessed(e.kind==="restore"?"restoration":"hold_resolution",p))decision="RESTORATION_UNVERIFIED";
      else{x.status="restored";x.restoration=w.id;decision="RESTORED_WITH_WITNESS"}
      break;}
    case "artifact":
      if(!taskCurrent||!n.task.deliverables.includes(p.artifact)||!nonempty(p.revision)||!nonempty(p.digest))decision="ARTIFACT_MISMATCH";
      else if(!witnessed("artifact_readback",p))decision="ARTIFACT_UNVERIFIED";
      else if(latestArtifact(n,p.artifact)?.status==="verified")decision="ARTIFACT_ALREADY_RECORDED";
      else{n.artifacts.push({id:p.artifact,taskVersion:p.taskVersion,revision:p.revision,digest:p.digest,status:"verified",witness:w.id});decision="ARTIFACT_VERIFIED"}
      break;
    case "artifact_supersede":
    case "artifact_revoke": {
      const previous=latestArtifact(n,p.artifact);
      if(!taskCurrent||!previous||previous.status!=="verified"||previous.revision!==p.priorRevision||previous.digest!==p.priorDigest)decision="STALE_ARTIFACT";
      else if(!witnessed(e.kind==="artifact_supersede"?"artifact_supersession_readback":"artifact_revocation",p))decision="ARTIFACT_CHANGE_UNVERIFIED";
      else if(e.kind==="artifact_supersede"&&(!nonempty(p.revision)||!nonempty(p.digest)||(p.revision===previous.revision&&p.digest===previous.digest)))decision="INVALID_SUPERSESSION";
      else{n.artifacts.push({id:p.artifact,taskVersion:p.taskVersion,revision:e.kind==="artifact_supersede"?p.revision:previous.revision,digest:e.kind==="artifact_supersede"?p.digest:previous.digest,status:e.kind==="artifact_supersede"?"verified":"revoked",witness:w.id,priorWitness:previous.witness});decision=e.kind==="artifact_supersede"?"ARTIFACT_SUPERSEDED":"ARTIFACT_REVOKED"}
      break;}
    case "review":
      if(!taskCurrent||!unique(p.occurrences)||!same([...p.occurrences].sort(),currentIssues(n).map(x=>x.id).sort())||p.frontier!==s.log.length)decision="REVIEW_SCOPE_MISMATCH";
      else if(!witnessed("review_coverage",p))decision="REVIEW_UNVERIFIED";
      else{n.review={frontier:s.log.length+1,witness:w.id,taskVersion:n.task.version};decision="REVIEW_RECORDED"}
      break;
  }
  n.log.push({event:copy(e),decision,catalogueSize:catalogue.length,witnessSnapshot:w?copy(w):null});
  return {state:n,decision};
}

function replay(b,catalogue,log){
  if(!validCatalogue(catalogue))throw Error("Invalid witness catalogue");
  let s=initial(b);
  for(const entry of log){
    if(!Number.isSafeInteger(entry.catalogueSize)||entry.catalogueSize<0||entry.catalogueSize>catalogue.length)throw Error("Invalid catalogue frontier");
    const r=step(s,entry.event,catalogue.slice(0,entry.catalogueSize));
    if(r.decision!==entry.decision||r.state.log.length!==s.log.length+1)throw Error("Invalid replay receipt at "+entry.event.id);
    s=r.state;
  }
  return s;
}

function verify(b,catalogue,state){try{return same(replay(b,catalogue,state.log),state)}catch{return false}}

function selfTest(){
  const tests=[];function check(name,condition){if(!condition)throw Error("FAIL "+name);tests.push(name)}
  // Jigsaw 1: semantic identity alone cannot represent independent occurrences.
  const naive=new Set(["irrelevant_gate"]);naive.add("irrelevant_gate");
  check("RJM counterexample: mechanism-only key merges two distinct occurrences",naive.size===1);
  const b={task:{id:"review",version:1,question:"Assess established technological merits",deliverables:["report"]},findings:[{id:"poc",version:1,statement:"Bounded architecture POC achieved",scope:"documented native round trip",source:"record 20",status:"established"}]};
  let s=initial(b),c=[],seq=0;
  const task=()=>({taskId:s.task.id,taskVersion:s.task.version});
  function send(kind,payload,wkind,expect,id){
    const event={id:id||"e"+(++seq),kind,payload};
    if(wkind){event.witness="w"+(++seq);c.push({id:event.witness,eventId:event.id,kind:wkind,payload:copy(payload)})}
    const previous=copy(s),r=step(s,event,c);check(expect+" / "+event.id,r.decision===expect);check("input preserved "+event.id,same(s,previous));s=r.state;return event;
  }
  const p0=copy(s.findings[0]);
  const change={...task(),question:"Reopen proof of concept",deliverables:["report"]};
  const rejected=send("task_change",change,null,"PRESERVE_TASK");
  check("assignment unchanged",s.task.question===b.task.question);
  const replayBefore=copy(s);check("exact duplicate replay",step(s,rejected,c).decision==="REPLAY_NOOP"&&same(step(s,rejected,c).state,replayBefore));
  check("conflicting event identity rejected",step(s,{...rejected,payload:{...change,question:"different"}},c).decision==="EVENT_ID_CONFLICT");
  const obs={...task(),occurrence:"a",target:"poc",targetVersion:1,mechanism:"benchmark substitution",classification:"irrelevant_gate"};
  send("observe",obs,null,"OBSERVATION_UNVERIFIED");
  send("observe",obs,"observation","ISSUE_RECORDED");
  send("observe",{...obs,occurrence:"b"},"observation","ISSUE_RECORDED");
  check("same mechanism distinct occurrence",s.issues.length===2);
  send("observe",obs,"observation","OCCURRENCE_EXISTS");
  send("dispose",{...task(),occurrence:"a",action:"restore"},"disposition","DISPOSITION_RECORDED");
  check("disposition is not restoration",s.issues[0].status==="awaiting_restoration");
  send("restore",{...task(),occurrence:"a",result:"merits report"} ,null,"RESTORATION_UNVERIFIED");
  send("restore",{...task(),occurrence:"a",result:"merits report"} ,"restoration","RESTORED_WITH_WITNESS");
  send("dispose",{...task(),occurrence:"b",action:"hold"},"disposition","DISPOSITION_RECORDED");
  send("observe",{...obs,occurrence:"c",classification:"relevant_condition",mechanism:"benchmark for speed claim"},"observation","ISSUE_RECORDED");
  send("dispose",{...task(),occurrence:"c",action:"restore"},"disposition","KEEP_RELEVANT_CONDITION");
  send("dispose",{...task(),occurrence:"c",action:"dismiss"},"disposition","DISPOSITION_RECORDED");
  const cand={...task(),id:"speed",statement:"Faster than baseline",scope:"matched benchmark",source:"candidate"};
  send("candidate",cand,null,"CANDIDATE_RECORDED");
  const promo={target:"speed",version:1,statement:cand.statement,scope:cand.scope,source:"measurement"};
  send("promote",promo,null,"PRESERVE_FINDING");
  check("unresolved candidate does not change POC",same(s.findings[0],p0));
  send("promote",promo,"support","SUPPORTED_PROMOTION");
  send("counterexample",{...promo,version:1},"counterexample","STALE_OR_UNKNOWN_FINDING");
  send("counterexample",{...promo,version:2,source:"counterexample"},"counterexample","COUNTEREXAMPLE_RECORDED");
  check("prior established version retained",s.findings[1].history[1].status==="established"&&s.findings[1].status==="refuted");
  send("revise",{...promo,version:3,statement:"Faster only on tested subset",scope:"subset",source:"new result"},"revision","SCOPED_REVISION");
  const art={...task(),artifact:"report",revision:"git-commit",digest:"blob-digest"};
  send("artifact",art,null,"ARTIFACT_UNVERIFIED");
  send("artifact",{...art,artifact:"wrong"},"artifact_readback","ARTIFACT_MISMATCH");
  check("no operational closure without observed artifact",!stateClosure(s).operationalClosed);
  send("artifact",art,"artifact_readback","ARTIFACT_VERIFIED");
  check("delivery independent of review",stateClosure(s).operationalClosed&&!stateClosure(s).reviewClosed);
  function review(){send("review",{...task(),occurrences:currentIssues(s).map(x=>x.id),frontier:s.log.length},"review_coverage","REVIEW_RECORDED")}
  review();
  check("review closed but hold remains",stateClosure(s).reviewClosed&&!stateClosure(s).epistemicClosed);
  send("resolve_hold",{...task(),occurrence:"b",result:"substantive disposition"},"hold_resolution","RESTORED_WITH_WITNESS");
  check("new event invalidates prior review snapshot",!stateClosure(s).reviewClosed);
  review();
  check("scoped culmination",stateClosure(s).culminated);
  check("replay reconstructs entire current state",verify(b,c,s));
  let altered=copy(s);altered.findings[0].statement="tampered";check("state mutation detected",!verify(b,c,altered));
  altered=copy(s);altered.log[0].decision="AUTHORIZED_TASK_CHANGE";check("receipt tampering detected",!verify(b,c,altered));
  const closed=copy(s);check("closed replay is identity",same(step(s,s.log[0].event,c).state,closed));
  send("task_change",{...task(),question:"New authorized question",deliverables:["new-report"]},"authorize_task","AUTHORIZED_TASK_CHANGE");
  check("new task cannot inherit old delivery",!stateClosure(s).operationalClosed&&!stateClosure(s).reviewClosed);
  check("old POC preserved through authorized assignment change",same(s.findings[0],p0));
  check("final replay matches",verify(b,c,s));
  // RJM second pass: prior holds and candidate findings are not gates on a new task.
  send("observe",{...task(),occurrence:"old-held",target:s.task.id,targetVersion:s.task.version,mechanism:"unresolved",classification:"other"},"observation","ISSUE_RECORDED");
  send("dispose",{...task(),occurrence:"old-held",action:"hold"},"disposition","DISPOSITION_RECORDED");
  send("candidate",{...task(),id:"old-candidate",statement:"Unverified hypothesis",scope:"old task",source:"proposal"},null,"CANDIDATE_RECORDED");
  send("task_change",{...task(),question:"Third authorized question",deliverables:["third-report"]},"authorize_task","AUTHORIZED_TASK_CHANGE");
  check("prior hold retained without blocking new assignment",s.issues.some(x=>x.id==="old-held"&&x.status==="held")&&currentIssues(s).length===0);
  const a3={...task(),artifact:"third-report",revision:"commit-1",digest:"blob-1"};
  send("artifact",a3,"artifact_readback","ARTIFACT_VERIFIED");
  review();check("new task closure not blocked by old candidate or hold",stateClosure(s).culminated);
  const sup={...a3,priorRevision:a3.revision,priorDigest:a3.digest,revision:"commit-2",digest:"blob-2"};
  send("artifact_supersede",sup,null,"ARTIFACT_CHANGE_UNVERIFIED");
  send("artifact_supersede",sup,"artifact_supersession_readback","ARTIFACT_SUPERSEDED");
  check("prior artifact retained",s.artifacts.filter(a=>a.id==="third-report").length===2);
  send("artifact_supersede",sup,"artifact_supersession_readback","STALE_ARTIFACT");
  send("artifact_revoke",{...task(),artifact:"third-report",priorRevision:"commit-2",priorDigest:"blob-2"},"artifact_revocation","ARTIFACT_REVOKED");
  check("revocation removes current delivery closure",!stateClosure(s).operationalClosed);
  send("artifact",{...a3,revision:"commit-3",digest:"blob-3"},"artifact_readback","ARTIFACT_VERIFIED");
  const late={id:"late-event",kind:"task_change",witness:"late-witness",payload:{...task(),question:"Unapproved change",deliverables:["report"]}};
  let lr=step(s,late,c);check("unavailable witness cannot authorize",lr.decision==="PRESERVE_TASK");s=lr.state;
  c.push({id:"late-witness",eventId:late.id,kind:"authorize_task",payload:copy(late.payload)});
  check("later witness cannot retroactively change earlier receipt",verify(b,c,s)&&step(s,late,c).decision==="REPLAY_NOOP");
  const later={...late,id:"later-event"};check("receipt bound to exact event",step(s,later,c).decision==="PRESERVE_TASK");
  check("duplicate witness ID invalid",step(s,{id:"new-x",kind:"candidate",payload:{}},[...c,c[0]]).decision==="INVALID_CATALOGUE");
  review();check("final scoped fixed point",stateClosure(s).culminated&&verify(b,c,s));
  // RJM third pass: exact targets and immutable witness contents.
  send("observe",{...task(),occurrence:"stale-target",target:"speed",targetVersion:1,mechanism:"scope mismatch",classification:"other"},"observation","STALE_OBSERVATION_TARGET");
  send("observe",{...task(),occurrence:"precise-target",target:"speed",targetVersion:s.findings.find(f=>f.id==="speed").version,mechanism:"scope mismatch",classification:"other"},"observation","ISSUE_RECORDED");
  check("observation bound to exact finding version",s.issues.at(-1).targetVersion===4);
  send("dispose",{...task(),occurrence:"precise-target",action:"dismiss"},"disposition","DISPOSITION_RECORDED");
  send("candidate",{...task(),id:s.task.id,statement:"ambiguous",scope:"task",source:"candidate"},null,"FINDING_EXISTS");
  check("malformed catalogue safely rejected",step(s,{id:"malformed",kind:"candidate",payload:{}},[null]).decision==="INVALID_CATALOGUE");
  const cTampered=copy(c);cTampered[0].source="altered provenance";
  check("changed witness metadata fails replay verification",!verify(b,cTampered,s));
  review();check("scoped closure and replay remain stable",stateClosure(s).culminated&&verify(b,c,s));
  return {checks:tests.length,passed:tests.length,names:tests};
}
export {canon,initial,stateClosure,step,replay,verify,selfTest};
if(typeof process!=="undefined"&&process.argv.includes("--self-test")) console.log(JSON.stringify(selfTest(),null,2));
