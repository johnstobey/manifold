import {readFileSync} from 'node:fs';
// Adapted from pre-engineering/experiments/learned-chart.mjs; pinned third-party weights.ts required.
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
  function streamRunner(weights){
    const kc=new Float32Array(L*T*kv),vc=new Float32Array(L*T*kv);
    const mul=(name,x,g=0)=>{const m=mats[name],out=new Float32Array(m.rows),w=weights[name];for(let i=0;i<m.rows;i++){let v=0;for(let j=0;j<m.cols;j++)v+=w[(g*m.rows+i)*m.cols+j]*x[j];out[i]=v;}return out;};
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

  const weights=Object.fromEntries(Object.entries(mats).map(([k,m])=>[k,m.w]));
  const alt={...weights,q:weights.q.slice(),k:weights.k.slice(),v:weights.v.slice(),o:weights.o.slice()};
  const groups=[3,1,0,2],qp=groups.flatMap(g=>[2*g+1,2*g]),kp=groups;
  for(let l=0;l<L;l++){
    for(const [name,p] of [["q",qp],["k",kp],["v",kp]]){const rows=mats[name].rows;for(let i=0;i<rows;i++)for(let j=0;j<d;j++)alt[name][(l*rows+i)*d+j]=weights[name][(l*rows+p[Math.floor(i/hd)]*hd+i%hd)*d+j];}
    for(let i=0;i<d;i++)for(let j=0;j<d;j++)alt.o[(l*d+i)*d+j]=weights.o[(l*d+i)*d+qp[Math.floor(j/hd)]*hd+j%hd];
  }
  const bad={...alt,k:weights.k,v:weights.v};
  const stats=()=>({steps:0,bitwise:0,top1:0,max_abs:0,sse:0,energy:0});
  const out={permuted:stats(),online:stats(),both:stats(),negative:stats()};
  const argmax=a=>a.reduce((j,v,i)=>v>a[j]?i:j,0);
  for(let seed=0;seed<4;seed++){let base=runner(weights), models={permuted:runner(alt),online:streamRunner(weights),both:streamRunner(alt),negative:runner(bad)};for(let pos=0;pos<32;pos++){let token=pos===0?1:(37*pos+53*seed)%V,x=base(token,pos);for(let [name,fn] of Object.entries(models)){let y=fn(token,pos),s=out[name];s.steps++;s.bitwise+=x.every((a,i)=>Object.is(a,y[i]));s.top1+=argmax(x)===argmax(y);for(let i=0;i<V;i++){s.max_abs=Math.max(s.max_abs,Math.abs(x[i]-y[i]));s.sse+=(x[i]-y[i])**2;s.energy+=x[i]**2}}}}
  for(let s of Object.values(out))s.relative_l2=Math.sqrt(s.sse/s.energy);
  return {shape:h,groupPermutation:groups,queryPermutation:qp,kvPermutation:kp,results:out};
}

console.log(JSON.stringify(survey(readFileSync(process.argv[2],'utf8')),null,2));
