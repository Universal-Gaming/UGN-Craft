// World generation revision 2. Older saves keep their original generator.
export const habitats={
 'Aurora Highlands':{soil:'Podzol',tree:'Pale Oak',fauna:'Bristlewing',flowers:['Allium','Azure Bluet','Pink Tulip','White Tulip','Oxeye Daisy','Lily of the Valley','Sweet Berry Bush','Pumpkin'],seams:['Amethyst Block','Calcite','Lapis Ore','Quartz Block','Budding Amethyst','Tuff']},
 'Jade Basin':{soil:'Moss Block',tree:'Mangrove',fauna:'Glintback',flowers:['Blue Orchid','Brown Mushroom','Red Mushroom','Melon','Mangrove Propagule','Bamboo Log','Beetroot Crop'],seams:['Emerald Ore','Mud','Mycelium','Prismarine','Sponge','Dripstone Block']},
 'Ember Reach':{soil:'Red Sand',tree:'Bamboo',fauna:'Pig',flowers:['Dead Bush','Orange Tulip','Red Tulip','Torchflower','Nether Wart Crop','Crimson Stem','Pumpkin'],seams:['Basalt','Blackstone','Ancient Debris','Magma Block','Obsidian','Netherrack']},
 'Glasswake':{soil:'Snow',tree:'Spruce',fauna:'Sheep',flowers:['White Tulip','Wither Rose','Sweet Berry Bush','Brown Mushroom','Warped Stem','Pale Oak Sapling'],seams:['Ice','Packed Ice','Lapis Ore','End Stone','Sculk','Soul Sand']}
};
export function enrich(area,seed,cx,cz,blocks,ids,regionAt,hash){
 const put=(key,name)=>area.set(key,ids.get(name));
 for(let x=cx*16;x<cx*16+16;x++)for(let z=cz*16;z<cz*16+16;z++){
  const h=habitats[regionAt(seed,x,z).name];
  const field=hash(seed,Math.floor(x/7),Math.floor(z/7),220);
  const far=Math.hypot(x,z-10)>7;
  for(let y=-9;y<=34;y++){
   const key=x+','+y+','+z,id=area.get(key);
   if(id===undefined)continue;
   if(id===2&&y<4){
    const seam=hash(seed,Math.floor(x/3),Math.floor(z/3),301+Math.floor(y/3));
    if(seam<.18&&hash(seed,x,z,700+y)<.6)put(key,h.seams[Math.floor(seam/.18*h.seams.length)]);
   }
   if(!far)continue;
   const name=blocks[id].name;
   if(field<.42&&(name==='Oak Log'||name==='Oak Leaves'))put(key,h.tree+name.slice(3));
   if(!['Grass','Sand','Snow'].includes(name)||y<4)continue;
   const above=x+','+(y+1)+','+z;
   if(area.has(above))continue;
   if(field<.28)put(key,h.soil);
   const roll=hash(seed,x,z,942);
   if(roll<.065)put(above,h.flowers[Math.floor(roll/.065*h.flowers.length)]);
  }
 }
 return area;
}
