import assert from 'node:assert/strict';
import {phrasePosition,stepPhrase,rewindPhrase} from './source-phrase-geometry.mjs';
let n=0,paths=0,neg=0;
const expected=[[3,7,11],[9,1,5],[4,0,8],[10,6,2]];
for(const [i,role] of ['survival','survival reactor','reform','reform guide'].entries()){
 for(const [j,scope] of ['individual','family','social'].entries()){
 const p=phrasePosition(`${scope} ${role}`);assert.deepEqual(p.positions,[expected[i][j]]);n++;
 for(let a=0;a<16;a++){let state={positions:p.positions,thread:[]};for(let b=0;b<4;b++)state=stepPhrase(state,(a>>b)&1?'J':'R');assert.deepEqual(rewindPhrase(state),{positions:p.positions,thread:[]});paths++;}
 }
 assert.deepEqual(phrasePosition(role).positions,[...expected[i]].sort((a,b)=>a-b));n++;
}
for(const s of ['survival guide','reform reactor','random word','individual unknown']){assert.equal(phrasePosition(s),null);neg++;}
assert.throws(()=>stepPhrase({positions:[0],thread:[]},'X'));neg++;
let damaged=stepPhrase({positions:[0],thread:[]},'J');damaged.positions=[7];assert.throws(()=>rewindPhrase(damaged));neg++;
console.log(JSON.stringify({placement_checks:n,roundtrip_paths:paths,negative_controls:neg,status:'PASS'}));
