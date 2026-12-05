import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';
import assert from 'node:assert/strict';
import {encode,decode} from './codec.mjs';
import {packedMatvec} from './packed.mjs';import {RUK_SOURCE} from './geometry.mjs';
// Baseline runner adapted from immutable design-concept/experiments/gqa-online-probe.mjs.
// MIT-licensed pinned TinyStories control; weight file is not redistributed.
function survey(sourceText){
  const encoded=sourceText.match(/MODEL_B64 = '([A-Za-z0-9+/=]+)'/)[1];
  const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let acc=0,bits=0;const arr=[];
  for(const c of encoded){if(c==="=")break;const n=alphabet.indexOf(c);if(n<0)throw Error("base64");acc=(acc<<6)|n;bits+=6;if(bits>=8){bits-=8;arr.push((acc>>>bits)&255);}}
  const bytes=Uint8Array.from(arr), view=new DataView(bytes.buffer), h=Array.from({length:7},(_,i)=>view.getInt32(4*i,true)),[d,f,L,H,K,V,T]=h, kv=d*K/H, hd=d/H;
  if(h.join(",")!=="64,172,5,8,4,512,512"||bytes.length!==276220)throw Error("unexpected model");
  let at=28;const mats={},norms={};
  function norm(name,n){const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=view.getFloat32(at+4*i,true);at+=4*n;norms[name]=a;}
  function mat(name,groups,rows,cols){
    const n=groups*rows*cols,q=new Int8Array(bytes.buffer,at,n);at+=n;while(at%4)at++;
    const s=new Float32Array(groups*rows);for(let i=0;i<s.length;i++)s[i]=view.getFloat32(at+4*i,true);at+=4*s.length;
    const w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=q[i]*s[Math.floor(i/cols)];
    mats[name]={groups,rows,cols,q,s,w};
  }
  mat("emb",1,V,d);norm("att",L*d);mat("q",L,d,d);mat("k",L,kv,d);mat("v",L,kv,d);mat("o",L,d,d);norm("ff",L*d);mat("gate",L,f,d);mat("down",L,d,f);mat("up",L,f,d);norm("final",d);
  if(at!==bytes.length)throw Error("layout");
  function runner(weights){
    const kc=new Float32Array(L*T*kv),vc=new Float32Array(L*T*kv);
    const mul=(name,x,g=0)=>{const m=mats[name],out=new Float32Array(m.rows),w=weights[name];for(let i=0;i<m.rows;i++){let v=0;for(let j=0;j<m.cols;j++)v+=w[(g*m.rows+i)*m.cols+j]*x[j];out[i]=v;}return out;};
    const rms=(x,w,offset)=>{let ss=0;for(const a of x)ss+=a*a;const scale=1/Math.sqrt(ss/x.length+1e-5);return Float32Array.from(x,(a,i)=>a*scale*w[offset+i]);};
    function rope(x,pos){for(let i=0;i<x.length;i+=2){const a=x[i],b=x[i+1],angle=pos/Math.pow(10000,(i%hd)/hd),c=Math.cos(angle),s=Math.sin(angle);x[i]=a*c-b*s;x[i+1]=a*s+b*c;}}
    return (token,pos)=>{
      let x=weights.emb.slice(token*d,(token+1)*d);
      for(let l=0;l<L;l++){
        const xn=rms(x,norms.att,l*d),q=mul("q",xn,l),k=mul("k",xn,l),v=mul("v",xn,l);rope(q,pos);rope(k,pos);const off=l*T*kv;kc.set(k,off+pos*kv);vc.set(v,off+pos*kv);
        const z=new Float32Array(d);
        for(let head=0;head<H;head++){const qo=head*hd,ko=Math.floor(head/(H/K))*hd,a=new Float64Array(pos+1);
          for(let t=0;t<=pos;t++){let v=0;for(let i=0;i<hd;i++)v+=q[qo+i]*kc[off+t*kv+ko+i];a[t]=v/Math.sqrt(hd);}
          let mx=Math.max(...a),den=0;for(let t=0;t<=pos;t++){a[t]=Math.exp(a[t]-mx);den+=a[t];}
          for(let i=0;i<hd;i++){let v=0;for(let t=0;t<=pos;t++)v+=a[t]/den*vc[off+t*kv+ko+i];z[qo+i]=v;}
        }
        const o=mul("o",z,l);for(let i=0;i<d;i++)x[i]+=o[i];
        const n=rms(x,norms.ff,l*d),a=mul("gate",n,l),b=mul("up",n,l);for(let i=0;i<f;i++)a[i]=a[i]/(1+Math.exp(-a[i]))*b[i];const ff=mul("down",a,l);for(let i=0;i<d;i++)x[i]+=ff[i];
      }
      return mul("emb",rms(x,norms.final,0));
    };
  }
  function packedRunner(weights,files){
    const kc=new Float32Array(L*T*kv),vc=new Float32Array(L*T*kv);
    const mul=(name,x,g=0)=>{const o=files[name][g];return Float32Array.from(packedMatvec(o.file,Float64Array.from(x),o.witness,{arithmetic:'dequant-f32'}).y);};
    const rms=(x,w,offset)=>{let ss=0;for(const a of x)ss+=a*a;const scale=1/Math.sqrt(ss/x.length+1e-5);return Float32Array.from(x,(a,i)=>a*scale*w[offset+i]);};
    function rope(x,pos){for(let i=0;i<x.length;i+=2){const a=x[i],b=x[i+1],angle=pos/Math.pow(10000,(i%hd)/hd),c=Math.cos(angle),s=Math.sin(angle);x[i]=a*c-b*s;x[i+1]=a*s+b*c;}}
    return (token,pos)=>{
      let x=weights.emb.slice(token*d,(token+1)*d);
      for(let l=0;l<L;l++){
        const xn=rms(x,norms.att,l*d),q=mul("q",xn,l),k=mul("k",xn,l),v=mul("v",xn,l);rope(q,pos);rope(k,pos);const off=l*T*kv;kc.set(k,off+pos*kv);vc.set(v,off+pos*kv);
        const z=new Float32Array(d);
        for(let head=0;head<H;head++){const qo=head*hd,ko=Math.floor(head/(H/K))*hd,m=-Infinity;
          let den=0, acc=new Float64Array(hd), maximum=m;
          for(let t=0;t<=pos;t++){let dot=0;for(let i=0;i<hd;i++)dot+=q[qo+i]*kc[off+t*kv+ko+i];const score=dot/Math.sqrt(hd), next=Math.max(maximum,score), alpha=Math.exp(maximum-next), beta=Math.exp(score-next);den=den*alpha+beta;for(let i=0;i<hd;i++)acc[i]=acc[i]*alpha+beta*vc[off+t*kv+ko+i];maximum=next;}
          for(let i=0;i<hd;i++)z[qo+i]=acc[i]/den;
        }
        const o=mul("o",z,l);for(let i=0;i<d;i++)x[i]+=o[i];
        const n=rms(x,norms.ff,l*d),a=mul("gate",n,l),b=mul("up",n,l);for(let i=0;i<f;i++)a[i]=a[i]/(1+Math.exp(-a[i]))*b[i];const ff=mul("down",a,l);for(let i=0;i<d;i++)x[i]+=ff[i];
      }
      return mul("emb",rms(x,norms.final,0));
    };
  }


 const tmp=mkdtempSync(join(tmpdir(),'gm01-trained-'));try{
 const files={},account={matrices:0,rawCodeBytes:0,scaleBytes:0,fullWireBytes:0,structured:0,raw:0};
 const weights=Object.fromEntries(Object.entries(mats).map(([k,m])=>[k,m.w]));
 for(const [name,m] of Object.entries(mats)){files[name]=[];for(let g=0;g<m.groups;g++){
  const q=Buffer.from(m.q.buffer,m.q.byteOffset+g*m.rows*m.cols,m.rows*m.cols),s=Buffer.alloc(m.rows*4);for(let i=0;i<m.rows;i++)s.writeFloatLE(m.s[g*m.rows+i],4*i);
  const desc={profile:'GM-Q8-row/1',rows:m.rows,cols:m.cols,path:[[Object.keys(mats).indexOf(name),g]],role:'neural-fiber',frame:'row-major',occurrence:name+':'+g,operator:'RUK-antipode/1',source:RUK_SOURCE,dtype:'int8',layout:'row-major',scaleEncoding:'f32le-per-row',zeroPoint:0};
  const e=encode(desc,q,s),z=decode(e.wire);assert.deepEqual(z.q,q);assert.deepEqual(z.scales,s);const file=join(tmp,name+'-'+g);writeFileSync(file,e.wire);files[name].push({file,witness:z.witness});
  account.matrices++;account.rawCodeBytes+=q.length;account.scaleBytes+=s.length;account.fullWireBytes+=e.wire.length;account.structured+=e.structured;account.raw+=e.raw;
 }}
 const result={steps:0,bitwise:0,top1:0,maxAbs:0};
 const argmax=a=>a.reduce((j,v,i)=>v>a[j]?i:j,0);
 for(let seed=0;seed<4;seed++){let baseline=runner(weights),candidate=packedRunner(weights,files);for(let pos=0;pos<32;pos++){let token=pos===0?1:(37*pos+53*seed)%V,a=baseline(token,pos),b=candidate(token,pos);result.steps++;result.bitwise+=a.every((v,i)=>Object.is(v,b[i]));result.top1+=argmax(a)===argmax(b);for(let i=0;i<V;i++)result.maxAbs=Math.max(result.maxAbs,Math.abs(a[i]-b[i]));}}
 // Predeclared: same full logits, not just top-1, for exact dequant-f32 path.
 assert.equal(result.bitwise,128);assert.equal(result.top1,128);assert.equal(result.maxAbs,0);
 return {status:'PASS',account,result,scope:'TinyStories-260K independent CPU graph, file-backed projection and online attention; embeddings, KV and baseline weights retained by harness; not peak memory or quality acceptance'};
 }finally{rmSync(tmp,{recursive:true,force:true});}
}
console.log(JSON.stringify(survey(readFileSync(process.argv[2],'utf8')),null,2));
