import {copyStacks,writeStoragePair} from './storage.js';

// One material restores up to 40% of the item's original rating. Quote the
// exact count, never silently switch material or reduce a requested full repair.
export function serviceQuote(stock,condition,materials,name,material,mode=1,allowed=()=>true){
 if(!condition||!Number.isSafeInteger(stock.get(name))||stock.get(name)<1||!allowed(name)||![1,'max','full'].includes(mode))return null;
 const choices=materials.filter(allowed);
 if(!choices.length)return null;
 const selected=material??choices.find(n=>Number.isSafeInteger(stock.get(n))&&stock.get(n)>0)??choices[0];
 if(!choices.includes(selected))return null;
 const available=Number.isSafeInteger(stock.get(selected))?Math.max(0,stock.get(selected)):0;
 const per=Math.ceil(condition.max*.4),full=Math.ceil(condition.used/per);
 const count=mode==='full'?full:mode==='max'?Math.min(full,available):Math.min(1,full);
 const restored=Math.min(condition.used,count*per);
 return {...condition,name,material:selected,choices,available,full,count,restored,after:restored?Math.floor((condition.left+restored)*100/condition.max):condition.percent,missing:Math.max(0,count-available),ready:count>0&&available>=count};
}
const same=(a,b)=>a&&b&&a.size===b.size&&[...a].every(([k,v])=>b.get(k)===v);
function readStock(raw){
 if(!Array.isArray(raw))return null;
 const seen=new Set(),result=new Map();
 for(const row of raw){
  if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||!row[0]||seen.has(row[0])||!Number.isSafeInteger(row[1])||row[1]<0)return null;
  seen.add(row[0]);if(row[1])result.set(...row);
 }
 return result;
}
// Shared by armor and tools. A displayed quote is rejected if its wear or
// cost changed before the click. Compare both persisted maps before saving.
export function commitEquipmentService({storage,stock,wear,stockKey,wearKey,readWear,quote,expected}){
 const fail=(error,rollbackFailed=false)=>({ok:false,error,...(rollbackFailed?{rollbackFailed:true}:{})});
 if(!quote?.ready)return fail('Repair unavailable · check materials');
 if(expected&&(expected.used!==quote.used||expected.count!==quote.count||expected.material!==quote.material))return fail('Repair quote changed · review the new cost');
 try{
  if(!same(readStock(JSON.parse(storage.getItem(stockKey)??'[]')),readStock([...stock])))return fail('Saved inventory changed · reopen the game before repairing');
  if(!same(readWear(JSON.parse(storage.getItem(wearKey)??'[]')),wear))return fail('Equipment condition save changed · reopen the game before repairing');
 }catch{return fail('Equipment save could not be read')}
 const nextStock=new Map(stock),nextWear=new Map(wear);
 const remaining=quote.available-quote.count;
 if(remaining)nextStock.set(quote.material,remaining);else nextStock.delete(quote.material);
 const used=quote.used-quote.restored;
 if(used)nextWear.set(quote.name,used);else nextWear.delete(quote.name);
 const result=writeStoragePair(storage,[[stockKey,JSON.stringify([...nextStock])],[wearKey,JSON.stringify([...nextWear])]]);
 if(!result.ok)return fail(result.rollbackFailed?'Equipment save recovery failed · reopen the game':'Could not save repair · nothing consumed',result.rollbackFailed);
 copyStacks(stock,nextStock);copyStacks(wear,nextWear);
 return {ok:true,restored:quote.restored,count:quote.count};
}
