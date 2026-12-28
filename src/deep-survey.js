// Survey existing natural caverns without changing generated terrain or saved edits.
import {blocks} from './world.js';
import {underdeepColumn,underdeepCell} from './underdeep.js';
import {hash} from './frontier.js';
import {climateMap} from './climate.js';
import {safePosition} from './checkpoint.js';
import {insideArea} from './world-library.js';
import {roofExposure,lightVisible,opaqueBlock} from './cave-light.js';
import {playerOverlaps} from './player-collision.js';

const MAX_SITES=128, MAX_CACHE=24;
const chunkKey=(x,z)=>Math.floor(x/16)+','+Math.floor(z/16);
const names=['Echo','Mica','Sable','Vesper','Quartz','Cobalt','Hollow','Moonstone','Cinder','Onyx','Glint','Rift'];
const nameFor=(seed,cx,cz,y)=>names[Math.floor(hash(seed,cx,cz,317)*names.length)]+(y<-6?' Deep':' Grotto');
const toPoint=(seed,cx,cz,x,y,z)=>({name:nameFor(seed,cx,cz,y),x,y,z,deep:true});
const cell=(x,y,z)=>[x,y,z].join(',');
const ids=new Map(blocks.map((b,i)=>[b.name,i]));

// The candidate comes from the original seed rather than current player edits.
// Every marked site is an actual safe standing position in a natural cavern.
export function deepLandmark(seed,cx,cz,sample=climateMap(seed)){
 if(!Number.isSafeInteger(cx)||!Number.isSafeInteger(cz)||Math.abs(cx)>62437||Math.abs(cz)>62437)return null;
 // Evaluate only the cave field, not trees, buildings, or surface chunks.
 const world=new Map();
 for(let x=cx*16;x<cx*16+16;x++)for(let z=cz*16;z<cz*16+16;z++){
  const h=sample(x,z).h,col=underdeepColumn(seed,x,z,h,sample);
  for(let y=-18;y<=h;y++){
   const material=underdeepCell(seed,x,y,z,col);
   if(material!==null)world.set(cell(x,y,z),ids.get(material??'Stone'));
  }
 }
 let best=null,score=-Infinity;
 const preferDeep=hash(seed,cx,cz,318)>.33;
 for(let x=cx*16+2;x<cx*16+14;x++)for(let z=cz*16+2;z<cz*16+14;z++){
  const h=sample(x,z).h;
  for(let floor=-16;floor<=Math.min(4,h-8);floor++){
   if(!opaqueBlock(blocks[world.get(cell(x,floor,z))])||world.has(cell(x,floor+1,z))||world.has(cell(x,floor+2,z)))continue;
   const y=Math.round((floor+2.12)*100)/100;
   let open=0;
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]])
    if(!world.has(cell(x+dx,floor+1,z+dz))&&!world.has(cell(x+dx,floor+2,z+dz)))open++;
   if(open<4||!safePosition(world,blocks,[x,y,z])||roofExposure(world,blocks,{x,y,z}).rock<.6)continue;
   const s=open+((y<-6)===preferDeep?3:0)+hash(seed,x,z,floor*17+319);
   if(s>score){score=s;best=toPoint(seed,cx,cz,x,y,z);}
  }
 }
 return best;
}
function restore(seed,raw,limit){
 if(!raw||!Number.isSafeInteger(raw.x)||!Number.isSafeInteger(raw.z)||!Number.isFinite(raw.y)||
 Math.abs(raw.x)>999000||Math.abs(raw.z)>999000||raw.y<-14||raw.y>7||
 !insideArea(raw.x,raw.z,limit))return null;
 const cx=Math.floor(raw.x/16),cz=Math.floor(raw.z/16);
 return toPoint(seed,cx,cz,raw.x,raw.y,raw.z);
}
export function deepSurvey({seed,world,blocks,limit,saved,enabled=true}){
 const discovered=new Map(),cache=new Map(),sample=climateMap(seed);
 if(enabled&&Array.isArray(saved))for(const row of saved.slice(0,MAX_SITES)){
  const q=restore(seed,row,limit);if(q)discovered.set(chunkKey(q.x,q.z),q);
 }
 function candidate(cx,cz){
  const k=cx+','+cz;
  if(!cache.has(k)){
   cache.set(k,deepLandmark(seed,cx,cz,sample));
   if(cache.size>MAX_CACHE)cache.delete(cache.keys().next().value);
  }
  return cache.get(k);
 }
 return {
  get count(){return discovered.size},
  snapshot:()=>[...discovered.values()].map(({x,y,z})=>({x,y,z})),
  locations:()=>[...discovered.values()],
  nearby(p){return [...discovered.values()].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z,a.y-p.y)-Math.hypot(b.x-p.x,b.z-p.z,b.y-p.y)).slice(0,6)},
  hint(p){
   if(!enabled||discovered.size>=MAX_SITES||![p.x,p.y,p.z].every(Number.isFinite)||!insideArea(p.x,p.z,limit)||
    p.y>sample(Math.round(p.x),Math.round(p.z)).h-4||discovered.has(chunkKey(p.x,p.z)))return null;
   const q=candidate(Math.floor(p.x/16),Math.floor(p.z/16));
   if(!q||!insideArea(q.x,q.z,limit)||Math.abs(p.y-q.y)>3||Math.hypot(p.x-q.x,p.z-q.z)>10||roofExposure(world,blocks,p).rock<.4)return null;
   return q;
  },
  enter(p){
   if(!enabled||discovered.size>=MAX_SITES||![p.x,p.y,p.z].every(Number.isFinite)||!insideArea(p.x,p.z,limit)||
    p.y>sample(Math.round(p.x),Math.round(p.z)).h-4)return null;
   const k=chunkKey(p.x,p.z);if(discovered.has(k))return null;
   const q=candidate(Math.floor(p.x/16),Math.floor(p.z/16));
   if(!q||!insideArea(q.x,q.z,limit)||Math.abs(p.y-q.y)>1.3||Math.hypot(p.x-q.x,p.z-q.z)>3||
    !safePosition(world,blocks,[q.x,q.y,q.z])||playerOverlaps(world,blocks,p)||roofExposure(world,blocks,p).rock<.4||
    !lightVisible(world,blocks,p,q))return null;
   discovered.set(k,q);
   return {...q,xp:discovered.size%3===0?45:q.y<-6?25:15};
  }
 };
}
