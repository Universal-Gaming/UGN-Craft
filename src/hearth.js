import {batches,craftBatch} from './batches.js';

// A placed furnace has one personal job per player session. Ingredients are
// consumed only in the atomic completion transaction, never on a failed job.
export const hearthDuration=count=>3000+1200*(count-1);
export function hearth({stock,valid,complete=(recipe,count)=>craftBatch(recipe,stock,count)}){
 let job=null;
 function start(pos,recipe,count,now){
  if(job||!valid(pos)||!recipe||!Number.isFinite(now)||!Number.isSafeInteger(count)||count<1||count>batches(recipe,stock))return false;
  job={pos,recipe,count,start:now,end:now+hearthDuration(count)};
  return true;
 }
 function cancel(reason='cancelled'){
  if(!job)return null;
  const old=job;job=null;return {type:reason,...old};
 }
 function advance(now){
  if(!job)return null;
  if(!valid(job.pos))return cancel('missing');
  if(!Number.isFinite(now)||now<job.end)return null;
  const old=job;job=null;
  return {type:complete(old.recipe,old.count)?'done':'shortage',...old};
 }
 function progress(now){
  if(!job)return null;
  return {...job,remaining:Math.max(0,job.end-now),fraction:Math.max(0,Math.min(1,(now-job.start)/(job.end-job.start)))};
 }
 return {start,advance,cancel,progress,get busy(){return job!==null}};
}
