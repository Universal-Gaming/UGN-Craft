// Personal chest stacks retain their original name/count save schema.
const count=n=>Number.isSafeInteger(n)&&n>=0;
const name=n=>typeof n==='string'&&n.length>0&&n.length<=128;
const stacks=entries=>Array.isArray(entries)&&entries.every(e=>Array.isArray(e)&&e.length===2&&name(e[0])&&count(e[1]))&&new Map(entries).size===entries.length;
export function validChestData(data){
 return Array.isArray(data)&&data.every(e=>Array.isArray(e)&&e.length===2&&typeof e[0]==='string'&&/^-?\d+,-?\d+,-?\d+$/.test(e[0])&&stacks(e[1]))&&new Map(data).size===data.length;
}
export function chestStore(initial=[]){
 const chests=new Map(initial);
 const cleaned=stock=>[...stock].filter(([,n])=>n>0);
 function contents(pos){return new Map(chests.get(pos)||[])}
 function snapshotWith(pos,stock){
  const next=new Map(chests);if(stock===null)next.delete(pos);else next.set(pos,cleaned(stock));return [...next];
 }
 return {
  contents,has:pos=>chests.has(pos),snapshotWith,
  transfer(pos,name,amount,source,destination){
   const staged=stageStacks(source,destination,[[name,amount]]);if(!staged)return false;
   if(staged.source.has(name))source.set(name,staged.source.get(name));else source.delete(name);destination.set(name,staged.destination.get(name));return true;
  },
  save(pos,stock){chests.set(pos,cleaned(stock))},remove(pos){chests.delete(pos)},snapshot(){return [...chests]}
 };
}
export function copyStacks(target,source){target.clear();for(const [key,value] of source)target.set(key,value)}
export function stageStacks(source,destination,requests){
 if(source===destination||!Array.isArray(requests)||!requests.length)return null;
 const from=new Map(source),to=new Map(destination),seen=new Set();let moved=0;
 for(const [item,n] of requests){
  if(!name(item)||seen.has(item)||!Number.isSafeInteger(n)||n<1)return null;
  const available=from.get(item)??0,owned=to.get(item)??0;
  if(!count(available)||!count(owned)||available<n||!count(owned+n)||!count(moved+n))return null;
  seen.add(item);moved+=n;
  if(available===n)from.delete(item);else from.set(item,available-n);
  to.set(item,owned+n);
 }
 return {source:from,destination:to,moved,types:seen.size};
}
export function stackRequests(source,matching=null){
 return [...source].filter(([item,n])=>name(item)&&count(n)&&n>0&&(!matching||(matching.get(item)??0)>0));
}
// localStorage has atomic writes per key, not across keys. Stage the full pair,
// then restore exact old bytes if a synchronous write fails. This does not
// claim power-loss or concurrent-tab transaction guarantees.
export function writeStoragePair(storage,entries){
 if(entries.length!==2||entries[0][0]===entries[1][0])return {ok:false,rollbackFailed:false};
 let before;try{before=entries.map(([key])=>storage.getItem(key))}catch{return {ok:false,rollbackFailed:false}}
 let applied=0;
 try{for(const [key,value] of entries){storage.setItem(key,value);applied++}}
 catch{
  let rollbackFailed=false;
  for(let i=applied-1;i>=0;i--)try{
   const key=entries[i][0];if(before[i]===null)storage.removeItem(key);else storage.setItem(key,before[i]);
  }catch{rollbackFailed=true}
  return {ok:false,rollbackFailed};
 }
 return {ok:true,rollbackFailed:false};
}
export function commitChestMove(storage,{store,pos,stock,stockKey,chestKey,direction,requests,removeEmpty=false}){
 if(!['take','store'].includes(direction))return {ok:false,error:'Invalid transfer'};
 const chest=store.contents(pos);
 const move=direction==='take'?stageStacks(chest,stock,requests):stageStacks(stock,chest,requests);
 if(!move)return {ok:false,error:'Items changed or the stack limit was reached'};
 const nextChest=direction==='take'?move.source:move.destination;
 const nextStock=direction==='take'?move.destination:move.source;
 // Do not delete a non-empty chest, including unrecognized legacy names.
 if(removeEmpty&&[...nextChest.values()].some(n=>n>0))return {ok:false,error:'Chest still contains items'};
 const remove=removeEmpty;
 const result=writeStoragePair(storage,[[chestKey,JSON.stringify(store.snapshotWith(pos,remove?null:nextChest))],[stockKey,JSON.stringify([...nextStock])]]);
 if(!result.ok)return {...result,error:result.rollbackFailed?'Storage recovery failed — reopen the game before moving items':'Could not save transfer · nothing moved'};
 if(remove)store.remove(pos);else store.save(pos,nextChest);
 copyStacks(stock,nextStock);
 return {ok:true,moved:move.moved,types:move.types};
}
