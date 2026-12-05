import {requireValue as need,clone,hash} from './kernel_contract_v1.mjs';
export const mod=(n,m=12)=>((n%m)+m)%m;
const integer=n=>need(Number.isSafeInteger(n),'safe integer required');
// Visit every own index: forEach skips holes, including inherited coordinates.
const denseEach=(items,check)=>{for(let i=0;i<items.length;i++){need(Object.hasOwn(items,i),'dense coordinate array required');check(items[i]);}};
export function value(type,data){const x={type,data};validateValue(x);return x;}
export function validateValue(x){
 need(x&&typeof x==='object','typed value required');
 const residue=(n,m)=>{integer(n);need(n>=0&&n<m,'residue range');};
 if(x.type==='Z12')residue(x.data,12);
 else if(x.type==='Z144')residue(x.data,144);
 else if(['Z12xZ12','Phi12'].includes(x.type)){need(Array.isArray(x.data)&&x.data.length===2,'pair required');denseEach(x.data,n=>residue(n,12));}
 else if(x.type==='OmegaPath/1'){residue(x.data.anchor,12);need(Array.isArray(x.data.increments)&&x.data.increments.length<=4,'witness depth <=4');denseEach(x.data.increments,n=>residue(n,12));}
 else if(x.type==='OmegaQuotient/1'){residue(x.data.anchor,12);integer(x.data.zeroTail);need(x.data.zeroTail>=0,'zero tail');need(Array.isArray(x.data.canonical)&&x.data.canonical.length+x.data.zeroTail<=4,'quotient depth');denseEach(x.data.canonical,n=>residue(n,12));need(!x.data.canonical.length||x.data.canonical.at(-1)!==0,'noncanonical quotient');}
 else throw Error('unsupported value type');return true;
}
const pair=(x,type)=>{validateValue(x);need(x.type===type,'mathematical structure mismatch');return x.data;};
export function phiMultiply(x,y){const [a,b]=pair(x,'Phi12'),[c,d]=pair(y,'Phi12');return value('Phi12',[mod(a*c+b*d),mod(a*d+b*c+b*d)]);}
export function quotient(path){const {anchor,increments}=pair(path,'OmegaPath/1'),digits=[...increments];while(digits.at(-1)===0)digits.pop();return value('OmegaQuotient/1',{anchor,canonical:digits,zeroTail:increments.length-digits.length});}
export function restoreQuotient(q){const d=pair(q,'OmegaQuotient/1');return value('OmegaPath/1',{anchor:d.anchor,increments:[...d.canonical,...Array(d.zeroTail).fill(0)]});}
export const endpoint=path=>{const d=pair(path,'OmegaPath/1');return mod(d.anchor+d.increments.reduce((a,b)=>a+b,0));};
export function composePaths(left,right){const a=pair(left,'OmegaPath/1'),b=pair(right,'OmegaPath/1');need(endpoint(left)===b.anchor,'path endpoint mismatch');return value('OmegaPath/1',{anchor:a.anchor,increments:[...a.increments,...b.increments]});}
export function operate(input,operator,parameters={}){
 validateValue(input);const p=parameters;
 switch(operator){
 case 'affine':{need(['Z12','Z144'].includes(input.type),'affine ring required');integer(p.a);integer(p.b);const m=input.type==='Z12'?12:144;need(p.a>=0&&p.a<m&&p.b>=0&&p.b<m,'canonical affine parameters');const gcd=(a,b)=>b?gcd(b,a%b):a;need(gcd(p.a,m)===1,'noninvertible affine');return value(input.type,mod(p.a*input.data+p.b,m));}
 case 'antipode':{need(['Z12','Z144'].includes(input.type),'ring required');const m=input.type==='Z12'?12:144;return value(input.type,mod(input.data+m/2,m));}
 case 'fibonacci':case 'phi':case 'swap':{need(input.type===(operator==='phi'?'Phi12':'Z12xZ12'),'pair algebra mismatch');let [a,b]=input.data;integer(p.steps);need(Math.abs(p.steps)<=4096,'step bound');for(let i=0;i<Math.abs(p.steps);i++){
 if(operator==='swap')[a,b]=[b,a];
 else if(operator==='phi')[a,b]=p.steps>=0?[b,mod(a+b)]:[mod(b-a),a];
 else [a,b]=p.steps>=0?[mod(a+b),a]:[b,mod(a-b)];
 }return value(input.type,[a,b]);}
 case 'pair-offset':{const d=pair(input,'Z12xZ12');need(Array.isArray(p.delta)&&p.delta.length===2,'frame offset pair');denseEach(p.delta,n=>{integer(n);need(n>=0&&n<12,'frame residue');});return value('Z12xZ12',d.map((n,i)=>mod(n+p.delta[i])));}
 case 'quotient':return quotient(input);
 case 'restore':return restoreQuotient(input);
 case 'forget-zero-tail':{const q=quotient(input);return value('OmegaPath/1',{anchor:q.data.anchor,increments:q.data.canonical});}
 default:throw Error('unsupported operation');
 }
}
function inverseOf(input,op,p){
 if(op==='pair-offset')return {operator:op,parameters:{delta:p.delta.map(n=>mod(-n))}};
 if(op==='quotient')return {operator:'restore',parameters:{}};
 if(op==='restore')return {operator:'quotient',parameters:{}};
 if(op==='antipode')return {operator:op,parameters:{}};
 if(['fibonacci','phi','swap'].includes(op))return {operator:op,parameters:{steps:-p.steps}};
 if(op==='affine'){const m=input.type==='Z12'?12:144;let inverse=1;while(mod(inverse*p.a,m)!==1)inverse++;return {operator:op,parameters:{a:inverse,b:mod(-inverse*p.b,m)}};}
 return null;
}
export function transform(input,operator,parameters,context){
 need(context&&typeof context.world==='string'&&typeof context.sourceIdentity==='string'&&context.evidence==='derived','explicit derived source context required');
 const output=operate(input,operator,parameters),inverse=inverseOf(input,operator,parameters);
 const body={schema:'RUK-transform/1',input:clone(input),operator,ruleVersion:1,parameters:clone(parameters),output,context:clone(context),inverseOrLoss:inverse?{inverse}:{loss:'trailing-zero-depth',reversible:false}};
 return {...body,witness:hash(body)};
}
export function verifyTransformation(t){
 need(t.schema==='RUK-transform/1'&&t.ruleVersion===1,'unknown transform contract');const expected=transform(t.input,t.operator,t.parameters,t.context);need(hash(t)===hash(expected),'transformation replay mismatch');
 if(t.inverseOrLoss.inverse){const i=t.inverseOrLoss.inverse;need(hash(operate(t.output,i.operator,i.parameters))===hash(t.input),'inverse reconstruction mismatch');}return true;
}
export function composeTransformations(a,b){verifyTransformation(a);verifyTransformation(b);need(hash(a.output)===hash(b.input)&&hash(a.context)===hash(b.context),'incompatible composition');need(a.inverseOrLoss.inverse&&b.inverseOrLoss.inverse,'lossy composition needs retained witness');return {schema:'RUK-composition/1',steps:[clone(a),clone(b)],input:a.input,output:b.output,witness:hash([a,b])};}
export function address(digits,identity){need(typeof identity==='string'&&identity,'identity required');need(Array.isArray(digits)&&digits.length<=256,'address depth <=256');denseEach(digits,n=>{integer(n);need(n>=0&&n<12,'address digit');});return {profile:'provisional-omni-digits/1',digits:[...digits],identity};}
export function encodeAddress(a){need(a.profile==='provisional-omni-digits/1','unsupported address dialect');return JSON.stringify(address(a.digits,a.identity));}
export function decodeAddress(s){const a=JSON.parse(s);need(a.profile==='provisional-omni-digits/1','unsupported address dialect');return address(a.digits,a.identity);}
export function allocateAddress(registry,a){const normalized=decodeAddress(encodeAddress(a));const key=encodeAddress({...normalized,identity:'coordinate'});need(!registry.has(key)||registry.get(key)===normalized.identity,'address collision');registry.set(key,normalized.identity);return normalized;}
// Explicit provisional correction: retain page and an additional base-12 digit.
export function cellAdapter(page,digit){integer(page);integer(digit);need(page>=0&&page<144&&digit>=0&&digit<12,'cell bounds');return {profile:'provisional-page-digit/1',cell:page*12+digit,page,digit};}

