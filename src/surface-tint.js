import {climateMap} from './climate.js';
import {hash} from './frontier.js';

// The coarse wetness is interpolated across chunk edges. Cache only within one
// rebuilt grass batch to avoid unbounded memory while exploring. No world data
// or registry values are modified.
export function grassTint(seed,sample=climateMap(seed)){
 const cache=new Map(),spacing=8;
 const cell=(x,z)=>{
  const key=x+','+z;
  if(!cache.has(key))cache.set(key,sample(x*spacing,z*spacing).wet);
  return cache.get(key);
 };
 const lerp=(a,b,t)=>a+(b-a)*t;
 return (x,z)=>{
  const a=Math.floor(x/spacing),b=Math.floor(z/spacing),u=x/spacing-a,v=z/spacing-b;
  const wet=lerp(lerp(cell(a,b),cell(a+1,b),u),lerp(cell(a,b+1),cell(a+1,b+1),u),v);
  const patch=(hash(seed,Math.floor(x/2),Math.floor(z/2),733)-.5)*.09;
  const detail=(hash(seed,x,z,734)-.5)*.055;
  // Neutral at medium moisture, warm dry grass and cooler deep green wetland.
  const drift=(wet-.5)*.30,level=1+patch+detail;
  return [level*(1-drift),level*(1+drift*.22),level*(1+drift*.65)];
 };
}
export function leafLight(seed,x,y,z,exposed){
 const patch=hash(seed,Math.floor(x/3),Math.floor(z/3),Math.floor(y/3));
 const detail=hash(seed,x,z,y);
 return (exposed?1.03:.86)+patch*.13+detail*.06;
}
