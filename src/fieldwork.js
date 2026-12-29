import {homesteadFauna} from './homestead-fauna.js';
import {wilds} from './wilds.js';
export const products={...Object.fromEntries(Object.entries(homesteadFauna).map(([kind,v])=>[kind,v.product])),...Object.fromEntries(wilds.map(w=>[w.animal,['Shears',w.drop,35]])),
 Sheep:['Shears','White Wool',25],Cow:['Bucket','Milk Bucket',30],
 Chicken:[null,'Egg',35],Glintback:['Shears','Glint Scale',40],
 Bristlewing:['Shears','Bristle Plume',40]
};
export function gather(mob,tool,consume,collect){
 const rule=products[mob.spec.name];
 if(!rule||mob.baby||mob.harvest>0||rule[0]!==tool)return false;
 if(tool==='Bucket'&&!consume())return false;
 collect(rule[1]);mob.harvest=rule[2];return true;
}
export function fieldReading(tool,pos,day){
 const x=Math.round(pos.x),z=Math.round(pos.z);
 if(tool==='Clock'){
  const minutes=Math.floor(((day+.25)%1)*1440);
  return 'World time '+String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
 }
 if(tool==='Compass'){
  const angle=Math.round(Math.atan2(-x,z-10)*4/Math.PI);
  return 'Spawn · '+Math.round(Math.hypot(x,z-10))+' blocks '+(['N','NE','E','SE','S','SW','W','NW'][(angle+8)%8]);
 }
 if(tool==='Map')return 'X '+x+'   Y '+Math.round(pos.y)+'   Z '+z;
 return '';
}
