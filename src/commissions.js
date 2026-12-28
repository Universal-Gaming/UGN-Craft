// Repeatable personal survival commissions. No time pressure, trade, currency
// or server authority. Only successful local gameplay events enter the ledger.
const craft=(label,names,target)=>({label,event:'craft',names,target});
export const commissions=[
 {id:'lights',name:'Lanternwright',summary:'Prepare lights for the next expedition.',tasks:[
  craft('Craft torches',['Torch'],8),craft('Craft lanterns',['Lantern'],2)]},
 {id:'rations',name:'Trail provisions',summary:'Make supplies for a long journey.',tasks:[
  craft('Bake bread',['Bread'],4),craft('Cook meals',['Cooked Beef','Cooked Pork','Cooked Mutton','Cooked Chicken','Cooked Salmon','Cooked Cod'],4)]},
 {id:'forge',name:'Frontier forge',summary:'Refine useful metals for equipment.',tasks:[
  craft('Smelt iron ingots',['Iron Ingot'],4),craft('Smelt copper ingots',['Copper Ingot'],4)]},
 {id:'waters',name:'Tidebound',summary:'Bring in a fresh catch and cook it.',tasks:[
  {label:'Land fish',event:'catch',names:['River Trout','Silverfin'],target:3},
  craft('Cook fish',['Cooked Salmon','Cooked Cod'],2)]},
 {id:'depot',name:'Outpost supply',summary:'Prepare materials for a new camp.',tasks:[
  craft('Cut planks',['Oak Planks','Birch Planks','Spruce Planks','Jungle Planks','Acacia Planks','Dark Oak Planks','Mangrove Planks','Cherry Planks'],16),
  craft('Smelt glass',['Glass'],4),craft('Craft chests',['Chest'],2)]}
];
const bounded=(v,max)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
export function commissionBook(saved){
 const finished=Object.fromEntries(commissions.map(c=>[c.id,bounded(saved?.finished?.[c.id],9999)]));
 let active=commissions.find(c=>c.id===saved?.active)||null;
 let counts=active?active.tasks.map((t,i)=>bounded(saved?.counts?.[i],t.target)):[];
 // A partially corrupt or old finished snapshot must never mint a completion.
 if(active&&active.tasks.every((t,i)=>counts[i]===t.target)){active=null;counts=[]}
 let last=commissions.find(c=>c.id===saved?.last&&finished[c.id]>0)?.id||null;
 let track=Boolean(active&&saved?.track===true);
 return {
  get active(){return active},get counts(){return counts.slice()},
  get total(){return Object.values(finished).reduce((a,b)=>a+b,0)},
  get distinct(){return Object.values(finished).filter(n=>n>0).length},
  get last(){return last},get track(){return track},completed:id=>finished[id]||0,
  accept(id){
   const candidate=commissions.find(c=>c.id===id);
   if(active||!candidate)return false;
   active=candidate;counts=active.tasks.map(()=>0);track=true;return true;
  },
  abandon(){if(!active)return false;active=null;counts=[];track=false;return true},
  setTrack(value){if(!active||track===Boolean(value))return false;track=Boolean(value);return true},
  record(event,name,count=1){
   if(!active||typeof name!=='string'||!Number.isSafeInteger(count)||count<1)return null;
   let changed=false;
   active.tasks.forEach((t,i)=>{
    if(t.event!==event||!t.names.includes(name)||counts[i]>=t.target)return;
    counts[i]=Math.min(t.target,counts[i]+count);changed=true;
   });
   if(!changed)return null;
   if(active.tasks.some((t,i)=>counts[i]<t.target))return {complete:false};
   const done=active;finished[done.id]=Math.min(9999,finished[done.id]+1);last=done.id;
   active=null;counts=[];track=false;
   return {complete:true,id:done.id,name:done.name};
  },
  snapshot(){return {active:active?.id??null,counts:counts.slice(),finished:{...finished},last,track}}
 };
}
