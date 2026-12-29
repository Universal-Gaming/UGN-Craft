import {structureLayout} from './structures.js';
const names=['Lantern','Heather','Raven','Kestrel','Comet','Mica','Quartz','Willow','Silver','Cobalt','Nova','Drift'];
const key=q=>q.x+','+q.z;
export function landmark(seed,cx,cz,preset='classic'){
 const site=structureLayout(seed,cx,cz,preset);
 if(!site)return null;
 const i=Math.abs(Math.imul(cx,31)+Math.imul(cz,17)+seed)%names.length;
 return {...site,name:names[i]+' '+site.kind};
}
export function survey(seed,world,blocks,saved,preset='classic'){
 const sites=new Map();
 for(const pos of (Array.isArray(saved)?saved:[]).slice(0,128)){
  if(typeof pos!=='string'||!/^[-]?\d{1,6},[-]?\d{1,6}$/.test(pos))continue;
  const [x,z]=pos.split(',').map(Number);
  const q=landmark(seed,Math.floor(x/16),Math.floor(z/16),preset);
  if(q&&key(q)===pos)sites.set(pos,q);
 }
 function locate(cx,cz){
  const q=landmark(seed,cx,cz,preset);
  if(!q||sites.has(key(q)))return;
  for(let h=5;h<=56;h++){
   if(blocks[world.get([q.x+2,h,q.z-2].join(','))]?.name==='Chest'&&
      blocks[world.get([q.x,h-1,q.z].join(','))]?.name==='Cobble')return {...q,h};
  }
 }
 return {
  get count(){return sites.size},
  snapshot:()=>[...sites.keys()],
  locations:()=>[...sites.values()],
  nearby(p){
   return [...sites.values()].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)).slice(0,6);
  },
  scan(p,limit){
   const found=[],x=Math.floor(p.x/16),z=Math.floor(p.z/16);
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const q=locate(x+i,z+j);
    if(q&&(!limit||(q.x>=-limit&&q.x<limit&&q.z>=-limit&&q.z<limit)))found.push(q);
   }
   return found.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
  },
  enter(p){
   if(sites.size>=128)return;
   const q=locate(Math.floor(p.x/16),Math.floor(p.z/16));
   if(!q||Math.abs(p.y-q.h)>5||Math.hypot(p.x-q.x,p.z-q.z)>6)return;
   sites.set(key(q),q);
   return {...q,xp:sites.size%3===0?30:10};
  }
 };
}
