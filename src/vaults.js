import {climateMap} from './climate.js';
export const vaults=[
 {x:40,z:8,name:'Sunken Court',boss:'Vesper Knight',hp:36,stone:'Lagoon Stone',lamp:'Sea Prism Beacon',color:0x59fbe3,loot:'Tide Sigil',gift:'Iron Ingot',xp:30},
 {x:8,z:-56,name:'Ember Crucible',boss:'Ashmantle',hp:56,stone:'Rose Stone',lamp:'Firebloom Ruby Beacon',color:0xff8752,loot:'Ember Sigil',gift:'Firebloom Ruby',xp:55},
 {x:-72,z:40,name:'Hollow Spire',boss:'Void Regent',hp:82,stone:'Lilac Stone',lamp:'Twilight Pearl Beacon',color:0xce9aff,loot:'Eclipse Sigil',gift:'Diamond',xp:90}
];
export const riftVaults=[
 {x:56,z:-24,name:'Opal Resonance Keep',boss:'Prism Colossus',hp:68,stone:'Lilac Stone',lamp:'Twilight Pearl Beacon',color:0x9fc8ff,loot:'Resonance Seal',gift:'Twilight Pearl',xp:65,tier:1},
 {x:-56,z:72,name:'Cinderglass Citadel',boss:'Cinder Sovereign',hp:96,stone:'Rose Stone',lamp:'Firebloom Ruby Beacon',color:0xffbd70,loot:'Cinder Seal',gift:'Firebloom Ruby',xp:100,tier:2}
];
export const crownVaults=[
 {x:56,z:-56,name:'Auroral Bastion',boss:'Aurora Sentinel',hp:84,stone:'Frostglass Stone',lamp:'Twilight Pearl Beacon',color:0x98f6ff,loot:'Aurora Crest',gift:'Twilight Pearl',xp:85,tier:1},
 {x:-72,z:72,name:'Copperbloom Sanctum',boss:'Verdigris Titan',hp:112,stone:'Verdigris Shale',lamp:'Daystar Beacon',color:0xe2e697,loot:'Verdigris Crest',gift:'Daystar',xp:120,tier:2}
];
export const crownRelics=crownVaults.map(v=>({name:v.loot,kind:'resource',category:'Resources',color:v.color}));
export const crownMonuments=[
 {output:'Stellar Lantern',count:6,ingredients:{'Aurora Crest':1,Glass:6}},
 {output:'Aurora Mosaic',count:16,ingredients:{'Verdigris Crest':1,'Verdigris Shale':8}}
];
export const allVaults=[...vaults,...riftVaults,...crownVaults];
export const vaultFor=m=>allVaults.find(v=>v.boss===m.kind);
export function floorAt(seed,v){return Math.max(4,climateMap(seed)(v.x,v.z).h)}
export function buildVault(area,seed,cx,cz,ids,courts=vaults){
 const v=courts.find(v=>Math.floor(v.x/16)===cx&&Math.floor(v.z/16)===cz);
 if(!v)return;
 const y=floorAt(seed,v),tier=v.tier??vaults.indexOf(v);
 const put=(x,h,z,name)=>area.set([x+v.x,h+y,z+v.z].join(','),ids.get(name));
 for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){
  const edge=Math.max(Math.abs(x),Math.abs(z)),axis=Math.min(Math.abs(x),Math.abs(z));
  for(let h=y+1;h<=55;h++)area.delete([x+v.x,h,z+v.z].join(','));
  for(let h=-1;h>=-4&&h+y>-10;h--)put(x,h,z,v.stone);
  put(x,0,z,(edge===5||edge===1)&&axis===0?v.lamp:edge===5||(!axis&&edge<5)?'Star-Iron Inlay':v.stone);
  if(edge===7&&axis>1){
   const height=axis===7?6+tier:axis===2?5:3+(axis%2);
   for(let h=1;h<=height;h++)put(x,h,z,h===height&&[2,7].includes(axis)?v.lamp:h===3?'Star-Iron Inlay':v.stone);
  }
  const pillar=tier===0?edge===4&&axis===4:tier===1?edge===4&&axis===2:edge===5&&axis===3;
  if(pillar)for(let h=1;h<=4;h++)put(x,h,z,h===4?v.lamp:v.stone);
  if(edge===6&&axis===0)put(x,0,z,v.lamp);
  if(v.tier!==undefined&&edge===3&&axis===0){put(x,0,z,v.lamp);}
  if(v.tier!==undefined&&edge===6&&axis===4)for(let h=1;h<=2;h++)put(x,h,z,h===2?v.lamp:v.stone);
 }
}
// Three relics yield a permanent weapon. World clear state is stored separately.
export const relics=vaults.map(v=>({name:v.loot,kind:'resource',category:'Resources',color:v.color}));
export const blade={name:'Eclipse Saber',kind:'Sword',category:'Tools',color:0xbb95ff};
export const forge={output:blade.name,count:1,ingredients:Object.fromEntries(relics.map(r=>[r.name,1]))};

export const riftRelics=riftVaults.map(v=>({name:v.loot,kind:'resource',category:'Resources',color:v.color}));
export const riftBlade={name:'Resonance Blade',kind:'Sword',category:'Tools',color:0xffd2a8};
export const riftForge={output:riftBlade.name,count:1,ingredients:{'Resonance Seal':1,'Cinder Seal':1,'Iron Ingot':2}};

// A north-south stair tunnel links the surface trail to the guardian court.
// Both exits are open, with a pair of alcoves below the central roof.
export function buildPassage(area,seed,cx,cz,ids,courts=vaults){
 const v=courts.find(v=>Math.floor(v.x/16)===cx&&Math.floor(v.z/16)+1===cz);
 if(!v)return;
 const y=floorAt(seed,v);
 for(let t=0;t<16;t++)for(let x=-6;x<=6;x++){
  const depth=Math.min(5,t,15-t),width=t>=5&&t<=10?6:2;
  const pos=h=>[v.x+x,y+h,v.z+8+t].join(',');
  const set=(h,n)=>area.set(pos(h),ids.get(n));
  if(Math.abs(x)>width)continue;
  for(let h=-depth;h+y<=55;h++)area.delete(pos(h));
  set(-depth,x===0?'Star-Iron Inlay':v.stone);
  if(Math.abs(x)===width){
   for(let h=1-depth;h<=1;h++)set(h,h===-depth+2&&t%3===0?v.lamp:v.stone);
  }else if(depth===5){
   set(0,x===0&&t%2===0?v.lamp:v.stone);
   if(Math.abs(x)===3&&[6,9].includes(t))for(let h=-4;h<=-1;h++)set(h,h===-2?v.lamp:v.stone);
   if(Math.abs(x)===5&&t===8)set(-4,'Vault Cache');
  }
 }
}
