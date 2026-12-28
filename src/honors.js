import {recipes,smelting} from './recipes.js';
import {maxWear} from './toolcare.js';
import {fishNames} from './tidecast.js';

const outputs=new Set([...recipes,...smelting].map(r=>r.output));
const fishMeals=new Set(['Cooked Salmon','Cooked Cod']);
const ingots=new Set(['Iron Ingot','Gold Ingot','Copper Ingot','Netherite Ingot']);
const bounded=(n,max)=>Number.isSafeInteger(n)&&n>0?Math.min(n,max):0;
const task=(label,value,target)=>({label,count:bounded(value,target),target});
export function fieldHonors(saved={}){
 const crafts=new Set(Array.isArray(saved?.crafts)?saved.crafts.filter(n=>outputs.has(n)).slice(0,64):[]);
 // Keep only the eight required distinct outputs; old progress cannot regress.
 const distinct=new Set([...crafts].slice(0,8));
 let repairs=bounded(saved?.repairs,3),cooked=bounded(saved?.cooked,3),metal=bounded(saved?.metal,6);
 function record(event,name,count=1){
  if(!Number.isSafeInteger(count)||count<1)return false;
  let changed=false;
  if(event==='repair'&&maxWear(name)&&count===1&&repairs<3){repairs++;return true}
  if(event!=='craft'||!outputs.has(name))return false;
  if(distinct.size<8&&!distinct.has(name)){distinct.add(name);changed=true}
  if(fishMeals.has(name)&&cooked<3){cooked=Math.min(3,cooked+count);changed=true}
  if(ingots.has(name)&&metal<6){metal=Math.min(6,metal+count);changed=true}
  return changed;
 }
 function rows({regions=0,sites=0,species=0,fish={}}={}){
  const catches=fishNames.reduce((sum,n)=>sum+bounded(fish?.[n],6),0);
  const varieties=fishNames.filter(n=>bounded(fish?.[n],1)>0).length;
  return [
   {id:'honorTrail',name:'Wayfinder',reward:'Solstice',tasks:[
    task('Discover regions',regions,2),task('Survey cabins or ruins',sites,2),task('Observe creature species',species,4)]},
   {id:'honorTide',name:'Tidekeeper',reward:'Abyssal',tasks:[
    task('Land fish with Tidecast',catches,6),task('Catch both fish species',varieties,2),task('Cook fish',cooked,3)]},
   {id:'honorForge',name:'Artificer',reward:'Foundry',tasks:[
    task('Craft distinct recipe outputs',distinct.size,8),task('Repair worn tools',repairs,3),task('Produce metal ingots',metal,6)]}
  ].map(h=>({...h,done:h.tasks.filter(t=>t.count===t.target).length}));
 }
 return {record,rows,stats:context=>Object.fromEntries(rows(context).map(h=>[h.id,h.done])),snapshot(){return {crafts:[...distinct],repairs,cooked,metal}}};
}
