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
  // Find local feature pairings using gate/up even input coordinates only;
  // hold out odd input coordinates and the entire down projection.
  const pairStats={learned:{train:0,test:0,down:0,pairs:0},adjacent:{train:0,test:0,down:0,pairs:0}};
  function cosine(a,b){let p=0,x=0,y=0;for(let i=0;i<a.length;i++){p+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i];}return x*y? p/Math.sqrt(x*y):0;}
  const permuted={...weights,gate:weights.gate.slice(),up:weights.up.slice(),down:weights.down.slice()};
  const permutations=[];
  for(let l=0;l<L;l++){
    const features=(i,parity)=>{let v=[];for(const name of ["gate","up"])for(let j=parity;j<d;j+=2)v.push(weights[name][(l*f+i)*d+j]);return v;};
    const a=Array.from({length:f},(_,i)=>features(i,0)),b=Array.from({length:f},(_,i)=>features(i,1)),c=Array.from({length:f},(_,i)=>Array.from({length:d},(_,j)=>weights.down[(l*d+j)*f+i]));
    const edges=[];for(let i=0;i<f;i++)for(let j=i+1;j<f;j++)edges.push([i,j,cosine(a[i],a[j])]);edges.sort((x,y)=>y[2]-x[2]||x[0]-y[0]||x[1]-y[1]);
    const used=new Set(),pairs=[];for(const [i,j] of edges){if(used.has(i)||used.has(j))continue;used.add(i);used.add(j);pairs.push([i,j]);}if(used.size!==f)throw Error("pair coverage");
    function add(key,list){for(const [i,j] of list){const z=pairStats[key];z.train+=cosine(a[i],a[j]);z.test+=cosine(b[i],b[j]);z.down+=cosine(c[i],c[j]);z.pairs++;}}
    add("learned",pairs);add("adjacent",Array.from({length:f/2},(_,i)=>[2*i,2*i+1]));
    // Coordinate charts: six chosen pairs per twelve positions, then explicit tail.
    const P=[];for(let k=0;k<pairs.length;k+=6){const block=pairs.slice(k,k+6);P.push(...block.map(x=>x[0]),...block.map(x=>x[1]));}
    if(new Set(P).size!==f)throw Error("permutation");permutations.push(P);
    for(let i=0;i<f;i++){for(const name of ["gate","up"])for(let j=0;j<d;j++)permuted[name][(l*f+i)*d+j]=weights[name][(l*f+P[i])*d+j];for(let j=0;j<d;j++)permuted.down[(l*d+j)*f+i]=weights.down[(l*d+j)*f+P[i]];}
  }
  for(const x of Object.values(pairStats))for(const k of ["train","test","down"])x[k]/=x.pairs;
  const argmax2=a=>a.reduce((j,v,i)=>v>a[j]?i:j,0);
  const mapped={steps:0,bitwise:0,top1:0,max_abs:0,sse:0,energy:0};
  for(let seed=0;seed<4;seed++){const base=runner(weights),alt=runner(permuted);for(let pos=0;pos<16;pos++){const tok=pos===0?1:(37*pos+53*seed)%V,a=base(tok,pos),b=alt(tok,pos);mapped.steps++;mapped.bitwise+=a.every((v,i)=>Object.is(v,b[i]));mapped.top1+=argmax2(a)===argmax2(b);for(let i=0;i<V;i++){mapped.max_abs=Math.max(mapped.max_abs,Math.abs(a[i]-b[i]));mapped.sse+=(a[i]-b[i])**2;mapped.energy+=a[i]**2;}}}
  mapped.relative_l2=Math.sqrt(mapped.sse/mapped.energy);
  return {pairStats,mapped,permutations,limitations:["greedy matching on gate/up weight features, not activation-derived","held-out odd coordinates and down projection not used to fit","adjacent pairing is one fixed baseline, not statistical null","exact real algebra; finite precision checked here only","not an independently verified 12-cycle, compression, semantic labels or GPU speed"]};

}

console.log(JSON.stringify(survey(readFileSync(process.argv[2],'utf8')),null,2));
