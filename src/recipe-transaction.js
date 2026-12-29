import {craftBatch} from './batches.js';
import {copyStacks} from './storage.js';

export const validRecipe=r=>r&&typeof r.output==='string'&&r.output.length>0&&Number.isSafeInteger(r.count)&&r.count>0&&r.count<=64&&r.ingredients&&typeof r.ingredients==='object'&&!Array.isArray(r.ingredients)&&Object.keys(r.ingredients).length>0&&Object.entries(r.ingredients).every(([name,n])=>name.length>0&&Number.isSafeInteger(n)&&n>0);
const sameStock=(a,b)=>a.size===b.size&&[...a].every(([name,n])=>b.get(name)===n);
function stockMap(entries){
 if(!Array.isArray(entries))return null;
 const seen=new Set(),result=new Map();
 for(const pair of entries){
  if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=='string'||!pair[0]||seen.has(pair[0])||!Number.isSafeInteger(pair[1])||pair[1]<0)return null;
  seen.add(pair[0]);if(pair[1])result.set(...pair);
 }
 return result;
}
// A single stock-key write is atomic for the browser. Never publish in-memory
// output if storage refused the update or a stale tab has already changed it.
// This detects observed staleness, not a transactional lock across tabs.
export function commitRecipeBatch(storage,key,stock,recipe,count){
 if(!validRecipe(recipe))return {ok:false,reason:'shortage'};
 const current=stockMap([...stock]);if(!current)return {ok:false,reason:'changed'};
 const staged=new Map(stock);if(!craftBatch(recipe,staged,count))return {ok:false,reason:'shortage'};
 try{
  const saved=stockMap(JSON.parse(storage.getItem(key)??'[]'));
  if(!saved||!sameStock(saved,current))return {ok:false,reason:'changed'};
  storage.setItem(key,JSON.stringify([...staged]));
 }catch{return {ok:false,reason:'save'}}
 copyStacks(stock,staged);return {ok:true};
}

