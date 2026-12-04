import {readFileSync} from 'node:fs';
// Exact entropy-coded antipodal residuals vs identical ordinary Huffman baseline.
// Node: node residual-entropy.mjs /path/to/pinned/hooks/weights.ts
function run(src){
  const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",s=src.match(/MODEL_B64 = '([^']+)'/)[1];
  let a=0,k=0;const v=[];for(const c of s){if(c==="=")break;a=(a<<6)|chars.indexOf(c);k+=6;if(k>=8){k-=8;v.push((a>>>k)&255)}}
  const bytes=Uint8Array.from(v),dv=new DataView(bytes.buffer),[d,f,L,H,K,V,T]=Array.from({length:7},(_,i)=>dv.getInt32(4*i,true));if(bytes.length!==276220||[d,f,L,H,K,V,T].join(",")!=="64,172,5,8,4,512,512")throw Error("source");
  const kv=d*K/H, mats=[];let at=28;
  function mat(name,g,r,c){let n=g*r*c;const q=bytes.slice(at,at+n);at+=n;while(at%4)at++;at+=4*g*r;mats.push({name,g,r,c,q});}
  mat("emb",1,V,d);at+=4*L*d;mat("q",L,d,d);mat("k",L,kv,d);mat("v",L,kv,d);mat("o",L,d,d);at+=4*L*d;mat("gate",L,f,d);mat("down",L,d,f);mat("up",L,f,d);at+=4*d;if(at!==bytes.length)throw Error("layout");
  // Deterministic Huffman tree reconstructed from serialized 256 uint32 frequency counts.
  // 1024-byte header per stream; payload padding included; actual bitstreams roundtripped.
  function tree(freq){let q=[];for(let i=0;i<256;i++)if(freq[i])q.push({n:freq[i],min:i,s:i});if(!q.length)return null;while(q.length>1){q.sort((a,b)=>a.n-b.n||a.min-b.min);const l=q.shift(),r=q.shift();q.push({n:l.n+r.n,min:Math.min(l.min,r.min),l,r});}return q[0];}
  function pack(x){
    const f=new Uint32Array(256);for(const c of x)f[c]++;const root=tree(f),codes=[];
    function visit(n,p){if(n.s!==undefined)codes[n.s]=p||"0";else{visit(n.l,p+"0");visit(n.r,p+"1")}}if(root)visit(root,"");
    let len=0;for(let i=0;i<256;i++)if(f[i])len+=f[i]*codes[i].length;
    const b=new Uint8Array(1024+Math.ceil(len/8)),d=new DataView(b.buffer);for(let i=0;i<256;i++)d.setUint32(4*i,f[i],true);
    let j=0;for(const c of x)for(const bit of codes[c]){if(bit==="1")b[1024+(j>>3)]|=1<<(7-j%8);j++;}
    return b;
  }
  function unpack(b){const dv=new DataView(b.buffer,b.byteOffset,b.byteLength),f=Array.from({length:256},(_,i)=>dv.getUint32(i*4,true)),n=f.reduce((a,b)=>a+b,0),root=tree(f),o=new Uint8Array(n);if(!n)return o;if(root.s!==undefined){o.fill(root.s);return o;}let pos=0;for(let j=0;j<n;j++){let t=root;while(t.s===undefined){if(1024+(pos>>3)>=b.length)throw Error("short");const bit=(b[1024+(pos>>3)]>>(7-pos%8))&1;pos++;t=bit?t.r:t.l;}o[j]=t.s;}return o;}
  const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
  let totals={raw:0,huff:0,delta:0,split:0,adaptive:0,verified:0},per=[];
  for(const {name,g,r,c,q} of mats){
    const tr=q.slice(),pairs=[],base=[],res=[],rest=[],covered=new Uint8Array(q.length);
    for(let l=0;l<g;l++)for(let i=0;i+12<=r;i+=12)for(let j=0;j+12<=c;j+=12)for(let x=0;x<6;x++)for(let y=0;y<12;y++){const p=(l*r+i+x)*c+j+y,z=(l*r+i+x+6)*c+j+(y+6)%12;tr[z]=(q[z]-q[p]+128)&255;pairs.push([p,z]);covered[p]=covered[z]=1;base.push(q[p]);res.push(tr[z]);}
    for(let i=0;i<q.length;i++)if(!covered[i])rest.push(q[i]);
    const raw=pack(q),delta=pack(tr),split=[pack(base),pack(res),pack(rest)];
    if(!same(unpack(raw),q))throw Error("raw");const z=unpack(delta);for(const [p,t] of pairs)z[t]=(z[t]+z[p]-128)&255;if(!same(z,q))throw Error("delta");
    const [p0,p1,p2]=split.map(unpack),out=new Uint8Array(q.length);let idx=0;for(const [p,t] of pairs){out[p]=p0[idx];out[t]=(p0[idx]+p1[idx]-128)&255;idx++;}idx=0;for(let i=0;i<q.length;i++)if(!covered[i])out[i]=p2[idx++];if(!same(out,q))throw Error("split");
    // Per tensor mode tag, known tensor shape and deterministic pairing; split needs 2 uint32 stream sizes.
    const rr={name,raw:q.length,huff:raw.length,delta:delta.length,split:split.reduce((a,b)=>a+b.length,8),adaptive:1+Math.min(q.length,raw.length,delta.length,split.reduce((a,b)=>a+b.length,8)),verified:3};
    for(const k in totals)totals[k]+=rr[k];per.push(rr);
  }
  return {totals,per,source_metadata_bytes:bytes.length-totals.raw,limitations:["existing int8 codes, not original FP weights","Huffman is reference entropy baseline, not modern compressed GGUF","per-tensor shape and scales unchanged","no GPU or latency inference","split framing sizes counted; no complete model container emitted"]};
}

console.log(JSON.stringify(run(readFileSync(process.argv[2],'utf8')),null,2));
