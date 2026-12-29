import {armorSlot,armorSlots,armorProtection,ownedArmor} from './armor.js';
import {copyStacks,writeStoragePair} from './storage.js';

// Original UGN integrity ratings. A battered suit retains half its nominal
// protection. Stock remains name/count based; wear is per profile + armor name.
const tiers={Leather:[36,'Leather'],Iron:[80,'Iron Ingot'],Golden:[50,'Gold Ingot'],Diamond:[130,'Diamond'],Netherite:[170,'Netherite Ingot']};
function rule(name){
 if(typeof name!=='string')return null;
 const [tier,slot,...rest]=name.split(' ');
 return !rest.length&&armorSlot(name)===slot&&Object.hasOwn(tiers,tier)?tiers[tier]:null;
}
export function armorCondition(wear,name){
 const r=rule(name);if(!r)return null;
 const max=r[0],n=wear.get(name),used=Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
 return {max,used,left:max-used,percent:Math.floor((max-used)*100/max),material:r[1]};
}
export function effectiveProtection(equipment,wear){
 let total=0;
 for(const slot of armorSlots){
  const name=equipment?.[slot],c=armorCondition(wear,name);
  if(c&&armorSlot(name)===slot)total+=armorProtection({[slot]:name})*(.5+.5*c.left/c.max);
 }
 return Math.min(.65,total);
}
export function readIntegrity(raw){
 if(!Array.isArray(raw))return null;
 const result=new Map(),seen=new Set();
 for(const row of raw){
  if(!Array.isArray(row)||row.length!==2)return null;
  const [name,n]=row,r=rule(name);
  if(!r||seen.has(name)||!Number.isSafeInteger(n)||n<0||n>r[0])return null;
  seen.add(name);if(n)result.set(name,n);
 }
 return result;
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
export function armorRepairQuote(stock,wear,name,allowed=()=>true){
 const c=armorCondition(wear,name);
 if(!c||!(stock.get(name)>0)||!allowed(name))return null;
 const materials=allowed(c.material)&&Number.isSafeInteger(stock.get(c.material))?Math.max(0,stock.get(c.material)):0;
 const restore=Math.min(c.used,Math.ceil(c.max*.4));
 return {...c,restore,materials,ready:restore>0&&materials>0};
}
export function stageArmorImpact(stock,wear,equipment,amount,allowed=()=>true){
 if(!Number.isFinite(amount)||amount<=0)return null;
 const points=Math.min(20,Math.ceil(amount)),next=new Map(wear),warnings=[];
 for(const name of Object.values(ownedArmor(equipment,stock,allowed))){
  const c=armorCondition(wear,name);if(!c||!c.left)continue;
  const used=Math.min(c.max,c.used+points),percent=Math.floor((c.max-used)*100/c.max);
  next.set(name,used);
  if([25,10,0].some(n=>c.percent>n&&percent<=n))warnings.push({name,percent});
 }
 return {next,warnings};
}
export function armorCare({storage,key,stock,stockKey,allowed=()=>true}){
 let blocked='',wear=new Map();
 try{
  const saved=readIntegrity(JSON.parse(storage.getItem(key)??'[]'));
  if(!saved)throw Error('invalid');wear=saved;
 }catch{blocked='Armor condition data unavailable · reopen the game before servicing armor'}
 const fail=error=>({ok:false,error});
 function fresh(){
  if(blocked)return false;
  try{
   if(same(readIntegrity(JSON.parse(storage.getItem(key)??'[]')),wear))return true;
  }catch{}
  blocked='Armor condition save changed · reopen the game before servicing armor';return false;
 }
 function impact(equipment,amount){
  const staged=stageArmorImpact(stock,wear,equipment,amount,allowed);
  if(!staged||same(staged.next,wear))return {ok:true,warnings:[],changed:false};
  if(!fresh())return fail(blocked);
  try{storage.setItem(key,JSON.stringify([...staged.next]))}catch{return fail('Armor condition could not save')}
  copyStacks(wear,staged.next);return {ok:true,changed:true,warnings:staged.warnings};
 }
 function repair(name,material){
  if(!fresh())return fail(blocked);
  const p=armorRepairQuote(stock,wear,name,allowed);
  if(!p?.ready||material!==p.material)return fail('Repair unavailable · check materials');
  try{
   if(!same(readStock(JSON.parse(storage.getItem(stockKey)??'[]')),readStock([...stock])))return fail('Saved inventory changed · reopen the game before repairing');
  }catch{return fail('Inventory save could not be read')}
  const nextStock=new Map(stock),nextWear=new Map(wear);
  if(p.materials===1)nextStock.delete(material);else nextStock.set(material,p.materials-1);
  const remaining=p.used-p.restore;if(remaining)nextWear.set(name,remaining);else nextWear.delete(name);
  // Write the material debit first; never publish a restored suit if either write fails.
  const result=writeStoragePair(storage,[[stockKey,JSON.stringify([...nextStock])],[key,JSON.stringify([...nextWear])]]);
  if(!result.ok){if(result.rollbackFailed)blocked='Armor save recovery failed · reopen the game';return fail(blocked||'Could not save repair · nothing consumed')}
  copyStacks(stock,nextStock);copyStacks(wear,nextWear);
  return {ok:true,restored:p.restore};
 }
 return {wear,impact,repair,get blocked(){return blocked}};
}
