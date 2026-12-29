import {miningRule} from './mining.js';
import {wilds} from './wilds.js';

export const MAX_DEPOSITS=64;
const ores=['Obsidian','Coal Ore','Iron Ore','Gold Ore','Diamond Ore','Emerald Ore','Copper Ore','Lapis Ore','Redstone Ore','Star-Iron Ore','Lumicrystal Ore',...wilds.map(w=>w.ore)];
// Compute the field guide from the same mining rules that actually award drops.
// No hardness, tier or loot changes are introduced by the survey.
const descriptions=new Map(ores.map(name=>{
 const tools=['Wooden','Stone','Iron','Diamond','Netherite'].map(t=>t+' Pickaxe');
 const tool=tools.find(nameOfTool=>miningRule({name},{name:nameOfTool,kind:'Pickaxe'}).drop);
 return [name,Object.freeze({name,tool,drop:miningRule({name},{name:tool,kind:'Pickaxe'}).drop})];
}));
export const depositInfo=name=>descriptions.get(name)??null;
const coord=n=>Number.isSafeInteger(n)&&Math.abs(n)<1e6;
const point=p=>p&&[p.x,p.y,p.z].every(coord);
export const depositKey=p=>point(p)?[p.x,p.y,p.z].join(','):null;
const valid=row=>point(row)&&!!depositInfo(row.name)&&Object.keys(row).length===4;
export function validDepositNotes(rows){
 return Array.isArray(rows)&&rows.length<=MAX_DEPOSITS&&rows.every(valid)&&new Set(rows.map(depositKey)).size===rows.length;
}
export function depositChart(saved,inside=()=>true){
 const notes=new Map();
 if(Array.isArray(saved))for(const row of saved.slice(0,MAX_DEPOSITS))if(valid(row)&&inside(row.x,row.z))notes.set(depositKey(row),{name:row.name,x:row.x,y:row.y,z:row.z});
 return {
  get count(){return notes.size},
  record(name,p){
   const key=depositKey(p);
   if(!depositInfo(name)||!key||!inside(p.x,p.z))return {ok:false,reason:'invalid'};
   const prior=notes.get(key);
   if(prior?.name===name)return {ok:true,changed:false,note:prior};
   if(!prior&&notes.size>=MAX_DEPOSITS)return {ok:false,reason:'full'};
   const note={name,x:p.x,y:p.y,z:p.z};notes.set(key,note);return {ok:true,changed:true,note};
  },
  remove(p){return notes.delete(depositKey(p))},
  // Only a confirmed edit or an actual visible block observation may remove a note.
  invalidate(p,current){const key=depositKey(p),prior=notes.get(key);if(!prior||prior.name===current)return false;return notes.delete(key)},
  has(p){const note=notes.get(depositKey(p));return !!note&&note.name===p?.name},
  all(){return [...notes.values()].map(p=>({...p}))},
  nearby(p){return [...notes.values()].sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y,a.z-p.z)-Math.hypot(b.x-p.x,b.y-p.y,b.z-p.z)||a.name.localeCompare(b.name)).map(q=>({...q}))},
  snapshot(){return [...notes.values()].map(p=>({...p}))}
 };
}
export const surveyTarget=note=>({...note,survey:true});
export function reconcileSurveyTarget(target,chart){
 if(!target?.survey)return target;
 return chart.has(target)?target:null;
}
