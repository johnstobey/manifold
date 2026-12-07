// Source-constrained phrase composition. No arbitrary lexical placement.
export function phrasePosition(text){
 const normalized=text.toLowerCase().trim().replace(/dynamicreactors?/g,"dynamic reactor");
 const m=normalized.match(/^(?:(individual|family|social) )?(survival|reform)(?: dynamic(?:s)?)?(?: (reactor|guide)(?:s)?)?$/);
 if(!m)return null;
 const [,scope,axis,qualifier]=m;
 if((qualifier==="reactor"&&axis!=="survival")||(qualifier==="guide"&&axis!=="reform"))return null;
 const role=qualifier==="reactor"?"Reactor":qualifier==="guide"?"Guide":axis==="survival"?"Survival":"Reform";
 const scopes=scope?[["individual","family","social"].indexOf(scope)]:[0,1,2];
 const mod=x=>(x%12+12)%12;
 const positions=scopes.map(s=>mod(({Survival:3+4*s,Reactor:9+4*s,Reform:4-4*s,Guide:10-4*s})[role])).sort((a,b)=>a-b);
 return {scope:scope||null,role,positions};
}
export function composeSourcePhrase(hit,lesson,sourceDigest){
 return {lesson,span:hit.byte_span.slice(),sourceDigest,literal:hit.literal,alias:hit.alias,status:hit.status,positions:hit.ring_positions.slice().sort((a,b)=>a-b),thread:[]};
}
const mod=x=>(x%12+12)%12;
const transform=(p,op)=>{if(op==="J")return mod(p+6);if(op==="R")return mod(7-p);throw Error("unsupported operation")};
export function stepPhrase(state,op){
 const positions=state.positions.map(p=>transform(p,op)).sort((a,b)=>a-b);
 return {...state,positions,thread:[...state.thread,{op,before:state.positions.slice(),after:positions.slice()}]};
}
export function rewindPhrase(state){
 let positions=state.positions.slice();
 for(let i=state.thread.length-1;i>=0;i--){const e=state.thread[i];if(JSON.stringify(positions)!==JSON.stringify(e.after))throw Error("thread discontinuity");positions=positions.map(p=>transform(p,e.op)).sort((a,b)=>a-b);if(JSON.stringify(positions)!==JSON.stringify(e.before))throw Error("inverse mismatch")}
 return {...state,positions,thread:[]};
}
export function maximalPhraseHits(hits){
 // Keep every original hit, mark strict contained prefixes for contextual comparison.
 return hits.map(h=>({...h,contained:hits.some(o=>o.byte_span[0]<=h.byte_span[0]&&o.byte_span[1]>=h.byte_span[1]&&(o.byte_span[0]<h.byte_span[0]||o.byte_span[1]>h.byte_span[1]))}));
}
