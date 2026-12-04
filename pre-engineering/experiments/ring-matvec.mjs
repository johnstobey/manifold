// GM-01 bounded integer experiment; node experiments/ring-matvec.mjs
function run(){
 const mod=(x,n=12)=>(x%n+n)%n, N=12;
 let seed=0x12345678;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>24};const val=()=>rand()%16-8;
 const dense=(w,x)=>w.map(r=>r.reduce((s,v,j)=>s+v*x[j],0));
 function encode(w){const g=Array.from({length:N},(_,d)=>{let hist=Array(16).fill(0);for(let i=0;i<N;i++)hist[w[i][mod(i+d)]+8]++;return hist.indexOf(Math.max(...hist))-8});
 const residual=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(w[i][j]!==g[mod(j-i)])residual.push([i*N+j,w[i][j]]);
 const bytes=1+6+2*residual.length;return bytes<73?{mode:"ring",g,residual,bytes}:{mode:"raw",w,bytes:73};}
 function decode(e){if(e.mode==="raw")return e.w;let w=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>e.g[mod(j-i)]));for(let [k,v] of e.residual)w[Math.floor(k/N)][k%N]=v;return w;}
 function apply(e,x){if(e.mode==="raw")return dense(e.w,x);let y=Array.from({length:N},(_,i)=>e.g.reduce((s,v,d)=>s+v*x[mod(i+d)],0));for(let [k,v] of e.residual){let i=Math.floor(k/N),j=k%N;y[i]+=(v-e.g[mod(j-i)])*x[j]}return y;}
 let groups={};for(let kind of ["circulant","three_residuals","random"]){let total=0,ring=0,min=Infinity,max=0;for(let t=0;t<128;t++){let g=Array.from({length:N},val),w=Array.from({length:N},(_,i)=>Array.from({length:N},(_,j)=>kind==="random"?val():g[mod(j-i)]));if(kind==="three_residuals")for(let k of [0,61,143]){let i=Math.floor(k/N),j=k%N;w[i][j]=w[i][j]===7?-8:w[i][j]+1}let x=Array.from({length:N},val),e=encode(w);if(JSON.stringify(decode(e))!==JSON.stringify(w)||JSON.stringify(apply(e,x))!==JSON.stringify(dense(w,x)))throw Error("mismatch");total+=e.bytes;ring+=Number(e.mode==="ring");min=Math.min(min,e.bytes);max=Math.max(max,e.bytes)}groups[kind]={trials:128,ring,mean_bytes:total/128,min,max,raw_payload_bytes:72}}
 let crt=0,opposition=0;for(let h=0;h<12;h++){if(mod(9*(h%4)+4*(h%3))!==h)throw Error("CRT");crt++;if(mod(mod(h+6)+6)!==h)throw Error("J");opposition++}
 return {schema:"GM-01/toy/1",scope:"synthetic signed 4-bit integer blocks; modeled wire byte count, not serialized file or hardware timing",groups,exact_reconstruction_checks:384,exact_matvec_checks:384,crt,opposition,limitations:["not pretrained tensors","not GPU","not measured memory or throughput","no neural quality claim"]};
}
console.log(JSON.stringify(run(),null,2));
