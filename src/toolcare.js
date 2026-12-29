import {serviceQuote} from './equipment-service.js';
// Keep the existing stock + per-tool-name wear representation. No new IDs or
// save migration. A repaired stack restores the active tool, not every copy.
const tiers={
 Wooden:[59,['Oak Planks','Birch Planks','Spruce Planks','Jungle Planks','Acacia Planks','Dark Oak Planks','Mangrove Planks','Cherry Planks','Pale Oak Planks','Bamboo Planks','Crimson Planks','Warped Planks']],
 Stone:[131,['Cobble']],Iron:[250,['Iron Ingot']],Golden:[32,['Gold Ingot']],
 Diamond:[1561,['Diamond']],Netherite:[2031,['Netherite Ingot']]
};
const kinds=new Set(['Pickaxe','Axe','Shovel','Hoe','Sword']);
function rule(name){
 const [tier,kind,...rest]=String(name).split(' ');
 return kinds.has(kind)&&!rest.length&&Object.hasOwn(tiers,tier)?tiers[tier]:null;
}
export const maxWear=name=>rule(name)?.[0]??0;
export function condition(wear,name){
 const max=maxWear(name);
 if(!max)return null;
 const value=wear.get(name);
 const used=Number.isSafeInteger(value)?Math.max(0,Math.min(max-1,value)):0;
 return {max,used,left:max-used,percent:Math.max(1,Math.floor(100*(max-used)/max))};
}
export function readWear(raw){
 const map=new Map();
 if(Array.isArray(raw))for(const entry of raw){
  if(!Array.isArray(entry))continue;
  const [name,n]=entry,max=maxWear(name);
  if(max&&Number.isSafeInteger(n)&&n>0)map.set(name,Math.min(max-1,n));
 }
 return map;
}
export function wearOnce(wear,name){
 const c=condition(wear,name);
 if(!c)return null;
 const left=c.left-1;
 if(left<=0){wear.delete(name);return {broken:true,percent:0}}
 wear.set(name,c.used+1);
 const percent=Math.floor(left/c.max*100);
 return {broken:false,percent:Math.max(1,percent),warning:[25,10].some(n=>c.percent>n&&percent<=n)};
}
export function repairPlan(stock,wear,name,allowed=()=>true){
 const c=condition(wear,name);
 if(!c||!(stock.get(name)>0)||!allowed(name))return null;
 const materials=rule(name)[1].filter(allowed);
 const material=materials.find(n=>Number.isSafeInteger(stock.get(n))&&stock.get(n)>0)??materials[0];
 const restore=Math.min(c.used,Math.ceil(c.max*.4));
 return {...c,material,restore,ready:!!(restore&&material&&Number.isSafeInteger(stock.get(material))&&stock.get(material)>0)};
}
export function repairOne(stock,wear,name,material,allowed=()=>true){
 const p=repairPlan(stock,wear,name,allowed);
 // Recheck the exact shown price. No mutation on missing gear/material or full condition.
 if(!p?.ready||material!==p.material)return false;
 const n=stock.get(material)-1;if(n)stock.set(material,n);else stock.delete(material);
 const remaining=p.used-p.restore;if(remaining)wear.set(name,remaining);else wear.delete(name);
 return true;
}

// Strict persisted validation at the write boundary; legacy display reads
// remain tolerant, but servicing never overwrites a malformed wear record.
export function strictWear(raw){
 if(!Array.isArray(raw))return null;
 const result=new Map(),seen=new Set();
 for(const row of raw){
  if(!Array.isArray(row)||row.length!==2)return null;
  const [name,n]=row,max=maxWear(name);
  if(!max||seen.has(name)||!Number.isSafeInteger(n)||n<0||n>=max)return null;
  seen.add(name);if(n)result.set(name,n);
 }
 return result;
}
export function toolServiceQuote(stock,wear,name,material,mode,allowed){
 const c=condition(wear,name);
 return c?serviceQuote(stock,c,rule(name)[1],name,material,mode,allowed):null;
}
