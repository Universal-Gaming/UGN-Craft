import {homesteadFauna} from './homestead-fauna.js';
import {animalFood} from './breeding.js';
import {products} from './fieldwork.js';
import {hostileNames} from './population.js';
import {wilds} from './wilds.js';
import {vaults} from './vaults.js';

export function species(profile){
 const names=['Cow','Chicken','Pig','Sheep'];
 if(profile.frontier)names.push('Glintback','Bristlewing');
 if(profile.wild)names.push(...wilds.map(w=>w.animal));
 if(profile.homestead)names.push(...Object.keys(homesteadFauna));
 names.push(...hostileNames);
 if(profile.vault)names.push(...vaults.map(v=>v.boss));
 return names;
}
export function speciesGroup(kind){return vaults.some(v=>v.boss===kind)?"Guardians":hostileNames.includes(kind)?"Threats":"Wildlife"}
export function notes(kind){
 const wild=wilds.find(w=>w.animal===kind);
 const vault=vaults.find(v=>v.boss===kind);
 const rule=products[kind];
 if(vault)return vault.name+' · '+vault.hp+' HP · '+vault.loot;
 if(hostileNames.includes(kind))return 'Night hunter · '+({Sentinel:'12 HP',Skitter:'10 HP',Strider:'16 HP'})[kind];
 const facts=[wild?.name||homesteadFauna[kind]?.habitat||'Daytime wildlife','Feed '+animalFood[kind]];
 if(rule)facts.push((rule[0]||'Empty hand')+' → '+rule[1]+' every '+rule[2]+'s');
 return facts.join(' · ');
}
export function sightings(profile,raw){
 const names=species(profile);
 const seen=new Set(Array.isArray(raw)?raw.filter(k=>names.includes(k)):[]);
 return {names,seen,observe(kind){
  if(!names.includes(kind)||seen.has(kind))return false;
  seen.add(kind);return true;
 }};
}
