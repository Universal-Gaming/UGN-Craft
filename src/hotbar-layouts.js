// Store item names only. Stock, armor and durability stay in the existing world inventory.
const index=n=>Number.isInteger(n)&&n>=0&&n<9?n:0;
export function hotbarLayouts(saved,entries,allowed){
 const byName=new Map();
 entries.forEach(({name},i)=>{if(!byName.has(name))byName.set(name,i)});
 const decode=bar=>{
  if(!Array.isArray(bar?.slots)||bar.slots.length!==9)return null;
  return {active:index(bar.active),slots:bar.slots.map(name=>
   typeof name==='string'&&byName.has(name)&&allowed(name)?byName.get(name):null)};
 };
 const encode=bar=>({active:index(bar.active),slots:bar.slots.map(i=>entries[i]?.name??null)});
 let current=saved?.layout==='B'?'B':'A';
 let reserve=decode(saved?.reserve)??{active:0,slots:Array(9).fill(null)};
 return {
  initial:decode(saved),
  get current(){return current},
  swap(bar){
   const next=reserve;
   reserve={active:index(bar.active),slots:bar.slots.slice()};
   current=current==='A'?'B':'A';
   return next;
  },
  snapshot(bar){return {...encode(bar),layout:current,reserve:encode(reserve)}}
 };
}
