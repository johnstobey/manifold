// GM-01 incremental feasibility: exact Z12 antipodal equivariance and residuals.
// Run: node pre-engineering/experiments/antipodal-v2.mjs
// 12x12 signed-int4 weights, integer inputs; no pretrained or GPU claims.
function experiment(){
  let seed=0x4d010002;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
  const sample=()=>((rnd()>>>24)&15)-8, mod=(a,n)=>((a%n)+n)%n;
  const pack=a=>Uint8Array.from(Array.from({length:a.length/2},(_,i)=>((a[2*i]+8)<<4)|(a[2*i+1]+8)));
  const unpack=a=>Array.from(a).flatMap(b=>[(b>>4)-8,(b&15)-8]);
  const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
  const check=(c,m)=>{if(!c)throw Error(m)};
  function encode(w){
    const top=w.slice(0,72), res=[];
    for(let i=0;i<72;i++){let row=Math.floor(i/12),col=i%12,expected=top[row*12+mod(col+6,12)];if(w[72+i]!==expected)res.push(i,w[72+i]+8)}
    const sym=Uint8Array.from([1,...pack(top),res.length/2,...res]);
    const raw=Uint8Array.from([0,...pack(w)]);
    return sym.length<raw.length?sym:raw;
  }
  function decode(b){
    if(b[0]===0){check(b.length===73,"raw length");return unpack(b.slice(1))}
    check(b[0]===1&&b.length===38+2*b[37],"bad symmetric record");
    const top=unpack(b.slice(1,37)), lower=Array.from({length:72},(_,i)=>top[Math.floor(i/12)*12+mod(i%12+6,12)]);
    let prev=-1;
    for(let i=38;i<b.length;i+=2){check(b[i]>prev&&b[i]<72&&b[i+1]<16,"bad residual");prev=b[i];lower[b[i]]=b[i+1]-8}
    return [...top,...lower];
  }
  const dense=(w,x)=>Array.from({length:12},(_,i)=>x.reduce((s,v,j)=>s+w[i*12+j]*v,0));
  function native(b,x){
    if(b[0]===0)return dense(decode(b),x);
    const top=unpack(b.slice(1,37)), plus=[],minus=[];
    for(let i=0;i<6;i++){let p=0,m=0;for(let j=0;j<6;j++){const a=top[12*i+j],c=top[12*i+j+6];p+=(a+c)*(x[j]+x[j+6]);m+=(a-c)*(x[j]-x[j+6]);}plus.push((p+m)/2);minus.push((p-m)/2)}
    for(let k=38;k<b.length;k+=2){const i=b[k],r=Math.floor(i/12),j=i%12;minus[r]+=(b[k+1]-8-top[r*12+mod(j+6,12)])*x[j]}
    return [...plus,...minus];
  }
  const stats={};
  for(const name of ["equivariant","three_defects","random"]){
    const s={trials:256,encoded_bytes:0,structured:0,reconstruction:0,matvec:0};
    for(let t=0;t<s.trials;t++){
      const top=Array.from({length:72},sample),w=name==="random"?Array.from({length:144},sample):[...top,...Array.from({length:72},(_,i)=>top[Math.floor(i/12)*12+mod(i%12+6,12)])];
      if(name==="three_defects")for(const p of [72,97,143])w[p]=mod(w[p]+9,16)-8;
      const x=Array.from({length:12},sample),b=encode(w);
      check(same(w,decode(b)),"weight mismatch");s.reconstruction++;
      check(same(dense(w,x),native(b,x)),"matvec mismatch");s.matvec++;
      s.encoded_bytes+=b.byteLength;s.structured+=b[0]===1?1:0;
    }
    s.mean_bytes=s.encoded_bytes/s.trials;stats[name]=s;
  }
  return {seed:"0x4d010002",raw_int4_payload_bytes:72,raw_tagged_bytes:73,stats,limitations:["synthetic int4 payloads","no per-block quantization scales","no pretrained model","no GPU timing","no measured peak working memory"]};
}
console.log(JSON.stringify(experiment(),null,2));
