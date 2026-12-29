import {deepHostiles} from './abyss.js';
import {homesteadFauna,riftFauna,regionalFauna} from './homestead-fauna.js';
import {animalFood} from './breeding.js';
import {products} from './fieldwork.js';
import {hostileNames} from './population.js';
import {wilds} from './wilds.js';
import {vaults,riftVaults,crownVaults,allVaults} from './vaults.js';

export function species(profile){
 const names=['Cow','Chicken','Pig','Sheep'];
 if(profile.frontier)names.push('Glintback','Bristlewing');
 if(profile.wild)names.push(...wilds.map(w=>w.animal));
 if(profile.homestead)names.push(...Object.keys(homesteadFauna));
 names.push(...hostileNames.filter(k=>profile.abyss||!deepHostiles.includes(k)));
 if(profile.riftlands)names.push(...Object.keys(riftFauna));
 if(profile.vault)names.push(...(profile.crownlands?crownVaults:profile.riftlands?riftVaults:vaults).map(v=>v.boss));
 return names;
}
export function speciesGroup(kind){return allVaults.some(v=>v.boss===kind)?"Guardians":hostileNames.includes(kind)?"Threats":"Wildlife"}
export function notes(kind){
 const wild=wilds.find(w=>w.animal===kind);
 const vault=allVaults.find(v=>v.boss===kind);
 const rule=products[kind];
 if(vault)return vault.name+' · '+vault.hp+' HP · '+vault.loot;
 if(deepHostiles.includes(kind))return 'Dungeon threat · '+(kind==='Basalt Lurker'?'18 HP · Scoria lunge':'28 HP · Resonance strike');
 if(hostileNames.includes(kind))return 'Night hunter · '+({Sentinel:'12 HP',Skitter:'10 HP',Strider:'16 HP'})[kind];
 const facts=[wild?.name||regionalFauna[kind]?.habitat||'Daytime wildlife','Feed '+animalFood[kind]];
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
