import {createHash} from 'node:crypto';
import {openSync,readSync,closeSync,fstatSync} from 'node:fs';
import {need,antipode} from './geometry.mjs';
import {validate,scales,tiles} from './codec.mjs';
// Exact integer-input reference, single forward pass with externally pinned digest.
export function packedMatvec(file,x,expected,{headerBudget=65536,arithmetic='integer'}={}){
 need(typeof expected==='string'&&/^[a-f0-9]{64}$/.test(expected),'expected witness required');
 need(Number.isSafeInteger(headerBudget)&&headerBudget>0&&headerBudget<=1048576,'header budget');
 const fd=openSync(file,'r');try{
 const size=fstatSync(fd).size;need(size>=40,'wire size');let pos=0;const hash=createHash('sha256');
 function read(n,body=true){need(pos+n<=(body?size-32:size),'truncated wire');const b=Buffer.alloc(n);let k=0;while(k<n){const z=readSync(fd,b,k,n-k,pos+k);need(z>0,'short read');k+=z;}pos+=n;if(body)hash.update(b);return b;}
 need(read(4).toString()==='GMQ1','magic');const len=read(4).readUInt32LE();need(len<=headerBudget,'header budget');const d=JSON.parse(read(len).toString());validate(d);
 need(['integer','dequant-f32'].includes(arithmetic),'arithmetic mode');
 need(x instanceof Float64Array&&x.length===d.cols&&x.every(v=>arithmetic==='integer'?(Number.isSafeInteger(v)&&Math.abs(v)<=32767):Number.isFinite(v)),'input bound');
 const s=read(4*d.rows);scales(s,d.rows);const y=new Float64Array(d.rows);let products=0,structured=0,raw=0,peak=0;
 for(const [i,j,r,c] of tiles(d)){
  const tag=read(1)[0];
  if(tag===0){const b=read(r*c);peak=Math.max(peak,b.length);raw++;for(let a=0;a<r;a++)for(let k=0;k<c;k++){y[i+a]+=(arithmetic==='integer'?b.readInt8(a*c+k):Math.fround(b.readInt8(a*c+k)*s.readFloatLE(4*(i+a))))*x[j+k];products++;}}
  else{
   need(tag===1&&r===12&&c===12,'tile tag');const b=read(72),count=read(1)[0];need(count<=35,'defect count');const res=read(2*count);peak=Math.max(peak,72+res.length);structured++;
   if(arithmetic==='integer'){
   for(let a=0;a<6;a++){let plus=0,minus=0;for(let k=0;k<6;k++){const A=b.readInt8(a*12+k),B=b.readInt8(a*12+k+6),u=x[j+k],v=x[j+k+6];plus+=(A+B)*(u+v);minus+=(A-B)*(u-v);products+=2;}y[i+a]+=(plus+minus)/2;y[i+a+6]+=(plus-minus)/2;}
   let prev=-1;for(let z=0;z<res.length;z+=2){const idx=res[z],v=res[z+1];need(idx>prev&&idx<72&&v!==b[idx],'defect address/value');y[i+6+Math.floor(idx/12)]+=(res.readInt8(z+1)-b.readInt8(idx))*x[j+antipode(idx%12)];products++;prev=idx;}
   }else{
    const overrides=new Map();let prev=-1;for(let z=0;z<res.length;z+=2){const idx=res[z],v=res[z+1];need(idx>prev&&idx<72&&v!==b[idx],'defect address/value');overrides.set(idx,res.readInt8(z+1));prev=idx;}
    for(let a=0;a<12;a++)for(let k=0;k<12;k++){const idx=a<6?a*12+k:(a-6)*12+antipode(k);const q=a>=6&&overrides.has(idx)?overrides.get(idx):b.readInt8(idx);y[i+a]+=Math.fround(q*s.readFloatLE(4*(i+a)))*x[j+k];products++;}
   }
  }
 }
 need(pos===size-32,'trailing bytes');const actual=hash.digest('hex');need(actual===read(32,false).toString('hex')&&actual===expected,'witness mismatch');if(arithmetic==='integer')for(let i=0;i<y.length;i++)y[i]*=s.readFloatLE(i*4);need(y.every(Number.isFinite),'output overflow');
 return {y,products,structured,raw,traffic:pos,explicitBufferSubtotal:len+s.length+x.byteLength+y.byteLength+peak,witness:actual};
 }finally{closeSync(fd);}
}
