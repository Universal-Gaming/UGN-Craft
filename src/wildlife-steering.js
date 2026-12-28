// Local steering over the existing bounded population. No new saved keys,
// pathfinding grids or network messages; family/mating behavior keeps priority.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function nearestAdult(m,mobs,maxDistance=16){
 let closest=null,range=maxDistance;
 for(const other of mobs){
  if(other===m||other.baby||other.kind!==m.kind)continue;
  const d=distance(m,other);
  if(d<range){range=d;closest=other}
 }
 return closest;
}
export function herdHeading(m,mobs,wander){
 let nearest=null,range=12;
 for(const other of mobs){
  if(other===m||other.kind!==m.kind||other.baby||other.love||other.flee||Math.abs(other.y-m.y)>2)continue;
  const d=distance(m,other);
  if(d<range){range=d;nearest=other}
 }
 if(!nearest)return wander;
 const dx=nearest.x-m.x,dz=nearest.z-m.z;
 // A little breathing room, including an exact-overlap fallback that
 // separates differently numbered animals without random extra work.
 if(range<1.25)return range>.001?Math.atan2(-dx,-dz):wander+(m.id%2?Math.PI/2:-Math.PI/2);
 if(range>5)return Math.atan2(dx,dz);
 return wander;
}
