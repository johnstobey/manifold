import crypto from 'node:crypto';
export const SCHEMA='RecursiverseKernel/1';
export const requireValue=(ok,msg)=>{if(!ok)throw Error(msg);};
export const sha256=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
// JSON-safe, finite, acyclic data only; sorted keys and safe integers make hashes portable.
export function canonical(value){
 if(value===null||typeof value==='string'||typeof value==='boolean')return JSON.stringify(value);
 if(typeof value==='number'){requireValue(Number.isSafeInteger(value),'safe integer required');return JSON.stringify(value);}
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 requireValue(value&&(Object.getPrototypeOf(value)===Object.prototype||Object.getPrototypeOf(value)===null),'plain data required');
 return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
}
export const hash=value=>sha256(canonical(value));
export const clone=value=>JSON.parse(canonical(value));
export function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;}
export function validateSpan(kernel,span){
 requireValue(span&&typeof span.sourceId==='string','source span required');
 const s=kernel.sources.find(s=>s.id===span.sourceId);requireValue(s,'source missing');
 requireValue(span.sha256===s.sha256,'stale source span');
 requireValue(Number.isSafeInteger(span.start)&&Number.isSafeInteger(span.end)&&0<=span.start&&span.start<=span.end&&span.end<=s.byteLength,'invalid byte span');
 return Buffer.from(s.base64,'base64').subarray(span.start,span.end);
}
