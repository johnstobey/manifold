import {value,operate,crt12,uncrt12,encodeRegister,decodeRegister,transform,verifyTransformation} from './vendor/omega_adapter_v1.mjs';
export const RUK_SOURCE='3da1ca59a3d7086a46b901da39f9a6c10f9176ec';
export function need(x,m){if(!x)throw Error(m);}
export function path(p){need(Array.isArray(p),'path');const out=[];for(let i=0;i<p.length;i++){need(Object.hasOwn(p,i),'sparse path');out.push(value('Z12xZ12',p[i]).data.slice());}return out;}
export function encodePath(p){const a=path(p);return {profile:'GM-product-path/1',depth:a.length,integer:a.reduce((n,d)=>n*144n+BigInt(encodeRegister(value('Z12xZ12',d),'Recursiverse-big/1')),0n).toString()};}
export function decodePath(x){need(x?.profile==='GM-product-path/1'&&Number.isSafeInteger(x.depth)&&x.depth>=0&&typeof x.integer==='string'&&/^(0|[1-9][0-9]*)$/.test(x.integer),'path descriptor');let n=BigInt(x.integer);const out=[];for(let i=0;i<x.depth;i++){out.push(decodeRegister(Number(n%144n),'Recursiverse-big/1').data);n/=144n;}need(n===0n,'address overflow');return out.reverse();}
export function transport(p,delta){return path(p).map(d=>{const t=transform(value('Z12xZ12',d),'pair-offset',{delta},{world:'GM-01',sourceIdentity:RUK_SOURCE,evidence:'derived'});verifyTransformation(t);return t.output.data;});}
export const antipode=h=>operate(value('Z12',h),'antipode').data;
export const crt=h=>uncrt12(crt12(value('Z12',h))).data;
