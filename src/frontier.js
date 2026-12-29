// UGN Studios' original Aurora Frontier content pack, v1.
// Numeric block IDs are appended in registry.js; never reorder the established registry.
export const frontierBlocks=[
 {name:'Aetherstone',color:0x655a88,texture:'strata'},
 {name:'Verdigris Shale',color:0x507977,texture:'strata'},
 {name:'Sunscar Basalt',color:0x946044,texture:'strata'},
 {name:'Frostglass Stone',color:0x8facc8,texture:'strata'},
 {name:'Star-Iron Ore',color:0xc1a9ef,texture:'vein'},
 {name:'Lumicrystal Ore',color:0x6df4e3,texture:'vein'},
 {name:'Glowfern',color:0x6fe3bd,shape:'plant',texture:'fern'},
 {name:'Rift Bloom',color:0xc7a2fa,shape:'plant',texture:'star'},
 {name:'Ember Tuft',color:0xf5bb79,shape:'plant',texture:'fern'},
 {name:'Frostbell',color:0xbcecff,shape:'plant',texture:'bell'},
 {name:'Dusk Orchid',color:0xf6a9df,shape:'plant',texture:'star'},
 {name:'Prism Moss',color:0x79aa9d,texture:'moss'},
 {name:'Star-Iron Inlay',color:0x997eb8,texture:'inlay'},
 {name:'Aurora Mosaic',color:0x7dc9cf,texture:'mosaic'},
 {name:'Stellar Lantern',color:0x83f4e9,shape:'lantern',texture:'inlay',light:0x83f4e9},
 {name:'Woven Reed Panel',color:0xb3a075,texture:'woven'}
];
export const frontierItems=[
 {name:'Star-Iron Fragment',color:0xb9ace7,kind:'resource',category:'Resources'},
 {name:'Lumicrystal Shard',color:0x70eecd,kind:'resource',category:'Resources'},
 {name:'Glint Scale',color:0x80b4be,kind:'resource',category:'Resources'},
 {name:'Bristle Plume',color:0xc79ae6,kind:'resource',category:'Resources'},
 {name:'Rift Husk',color:0x7a689e,kind:'resource',category:'Resources'}
];
export const frontierRecipes=[
 {output:'Star-Iron Inlay',count:4,ingredients:{'Star-Iron Fragment':2,Aetherstone:4}},
 {output:'Aurora Mosaic',count:4,ingredients:{'Lumicrystal Shard':1,'Verdigris Shale':4}},
 {output:'Stellar Lantern',count:1,ingredients:{'Lumicrystal Shard':2,'Star-Iron Fragment':1,Glass:2}},
 {output:'Woven Reed Panel',count:2,ingredients:{Glowfern:2,'Ember Tuft':2,Stick:2}},
 {output:'Aurora Mosaic',count:2,ingredients:{'Glint Scale':1,'Bristle Plume':1,'Frostglass Stone':2}},
 {output:'Stellar Lantern',count:1,ingredients:{'Rift Husk':2,'Lumicrystal Shard':1,Glass:2}}
];
export const frontierRegions=[
 {name:'Aurora Highlands',rock:'Aetherstone',flora:['Rift Bloom','Dusk Orchid']},
 {name:'Jade Basin',rock:'Verdigris Shale',flora:['Glowfern','Prism Moss']},
 {name:'Ember Reach',rock:'Sunscar Basalt',flora:['Ember Tuft']},
 {name:'Glasswake',rock:'Frostglass Stone',flora:['Frostbell','Glowfern']}
];
export function validPreset(value){return value==='crownlands'?'crownlands':value==='abyss'?'abyss':value==='riftlands'?'riftlands':value==='homestead'?'homestead':value==='underdeep'?'underdeep':value==='vaults'?'vaults':value==='wilds'?'wilds':value==='living'?'living':value==='frontier'?'frontier':'classic';}
export function hash(seed,x,z,y=0){
 let n=(Math.imul(x,0x45d9f3b)^Math.imul(z,0x119de1f3)^Math.imul(y,0x27d4eb2d)^Math.imul(seed,0x9e3779b1))>>>0;
 n=Math.imul(n^(n>>>16),0x45d9f3b)>>>0;n=Math.imul(n^(n>>>16),0x45d9f3b)>>>0;return ((n^(n>>>16))>>>0)/4294967296;
}
export function frontierRegion(seed,x,z){return frontierRegions[Math.floor(hash(seed,Math.floor(x/48),Math.floor(z/48),919)*4)]}
// Apply per-column resources to existing terrain after generation. Does not
// modify classic worlds or cross chunk boundaries. All coordinates deterministic.
export function decorateFrontier(area,seed,cx,cz,blocks,ids){
 const x0=cx*16,z0=cz*16;
 for(let x=x0;x<x0+16;x++)for(let z=z0;z<z0+16;z++){
  const region=frontierRegion(seed,x,z);
  let surface=null;
  for(let y=55;y>=-9;y--){
   const key=x+','+y+','+z,b=area.get(key),block=blocks[b];
   if(surface===null&&b!==undefined&&!block?.shape&&!/Log|Leaves/.test(block?.name||''))surface={y,b};
   if(b!==2)continue;
   const pocket=hash(seed,Math.floor(x/4),Math.floor(z/4),Math.floor(y/3)),detail=hash(seed,x,z,y);
   if(y<3&&pocket>.88&&detail>.55)area.set(key,ids.get('Lumicrystal Ore'));
   else if(y<6&&pocket<.10&&detail>.48)area.set(key,ids.get('Star-Iron Ore'));
   else if(y<(surface?.y??0)-2&&pocket>.61&&pocket<.79)area.set(key,ids.get(region.rock));
  }
  if(!surface||surface.b!==0||Math.hypot(x,z-10)<4)continue;
  const key=x+','+(surface.y+1)+','+z;
  const d=hash(seed,x,z,811);
  if(d<.07&&(area.get(key)===undefined||blocks[area.get(key)]?.shape==='plant')){
   const flora=region.flora[Math.floor(hash(seed,x,z,812)*region.flora.length)];
   area.set(key,ids.get(flora));
  }
 }
 return area;
}
