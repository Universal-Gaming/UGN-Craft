import {batches,craftBatch} from './batches.js';
import {copyStacks} from './storage.js';

export const HEARTH_LIMIT=4;
export const hearthDuration=count=>3000+1200*(count-1);
const validRecipe=r=>r&&typeof r.output==='string'&&r.output.length>0&&Number.isSafeInteger(r.count)&&r.count>0&&r.count<=64&&r.ingredients&&typeof r.ingredients==='object'&&!Array.isArray(r.ingredients)&&Object.keys(r.ingredients).length>0&&Object.entries(r.ingredients).every(([name,n])=>name.length>0&&Number.isSafeInteger(n)&&n>0);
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
export function commitHearthBatch(storage,key,stock,recipe,count){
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

// Four personal jobs, one active, ordered across placed furnaces. The queue
// makes soft allocations, not withdrawals: ingredients remain in the backpack
// until a successful completion. No uncompleted jobs survive a page reload.
export function hearth({stock,valid,canRecipe=validRecipe,complete=(recipe,count)=>craftBatch(recipe,stock,count)}){
 let jobs=[],serial=0;
 const activate=now=>{const first=jobs[0];if(first&&first.start===null){first.start=now;first.end=now+hearthDuration(first.count)}};
 function unallocated(){
  const free=new Map(stock);
  for(const job of jobs)for(const [name,cost] of Object.entries(job.recipe.ingredients))free.set(name,Math.max(0,(free.get(name)||0)-cost*job.count));
  return free;
 }
 function available(recipe){
  if(jobs.length>=HEARTH_LIMIT||!validRecipe(recipe)||!canRecipe(recipe))return 0;
  return Math.max(0,batches(recipe,unallocated()));
 }
 function start(pos,recipe,count,now){
  if(!Number.isFinite(now)||!valid(pos)||!Number.isSafeInteger(count)||count<1||count>available(recipe))return false;
  jobs.push({id:++serial,pos,recipe,count,start:null,end:null});activate(now);return true;
 }
 function cancel(id,now){
  if(!Number.isFinite(now))return null;
  const i=jobs.findIndex(j=>j.id===id);if(i<0)return null;
  const [old]=jobs.splice(i,1);activate(now);return {type:'cancelled',...old};
 }
 function advance(now){
  if(!Number.isFinite(now))return [];
  const events=[],remaining=[];
  for(const job of jobs){if(!valid(job.pos)||!canRecipe(job.recipe))events.push({type:'missing',...job});else remaining.push(job)}
  jobs=remaining;activate(now);
  const first=jobs[0];
  if(!first||now<first.end)return events;
  // Never credit a backlog instantly after the tab wakes: the next job gets
  // its own full duration. Each job leaves the queue before its one commit.
  jobs.shift();
  let type='shortage';
  if(batches(first.recipe,stock)>=first.count){
   const result=complete(first.recipe,first.count);
   type=result===true||result?.ok?'done':['save','changed','blocked'].includes(result?.reason)?result.reason:'shortage';
  }
  events.push({type,...first});activate(now);return events;
 }
 function snapshot(now){
  return jobs.map((job,i)=>({...job,active:i===0,remaining:i===0?Math.max(0,job.end-now):hearthDuration(job.count),fraction:i===0?Math.max(0,Math.min(1,(now-job.start)/(job.end-job.start))):0}));
 }
 return {start,advance,cancel,snapshot,available,unallocated,get busy(){return jobs.length>0},get size(){return jobs.length}};
}
