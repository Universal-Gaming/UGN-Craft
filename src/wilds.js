import {hash} from './frontier.js';
export const wilds=[
 {name:'Sunveil Steppe',animal:'Crownlope',plant:'Sunspike',stone:'Ochre Stone',ore:'Daystar Ore',gem:'Daystar',drop:'Crown Velvet',meal:'Sun Crisp',color:0xe49e48,bloom:0xffd96a,texture:'star',sky:0xffce88},
 {name:'Mooncap Hollow',animal:'Gloam Hare',plant:'Mooncap',stone:'Lilac Stone',ore:'Twilight Ore',gem:'Twilight Pearl',drop:'Gloam Silk',meal:'Mooncap Soup',color:0x8167aa,bloom:0xe3a6ff,texture:'bell',sky:0xb899f5},
 {name:'Tideglass Fen',animal:'Fincrest',plant:'Mist Reed',stone:'Lagoon Stone',ore:'Seaglass Ore',gem:'Sea Prism',drop:'Crest Scale',meal:'Reed Cake',color:0x357f87,bloom:0x62f8df,texture:'fern',sky:0x79dfdb},
 {name:'Rosefire Grove',animal:'Cinderkit',plant:'Flare Lily',stone:'Rose Stone',ore:'Firebloom Ore',gem:'Firebloom Ruby',drop:'Cinder Down',meal:'Lily Jam',color:0xad5365,bloom:0xff8781,texture:'star',sky:0xffafbd}
];
// Riftlands extends the four existing habitats without changing their legacy generation.
export const riftRegions=[
 {...wilds[0],name:'Opal Barrens',animal:'Prismback',stone:'Lilac Stone',plant:'Sunspike',ore:'Twilight Ore',color:0x8e94bb,bloom:0xc8e4fa,sky:0xadc9ee},
 {...wilds[3],name:'Emberglass Marsh',animal:'Embercrest',stone:'Lagoon Stone',plant:'Flare Lily',ore:'Firebloom Ore',color:0x7e6d65,bloom:0xffb16c,sky:0xf6af85}
];
// Crownlands adds two regions without changing existing world seeds.
export const crownRegions=[
 {...wilds[1],name:'Auroral Basin',animal:'Prismback',stone:'Frostglass Stone',plant:'Mooncap',ore:'Twilight Ore',color:0x869ab9,bloom:0xa7faff,sky:0xc0b7ff},
 {...wilds[0],name:'Copperbloom Highlands',animal:'Crownlope',stone:'Verdigris Shale',plant:'Sunspike',ore:'Daystar Ore',color:0x558b79,bloom:0xffd491,sky:0xb3eac8}
];
export function wildRegion(seed,x,z,riftlands=false){
 const a=Math.floor((x+24+5*Math.sin(z/13))/48),b=Math.floor((z+16+5*Math.cos(x/11))/48);
 const legacy=wilds[(a+2*b+Math.floor(hash(seed,0,0,121)*4))&3];
 if(!riftlands)return legacy;
 const regions=riftlands==='crownlands'?[...wilds,...riftRegions,...crownRegions]:[...wilds,...riftRegions];
 const choice=Math.floor(hash(seed,a,b,281)*regions.length);
 return regions[choice];
}
export const wildBlocks=[],wildItems=[],wildRecipes=[];
for(const w of wilds){
 const tile=w.gem+' Tile',light=w.gem+' Beacon',cloth=w.animal+' Weave';
 wildBlocks.push({name:w.stone,color:w.color,texture:'strata'},{name:w.ore,color:w.bloom,texture:'vein'},
  {name:w.plant,color:w.bloom,shape:'plant',texture:w.texture},
  {name:tile,color:w.color,texture:'mosaic'},{name:light,color:w.bloom,texture:'inlay',light:w.bloom},
  {name:cloth,color:w.bloom,texture:'woven'});
 for(const name of [w.gem,w.drop,w.meal])wildItems.push({name,color:name===w.drop?w.color:w.bloom,kind:name===w.meal?'food':'resource',category:name===w.meal?'Food':'Resources'});
 wildRecipes.push({output:tile,count:6,ingredients:{[w.stone]:4,[w.gem]:1}},
  {output:light,count:2,ingredients:{[w.gem]:1,[w.plant]:2,[w.stone]:2}},
  {output:cloth,count:4,ingredients:{[w.drop]:1,[w.plant]:1}},
  {output:w.meal,count:1,ingredients:{[w.plant]:3}});
}

export function scatterWilds(area,seed,cx,cz,blocks,ids,riftlands=false){
 for(let x=cx*16;x<cx*16+16;x++)for(let z=cz*16;z<cz*16+16;z++){
  const w=wildRegion(seed,x,z,riftlands),patch=hash(seed,Math.floor(x/4),Math.floor(z/4),808);
  let surface=false;
  for(let y=44;y>=-9;y--){
   const key=[x,y,z].join(','),b=blocks[area.get(key)];
   if(!b)continue;
   if(b.name==='Stone'&&patch<.55){
    const seam=hash(seed,x,z,103+y);
    area.set(key,ids.get(seam<.064?w.ore:w.stone));
   }
   if(surface||b.shape==='plant')continue;
   surface=true;
   if(y<4||!['Grass','Sand','Snow','Podzol','Red Sand','Moss Block'].includes(b.name)||Math.hypot(x,z-10)<4)continue;
   const k=[x,y+1,z].join(','),roll=hash(seed,x,z,733);
   if(patch<(crownRegions.includes(w)?.67:riftlands&&riftRegions.includes(w)?.49:.22))area.set(key,ids.get(w.stone));
   if(area.has(k))continue;
   if(roll<.14)area.set(k,ids.get(w.plant));
   else if(roll>(crownRegions.includes(w)?.965:.982)&&patch<.55){
    const height=1+Math.floor(hash(seed,x,z,947)*3);
    for(let i=1;i<=height;i++){
     const pos=[x,y+i,z].join(',');if(area.has(pos))break;
     area.set(pos,ids.get(i===height?w.ore:w.stone));
    }
   }
  }
 }
}