export function crt12(x){const n=pair(x,'Z12');return {profile:'CRT4x3/1',mod4:n%4,mod3:n%3};}
export function uncrt12(p){integer(p.mod4);integer(p.mod3);need(p.profile==='CRT4x3/1'&&p.mod4>=0&&p.mod4<4&&p.mod3>=0&&p.mod3<3,'CRT bounds');return value('Z12',mod(9*p.mod4+4*p.mod3));}
export function verifyComposition(c){need(c.schema==='RUK-composition/1'&&c.steps.length===2,'composition profile');need(hash(c)===hash(composeTransformations(c.steps[0],c.steps[1])),'composition replay mismatch');return true;}
export function invertTransformation(t){verifyTransformation(t);const i=t.inverseOrLoss.inverse;need(i,'lossy transformation has no inverse');return operate(t.output,i.operator,i.parameters);}
// Explicit set/register encodings, never a cyclic/product group identification.
export function encodeRegister(v,profile){const [x,y]=pair(v,'Z12xZ12');need(['Omega-little/1','Recursiverse-big/1'].includes(profile),'explicit register profile');return profile==='Omega-little/1'?x+12*y:12*x+y;}
export function decodeRegister(n,profile){integer(n);need(n>=0&&n<144,'register range');need(['Omega-little/1','Recursiverse-big/1'].includes(profile),'explicit register profile');return value('Z12xZ12',profile==='Omega-little/1'?[n%12,Math.floor(n/12)]:[Math.floor(n/12),n%12]);}
export function ringOperation(left,right,operator){
 validateValue(left);validateValue(right);need(left.type===right.type,'distinct ring structures');need(['add','subtract','multiply'].includes(operator),'ring operator');
 const scalar=(a,b,n)=>mod(operator==='add'?a+b:operator==='subtract'?a-b:a*b,n);
 if(['Z12','Z144'].includes(left.type))return value(left.type,scalar(left.data,right.data,left.type==='Z12'?12:144));
 if(['Z12xZ12','Phi12'].includes(left.type)){
  if(operator==='multiply'&&left.type==='Phi12')return phiMultiply(left,right);
  return value(left.type,left.data.map((x,i)=>scalar(x,right.data[i],12)));
 }throw Error('ring operation unsupported for path/quotient types');
}
