import {vaultFor} from './vaults.js';
import {animalFood} from './breeding.js';
import {products} from './fieldwork.js';
import {hostileNames} from './population.js';

export function describeCreature(m,survival){
 const max=vaultFor(m)?.hp||({Chicken:4,Sentinel:12,Strider:16})[m.kind]||10;
 const hostile=!!vaultFor(m)||hostileNames.includes(m.kind);
 let hints=[];
 if(m.baby)hints.push('Grows in '+Math.ceil(m.baby)+'s');
 else if(hostile)hints.push(m.wind>0?'Dodge now!':m.stun>0?'Staggered':m.cool>0?'Recovering':survival?'Hostile':'Hostile species');
 else if(survival){
  if(m.love)hints.push('Seeking mate');
  else if(m.cool)hints.push('Resting '+Math.ceil(m.cool)+'s');
  else if(animalFood[m.kind])hints.push('Feed '+animalFood[m.kind]);
  const rule=products[m.kind];
  if(rule)hints.push(m.harvest?rule[1]+' in '+Math.ceil(m.harvest)+'s':(rule[0]||'Empty hand')+' → '+rule[1]);
 }
 return {title:(m.baby?'Young ':'')+m.kind+' · '+m.hp+'/'+max,hint:hints.join(' · '),ratio:m.hp/max,hostile};
}
