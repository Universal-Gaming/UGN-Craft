// Family recipes share material costs across wood and stone variants.
export function workshop(add){
 const wood=['Oak','Birch','Spruce','Jungle','Acacia','Dark Oak','Mangrove','Cherry','Bamboo','Pale Oak','Crimson','Warped'];
 for(const [i,w] of wood.entries()){
  const p=w+' Planks',log=w+(i>=10?' Stem':' Log');
  if(i<10){
   add(w+' Stripped Log',1,{[log]:1});
   add(p,4,{[w+' Stripped Log']:1});
   add(w+' Slab',6,{[p]:3});add(w+' Stairs',4,{[p]:6});
  }
  if(i>=8){
   add(p,4,{[log]:1});add('Stick',4,{[p]:2});add('Crafting Table',1,{[p]:4});add('Chest',1,{[p]:8});
   add(w+' Door',3,{[p]:6});add(w+' Trapdoor',2,{[p]:6});add(w+' Fence Gate',1,{[p]:2,Stick:4});
   for(const [tool,n] of Object.entries({Pickaxe:3,Axe:3,Shovel:1,Hoe:2,Sword:2}))add('Wooden '+tool,1,{[p]:n,Stick:tool==='Sword'?1:2});
  }
  add(w+' Fence',3,{[p]:4,Stick:2});add(w+' Button',1,{[p]:1});add(w+' Pressure Plate',1,{[p]:2});
 }
 for(const [w,base] of Object.entries({Stone:'Stone',Cobblestone:'Cobble','Stone Brick':'Stone Bricks',Brick:'Red Bricks',Sandstone:'Sandstone',Quartz:'Quartz Block',Blackstone:'Blackstone','Deepslate Brick':'Deepslate Bricks','Mossy Cobblestone':'Mossy Cobblestone','Mud Brick':'Mud Bricks'})){
  if(!['Mud Brick','Mossy Cobblestone'].includes(w)){
   add(w+' Slab',6,{[base]:3});add(w+' Stairs',4,{[base]:6});
  }
  if(!['Stone','Quartz'].includes(w))add(w+' Wall',6,{[base]:6});
 }
 const dyes={White:'Bone',Orange:'Orange Tulip',Magenta:'Allium','Light Blue':'Blue Orchid',Yellow:'Dandelion',Lime:'Fern',Pink:'Pink Tulip',Gray:'Slate','Light Gray':'Azure Bluet',Cyan:'Glowfern',Purple:'Rift Bloom',Blue:'Cornflower',Brown:'Dirt',Green:'Short Grass',Red:'Poppy',Black:'Coal'};
 for(const [c,dye] of Object.entries(dyes)){
  if(c!=='White')add(c+' Wool',1,{'White Wool':1,[dye]:1});
  add(c+' Carpet',3,{[c+' Wool']:2});add(c+' Stained Glass',4,{Glass:4,[dye]:1});
  add(c+' Terracotta',4,{Clay:4,[dye]:1});add(c+' Concrete Powder',4,{Sand:2,Gravel:2,[dye]:1});
  add(c+' Concrete',4,{[c+' Concrete Powder']:4,Clay:1});
 }
 for(const [base,out] of Object.entries({Coal:'Coal',Diamond:'Diamond',Emerald:'Emerald','Iron Ingot':'Iron','Gold Ingot':'Gold','Copper Ingot':'Copper','Redstone Dust':'Redstone','Lapis Lazuli':'Lapis','Raw Copper':'Raw Copper','Raw Gold':'Raw Gold','Raw Iron':'Raw Iron','Netherite Ingot':'Netherite',Bone:'Bone',Wheat:'Hay Bale'})){
  const block=base==='Wheat'?out:out+' Block';add(block,1,{[base]:9});add(base,9,{[block]:1});
 }
 for(const [input,outputs] of Object.entries({
  Granite:['Polished Granite'],Diorite:['Polished Diorite'],Andesite:['Polished Andesite'],
  Stone:['Stone Bricks','Smooth Stone'],'Stone Bricks':['Cracked Stone Bricks','Chiseled Stone Bricks'],
  Sandstone:['Smooth Sandstone','Chiseled Sandstone'],'Quartz Block':['Quartz Pillar','Chiseled Quartz','Smooth Quartz','Quartz Bricks'],
  Slate:['Deepslate Bricks'],'Deepslate Bricks':['Deepslate Tiles'],Mud:['Packed Mud'],'Packed Mud':['Mud Bricks'],
  'Copper Block':['Exposed Copper','Chiseled Copper','Cut Copper'],'Exposed Copper':['Weathered Copper'],'Weathered Copper':['Oxidized Copper'],'Oxidized Copper':['Cut Oxidized Copper'],
  Netherrack:['Nether Bricks'],'Soul Sand':['Soul Soil'],Prismarine:['Dark Prismarine'],'Amethyst Block':['Purpur Block']
 }))for(const name of outputs)add(name,4,{[input]:4});
 const make=(name,inputs,n=1)=>add(name,n,inputs);
 make('White Wool',{String:4});make('Red Bricks',{Clay:4,Coal:1},4);make('Sandstone',{Sand:4});make('Red Sandstone',{'Red Sand':4});
 make('Packed Ice',{Ice:4});make('Blue Ice',{'Packed Ice':4});make('Tinted Glass',{Glass:2,'Amethyst Shard':1},2);
 make('Mossy Cobblestone',{Cobble:2,Fern:1},2);make('Mossy Stone Bricks',{'Stone Bricks':2,Fern:1},2);
 make('Chain',{'Iron Ingot':1},3);make('Iron Bars',{'Iron Ingot':3},8);make('Lantern',{Torch:1,Chain:1});
 make('Soul Torch',{'Soul Sand':1,Stick:1,Coal:1},4);make('Soul Lantern',{'Soul Torch':1,Chain:1});
 make('Redstone Torch',{'Redstone Dust':1,Stick:1});make('Flower Pot',{Clay:3});make('Ladder',{Stick:7},3);make('Scaffolding',{'Bamboo Log':2,String:1},4);
 make('Paper',{Wheat:2},3);make('Book',{Paper:3,Leather:1});make('Bookshelf',{Book:3,'Oak Planks':4});
 make('Compass',{'Iron Ingot':2,'Redstone Dust':1});make('Clock',{'Gold Ingot':2,'Redstone Dust':1});make('Map',{Paper:4,Compass:1});
 make('Crossbow',{Bow:1,'Iron Ingot':2,Stick:2});make('Trident',{'Iron Ingot':3,Stick:2,'Copper Ingot':1});
 make('Glass Bottle',{Glass:3},3);make('Golden Apple',{Apple:1,'Gold Ingot':4});make('Sugar',{'Sweet Berries':2});
 make('Pumpkin Pie',{Pumpkin:1,Sugar:1,Egg:1});make('Cookie',{Sugar:1,Wheat:2},4);make('Mushroom Stew',{'Brown Mushroom':1,'Red Mushroom':1});
 make('Melon',{'Melon Slice':4});make('Sweet Berry Bush',{'Sweet Berries':3});
 make('Netherite Ingot',{'Ancient Debris':2,'Gold Ingot':2});make('UGN Cosmic Stone',{'Star-Iron Fragment':1,Obsidian:2},2);
 make('UGN Cyan Crystal',{'Lumicrystal Shard':2,'Amethyst Shard':1});make('Glowstone Dust',{'Lumicrystal Shard':1},2);make('Glowstone',{'Glowstone Dust':4});
 make('Sea Lantern',{Prismarine:4,'Glowstone Dust':1});make('Shroomlight',{'Brown Mushroom':1,'Glowstone Dust':1});
 for(const part of ['Axe','Sword','Pickaxe','Shovel','Hoe','Helmet','Chestplate','Boots','Leggings'])make('Netherite '+part,{['Diamond '+part]:1,'Netherite Ingot':1});
}
