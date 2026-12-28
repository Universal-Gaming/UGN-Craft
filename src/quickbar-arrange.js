// These operations only arrange local references to canonical inventory entries.
// They never grant, consume, equip, or transfer items.
const slotIndex=n=>Number.isInteger(n)&&n>=0&&n<9;
export function moveQuickSlot(slots,active,from,to){
 if(!Array.isArray(slots)||slots.length!==9||!slotIndex(from)||!slotIndex(to)||from===to||slots[from]===null)return null;
 const next=slots.slice();[next[from],next[to]]=[next[to],next[from]];
 return {slots:next,active:active===from?to:active===to?from:active};
}
const priorities=new Map(['Tools','Combat','Food','Utility','Building','Nature','Terrain','Colors','UGN','Resources','Armor'].map((n,i)=>[n,i]));
export function fillQuickSlots(slots,entries,stock,allowed,group){
 const next=slots.slice(),used=new Set(slots.map(id=>entries[id]?.name).filter(Boolean));
 const eligible=entries.map((entry,id)=>({entry,id,priority:priorities.get(group(id))??99}))
  .filter(({entry})=>!entry.internal&&!entry.temporary&&allowed(entry.name)&&Number.isSafeInteger(stock.get(entry.name))&&stock.get(entry.name)>0)
  .sort((a,b)=>a.priority-b.priority||a.id-b.id);
 let added=0;
 for(const {entry,id} of eligible){
  if(used.has(entry.name))continue;
  const at=next.indexOf(null);if(at<0)break;
  next[at]=id;used.add(entry.name);added++;
 }
 return {slots:next,added};
}
