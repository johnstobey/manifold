import {readFileSync} from 'node:fs';
// GM-01: actual pretrained TinyStories-260K row-int8 control.
// Node: node real-weight-survey.mjs /path/to/pinned/hooks/weights.ts
// Imported source weights are not redistributed. Exact source is pinned in receipt.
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
  const per={},total={blocks:0,covered:0,tail:0,q8_matches:0,q4_matches:0,fp_matches:0,q8_selected:0,q4_selected:0,q8_bytes:0,q4_bytes:0,q4_raw_bytes:0,q8_raw_bytes:0,fp_sse:0,fp_energy:0,block_energy:0};
  const projected={}, exact={};
  for(const [name,m] of Object.entries(mats)){
    const {groups,rows,cols,q,s,w}=m, p=w.slice(), ex=w.slice(),q4=Int8Array.from(q,v=>Math.max(-8,Math.min(7,Math.round(v*7/127))));
    const st=Object.fromEntries(Object.keys(total).map(k=>[k,0]));
    for(let g=0;g<groups;g++)for(let i=0;i+12<=rows;i+=12)for(let j=0;j+12<=cols;j+=12){
      st.blocks++;st.covered+=144;let miss8=0,miss4=0;
      const idx=(a,b)=>(g*rows+i+a)*cols+j+b;
      for(let a=0;a<6;a++)for(let b=0;b<12;b++){
        const x=idx(a,b),y=idx(a+6,(b+6)%12);
        if(q[x]===q[y])st.q8_matches++;else miss8++;
        if(q4[x]===q4[y])st.q4_matches++;else miss4++;
        if(w[x]===w[y])st.fp_matches++;
        const avg=Math.fround((w[x]+w[y])/2);p[x]=avg;p[y]=avg;
        st.fp_sse+=(w[x]-avg)**2+(w[y]-avg)**2;st.block_energy+=w[x]**2+w[y]**2;
      }
      // Same wire design as v2: 1 tag + top payload + 1 count + two bytes/defect.
      // Exact representation of q codes with original scales retained separately.
      const e8=74+2*miss8,e4=38+2*miss4;
      st.q8_bytes+=Math.min(145,e8);st.q4_bytes+=Math.min(73,e4);
      st.q8_selected+=e8<145;st.q4_selected+=e4<73;
      // Verify exact q8 record reconstruction for both branches.
      const wire=[];
      if(e8<145){wire.push(1);for(let a=0;a<6;a++)for(let b=0;b<12;b++)wire.push(q[idx(a,b)]+128);wire.push(miss8);for(let a=0;a<6;a++)for(let b=0;b<12;b++){let x=idx(a,b),y=idx(a+6,(b+6)%12);if(q[x]!==q[y])wire.push(a*12+b,q[y]+128);}}
      else{wire.push(0);for(let a=0;a<12;a++)for(let b=0;b<12;b++)wire.push(q[idx(a,b)]+128);}
      if(wire.length!==Math.min(145,e8))throw Error("wire length");
      if(wire[0]===0){for(let a=0;a<12;a++)for(let b=0;b<12;b++){let k=idx(a,b);ex[k]=Math.fround((wire[1+a*12+b]-128)*s[Math.floor(k/cols)]);}}
      else{const lower=wire.slice(1,73);for(let t=74;t<wire.length;t+=2)lower[wire[t]]=wire[t+1];for(let a=0;a<6;a++)for(let b=0;b<12;b++){let x=idx(a,b),y=idx(a+6,(b+6)%12);ex[x]=Math.fround((wire[1+a*12+b]-128)*s[Math.floor(x/cols)]);ex[y]=Math.fround((lower[a*12+b]-128)*s[Math.floor(y/cols)]);}}
    }
    st.tail=q.length-st.covered;st.q8_raw_bytes=q.length;st.q4_raw_bytes=q.length/2;st.q8_bytes+=st.tail;st.q4_bytes+=st.tail/2;
    for(let i=0;i<w.length;i++){st.fp_energy+=w[i]**2;if(!Object.is(ex[i],w[i]))throw Error("exact float reconstruction");}
    projected[name]=p;exact[name]=ex;for(const k in total)total[k]+=st[k];
    per[name]={...st,relative_frobenius:Math.sqrt(st.fp_sse/st.fp_energy),q8_delta:st.q8_bytes-st.q8_raw_bytes,q4_delta:st.q4_bytes-st.q4_raw_bytes};
  }
  // Independent small Llama-shaped CPU forward; no tokenizer, use fixed valid token IDs.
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
  const weights=Object.fromEntries(Object.entries(mats).map(([k,m])=>[k,m.w]));
  const argmax=a=>a.reduce((j,v,i)=>v>a[j]?i:j,0);
  const inference={steps:0,exact_bitwise_steps:0,projected_argmax_agreement:0,projected_max_abs_logit_error:0,projected_logit_sse:0,baseline_logit_energy:0};
  for(let seed=0;seed<4;seed++){
    const base=runner(weights),ex=runner(exact),pr=runner(projected);
    for(let pos=0;pos<16;pos++){
      const token=pos===0?1:(37*pos+53*seed)%V,b=base(token,pos),e=ex(token,pos),p=pr(token,pos);
      if(!b.every((v,i)=>Object.is(v,e[i])))throw Error("exact logits");
      inference.steps++;inference.exact_bitwise_steps++;inference.projected_argmax_agreement+=argmax(b)===argmax(p);
      for(let i=0;i<V;i++){inference.projected_max_abs_logit_error=Math.max(inference.projected_max_abs_logit_error,Math.abs(b[i]-p[i]));inference.projected_logit_sse+=(b[i]-p[i])**2;inference.baseline_logit_energy+=b[i]**2;}
    }
  }
  return {header:h,packed_source_bytes:bytes.length,scale_norm_header_bytes:bytes.length-total.q8_raw_bytes,total:{...total,relative_frobenius:Math.sqrt(total.fp_sse/total.fp_energy),q8_delta:total.q8_bytes-total.q8_raw_bytes,q4_delta:total.q4_bytes-total.q4_raw_bytes},per,inference:{...inference,projected_relative_logit_error:Math.sqrt(inference.projected_logit_sse/inference.baseline_logit_energy)},limitations:["third-party row-int8 quantization of TinyStories-260K; not original FP checkpoint","q4 is diagnostic requantization of q8 codes, not GGUF Q4 or quality tested","row scales retained; no compression from unequal scales","fixed contiguous blocks, no learned alignment","exact forward reconstructs dense weights for verification, not native GPU execution","64 teacher-forced token-ID steps, not language quality benchmark","wire size excludes global metadata and padding, conservative against claiming compression"]};
}

console.log(JSON.stringify(survey(readFileSync(process.argv[2],'utf8')),null,2));
