import {farmState,readFarmRows} from './farming.js';
import {copyStacks,writeStoragePair} from './storage.js';

const fail=error=>({ok:false,error});
function readStock(raw){
 if(!Array.isArray(raw))return null;
 const seen=new Set(),result=new Map();
 for(const row of raw){
  if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||!row[0]||seen.has(row[0])||!Number.isSafeInteger(row[1])||row[1]<0)return null;
  seen.add(row[0]);if(row[1])result.set(...row);
 }
 return result;
}
const sameStock=(a,b)=>a&&b&&a.size===b.size&&[...a].every(([k,v])=>b.get(k)===v);
function sameFarm(a,b){
 if(!a||!b||a.length!==b.length)return false;
 const other=new Map(b);
 return a.every(([pos,crop])=>{const row=other.get(pos);return row&&crop.food===row.food&&crop.ready===row.ready&&!!crop.watered===!!row.watered});
}
export function stageGardenAction({stock,farm,action,pos,block,now,allowed=()=>true}){
 const nextFarm=farmState(farm.snapshot()),nextStock=new Map(stock),crop=nextFarm.inspect(pos,block,now);
 if(!crop)return fail('No planted crop here');
 if(action==='water'){
  if(!allowed('Water Bucket')||!allowed('Bucket'))return fail('Watering unavailable in this world');
  const filled=nextStock.get('Water Bucket'),empty=nextStock.get('Bucket')??0;
  if(!Number.isSafeInteger(filled)||filled<1||!Number.isSafeInteger(empty)||empty<0||!Number.isSafeInteger(empty+1))return fail('Water bucket unavailable');
  const result=nextFarm.water(pos,block,now);if(!result.ok)return result;
  if(filled===1)nextStock.delete('Water Bucket');else nextStock.set('Water Bucket',filled-1);
  nextStock.set('Bucket',empty+1);
  return {ok:true,nextStock,nextFarm:nextFarm.snapshot(),item:'Bucket',advance:result.advance,food:result.food};
 }
 if(action==='reap'){
  if(crop.seconds)return fail('Growing · '+crop.seconds+'s left');
  if(!allowed(crop.food))return fail('Crop unavailable in this world');
  const n=nextStock.get(crop.food)??0;
  if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(n+2))return fail('Harvest stack limit reached');
  if(!nextFarm.reap(pos,block,now,(name,count)=>{nextStock.set(name,n+count);return true}))return fail('Harvest unavailable');
  return {ok:true,nextStock,nextFarm:nextFarm.snapshot(),item:crop.food,food:crop.food,count:2};
 }
 return fail('Invalid garden action');
}
export function commitGardenAction({storage,stock,farm,stockKey,farmKey,...request}){
 const staged=stageGardenAction({stock,farm,...request});
 if(!staged.ok)return staged;
 try{
  if(!sameStock(readStock(JSON.parse(storage.getItem(stockKey)??'[]')),readStock([...stock])))return fail('Saved inventory changed · reopen the game before tending');
  if(!sameFarm(readFarmRows(JSON.parse(storage.getItem(farmKey)??'[]')),readFarmRows(farm.snapshot())))return fail('Saved garden changed · reopen the game before tending');
 }catch{return fail('Garden save could not be read')}
 const result=writeStoragePair(storage,[[stockKey,JSON.stringify([...staged.nextStock])],[farmKey,JSON.stringify(staged.nextFarm)]]);
 if(!result.ok)return {...fail(result.rollbackFailed?'Garden save recovery failed · reopen the game':'Could not save garden action · nothing consumed or harvested'),rollbackFailed:result.rollbackFailed};
 copyStacks(stock,staged.nextStock);farm.replace(staged.nextFarm);
 const {nextStock,nextFarm,...success}=staged;
 return success;
}
