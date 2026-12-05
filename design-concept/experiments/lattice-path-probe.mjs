function checkLattice(){
 let checks=0;function check(c){if(!c)throw Error("lattice check "+checks);checks++;}
 const mod=(n,m)=>((n%m)+m)%m;
 for(let h=0;h<12;h++){check(mod(9*(h%4)+4*(h%3),12)===h);check(mod(h+12,12)===h);check(mod(7-(7-h),12)===h);}
 const pack=(path)=>path.reduce((n,[i,j])=>n*144n+BigInt(12*i+j),0n);
 const unpack=(n,d)=>{const a=[];for(let k=0;k<d;k++){const q=Number(n%144n);a.unshift([Math.floor(q/12),q%12]);n/=144n;}if(n!==0n)throw Error("overflow");return a;};
 const act=(path,d)=>path.map(([i,j])=>[mod(i+d,12),mod(j+d,12)]);
 let paths=0;for(const depth of [0,1,2,4,8,16,32,64,128,256])for(let seed=0;seed<32;seed++){const path=Array.from({length:depth},(_,k)=>[(7*k+seed)%12,(k*k+3*seed)%12]);const n=pack(path);check(JSON.stringify(unpack(n,depth))===JSON.stringify(path));check(JSON.stringify(act(act(path,6),6))===JSON.stringify(path));check(JSON.stringify(act(path,1).slice(0,-1))===JSON.stringify(act(path.slice(0,-1),1)));paths++;}
 check(pack([[0,0]])===pack([]));check(JSON.stringify(unpack(0n,1))!==JSON.stringify(unpack(0n,0)));
 return {checks,paths,maxDepth:256,scope:"candidate product path codec; no arbitrary information compression or historical native recursion extension claimed"};
}
console.log(JSON.stringify(checkLattice(),null,2));
