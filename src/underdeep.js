// An opt-in generation preset. Coordinates are global, including negatives,
// so chunk workers and adjacent chunks agree without neighbor dependencies.
import {hash} from './frontier.js';
import {climateMap} from './climate.js';
export const underdeepFloor=-18;
const cell=48;
export function underdeepEntrance(seed,x,z,sample=climateMap(seed)){
 const a=Math.floor(x/cell),b=Math.floor(z/cell);
 const cx=a*cell+12+Math.floor(hash(seed,a,b,123)*8),cz=b*cell+20+Math.floor(hash(seed,a,b,124)*8);
 const step=x-cx;
 if(step<0||step>18||Math.abs(z-cz)>1||Math.hypot(cx,cz-10)<12)return null;
 const start=sample(cx,cz).h,end=sample(cx+18,cz).h;
 if(start<6||end<4)return null;
 return {floor:start-Math.floor(step/2),step};
}
export function underdeepColumn(seed,x,z,h,sample){
 const phase=hash(seed,0,0,198)*Math.PI*2;
 const a=Math.abs(Math.sin(x*.087+Math.sin(z*.067+phase)*.58+phase));
 const b=Math.abs(Math.sin(z*.085+Math.sin(x*.071-phase)*.65-phase));
 const c=Math.abs(Math.sin(x*.086+Math.sin(z*.071-phase)*.65+phase+1.2));
 const d=Math.abs(Math.sin(z*.084+Math.sin(x*.062+phase)*.6-phase+.9));
 const upper=Math.min(h-5,3+Math.sin(x*.055+phase)*2+Math.cos(z*.049-phase)*2);
 const lower=-12+Math.sin(x*.065+phase)*1.5+Math.cos(z*.061-phase)*1.2;
 const entrance=underdeepEntrance(seed,x,z,sample);
 return {h,upper,lower,a,b,c,d,entrance};
}
export function underdeepCell(seed,x,y,z,col){
 const {h,upper,lower,a,b,c,d,entrance}=col;
 if(y===underdeepFloor)return 'Bedrock';
 if(y<underdeepFloor||y>h)return undefined;
 if(entrance&&y===entrance.floor&&y<h-2)return 'Stone';
 if(entrance&&y>entrance.floor&&y<=entrance.floor+3)return null;
 if(y>=h-2)return undefined; // Preserve the existing topsoil and surface.
 const high=Math.min(a,b)/.24,low=Math.min(c,d)/.25;
 const roomUpper=a<.27&&b<.27,roomLower=c<.28&&d<.28;
 const upperRadius=roomUpper?3.4:2.15,lowerRadius=roomLower?3:2.15;
 if(y>underdeepFloor+1&&y<h-3&&(
    high*high+((y-upper)/upperRadius)**2<1||
    low*low+((y-lower)/lowerRadius)**2<1||
    (a<.10&&d<.10&&y>lower-1&&y<upper+1)))return null;
 // Seeded, compact veins clustered in 4×3×4 cells. The depth bands are
 // deliberate; rare ores cannot appear in the shallow topsoil.
 const ax=Math.floor(x/4),ay=Math.floor(y/3),az=Math.floor(z/4);
 const vein=hash(seed,ax,az,ay*31+210);
 if(vein>.90&&hash(seed,x,z,y*37+211)>.38){
  const q=hash(seed,ax,az,ay*31+212);
  if(y>-2)return q<.46?'Coal Ore':q<.76?'Copper Ore':'Iron Ore';
  if(y>-10)return q<.44?'Iron Ore':q<.68?'Copper Ore':q<.83?'Gold Ore':'Lapis Ore';
  // Gem seams contain fewer valuable blocks than the common metal veins.
  if(q>=.90&&hash(seed,x,z,y*47+213)<.74)return 'Iron Ore';
  return q<.35?'Iron Ore':q<.60?'Gold Ore':q<.78?'Redstone Ore':q<.90?'Lapis Ore':q<.97?'Diamond Ore':'Emerald Ore';
 }
 const stratum=Math.sin(x*.08+z*.053+y*.43+phaseFree(seed));
 return y<-9?(stratum>.35?'Slate':stratum<-.45?'Andesite':'Stone'):
  stratum>.55?'Granite':stratum<-.6?'Diorite':'Stone';
}
function phaseFree(seed){return hash(seed,0,0,199)*6.283185307;}
export function extendUnderdeep(area,seed,cx,cz,ids){
 const sample=climateMap(seed);
 for(let x=cx*16;x<cx*16+16;x++)for(let z=cz*16;z<cz*16+16;z++){
  const h=sample(x,z).h,col=underdeepColumn(seed,x,z,h,sample);
  for(let y=underdeepFloor;y<=h;y++){
   const name=underdeepCell(seed,x,y,z,col);if(name===undefined)continue;
   const key=[x,y,z].join(',');
   if(name===null)area.delete(key);else area.set(key,ids.get(name));
  }
 }
}
