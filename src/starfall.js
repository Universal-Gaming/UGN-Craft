import {wilds,wildRegion} from './wilds.js';
import {insideArea} from './world-library.js';
import {climateMap} from './climate.js';

// Find an inland sample, favouring the interior of a habitat over a loose
// patch on its boundary. No chunk generation or unbounded world searches.
export function habitat(seed,origin,name,limit){
 if(!wilds.some(w=>w.name===name))return null;
 const sample=climateMap(seed);
 const x0=Math.round(origin.x/6)*6,z0=Math.round(origin.z/6)*6;
 let best=null,score=Infinity;
 for(let i=-24;i<=24;i++)for(let j=-24;j<=24;j++){
  const x=x0+i*6,z=z0+j*6,d=Math.hypot(x-origin.x,z-origin.z);
  if(d>=score||!insideArea(x,z,limit)||wildRegion(seed,x,z).name!==name)continue;
  const h=sample(x,z).h;
  if(h<4||h>42)continue;
  const fringe=[[9,0],[-9,0],[0,9],[0,-9]].some(([a,b])=>wildRegion(seed,x+a,z+b).name!==name);
  const cost=d+(fringe?28:0);
  if(cost<score){score=cost;best={x,z,name,habitat:true}}
 }
 return best;
}

export function starfall(saved,stock){
 const goals=wilds.flatMap(w=>[w.meal,w.gem+' Beacon']);
 const made=new Set(goals.filter(n=>stock.get(n)>0||(Array.isArray(saved)&&saved.includes(n))));
 return {
  record(name){
   if(!goals.includes(name)||made.has(name))return false;
   made.add(name);return true;
  },
  rows(seen,visited){
   return wilds.map(w=>{
    const tasks=[
     [visited.has(w.name),'Visit '+w.name],
     [seen.has(w.animal),'Observe '+w.animal],
     [made.has(w.meal),'Craft '+w.meal+' · 3 '+w.plant],
     [made.has(w.gem+' Beacon'),'Craft '+w.gem+' Beacon · '+w.gem+', 2 '+w.plant+', 2 '+w.stone]
    ];
    return {w,tasks,count:tasks.filter(([done])=>done).length};
   });
  },
  snapshot(){return [...made]}
 };
}

// Study routes point to a region. Reaching a different inland patch of
// that same region also counts, without retiring a similarly named pin.
export function studyArrival(target,terrain,rows){
 if(target?.habitat!==true||terrain.h<4||terrain.name!==target.name)return null;
 const row=rows.find(r=>r.w.name===terrain.name);
 if(!row)return null;
 const next=row.tasks.find(([done])=>!done);
 return terrain.name+' · '+(next?next[1]:'Study complete');
}
