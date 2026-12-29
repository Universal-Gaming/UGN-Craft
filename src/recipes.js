import {forge,riftForge,crownMonuments} from './vaults.js';
import {wildRecipes} from './wilds.js';
import {frontierRecipes} from './frontier.js';
export const recipes=[];
const add=(output,count,ingredients)=>recipes.push({output,count,ingredients});
for(const wood of ['Oak','Birch','Spruce','Jungle','Acacia','Dark Oak','Mangrove','Cherry'])add(wood+' Planks',4,{[wood+' Log']:1});
for(const wood of ['Oak','Birch','Spruce','Jungle','Acacia','Dark Oak','Mangrove','Cherry']){add('Stick',4,{[wood+' Planks']:2});add('Crafting Table',1,{[wood+' Planks']:4});add('Chest',1,{[wood+' Planks']:8});}add('Furnace',1,{Cobble:8});add('Torch',4,{Coal:1,Stick:1});add('Bread',1,{Wheat:3});
for(const [tier,material] of [['Wooden','Oak Planks'],['Stone','Cobble'],['Iron','Iron Ingot'],['Golden','Gold Ingot'],['Diamond','Diamond']])for(const [tool,n,sticks] of [['Pickaxe',3,2],['Axe',3,2],['Shovel',1,2],['Hoe',2,2],['Sword',2,1]])add(tier+' '+tool,1,{[material]:n,Stick:sticks});
for(const wood of ['Birch','Spruce','Jungle','Acacia','Dark Oak','Mangrove','Cherry'])for(const [tool,n,sticks] of [['Pickaxe',3,2],['Axe',3,2],['Shovel',1,2],['Hoe',2,2],['Sword',2,1]])add('Wooden '+tool,1,{[wood+' Planks']:n,Stick:sticks});
add('Bow',1,{Stick:3,String:3});add('Arrow',4,{Flint:1,Stick:1,Feather:1});add('Fishing Rod',1,{Stick:3,String:2});add('Shears',1,{'Iron Ingot':2});add('Bucket',1,{'Iron Ingot':3});
export const smelting=[['Raw Iron','Iron Ingot'],['Raw Gold','Gold Ingot'],['Raw Copper','Copper Ingot'],['Sand','Glass'],['Cobble','Stone']].map(([input,output])=>({output,count:1,ingredients:{[input]:1,Coal:1}}));
export function craftRecipe(recipe,stock){if(!Object.entries(recipe.ingredients).every(([name,n])=>(stock.get(name)||0)>=n))return false;for(const [name,n] of Object.entries(recipe.ingredients))stock.set(name,stock.get(name)-n);stock.set(recipe.output,(stock.get(recipe.output)||0)+recipe.count);return true;}

for(const [tier,material] of [['Leather','Leather'],['Iron','Iron Ingot'],['Golden','Gold Ingot'],['Diamond','Diamond']])for(const [piece,count] of [['Helmet',5],['Chestplate',8],['Leggings',7],['Boots',4]])add(tier+' '+piece,1,{[material]:count});

for(const meat of ['Beef','Pork','Mutton','Chicken'])smelting.push({output:'Cooked '+meat,count:1,ingredients:{['Raw '+meat]:1,Coal:1}});

add('Shield',1,{'Oak Planks':6,'Iron Ingot':1});

for(const wood of ['Oak','Birch','Spruce','Jungle','Acacia','Dark Oak','Mangrove','Cherry']){add(wood+' Door',3,{[wood+' Planks']:6});add(wood+' Trapdoor',2,{[wood+' Planks']:6});add(wood+' Fence Gate',1,{[wood+' Planks']:2,Stick:4});add('Red Bed',1,{[wood+' Planks']:3,'White Wool':3});}

recipes.push(...frontierRecipes);

import {workshop} from './workshop.js';
workshop(add);

for(const [fish,output] of [['River Trout','Cooked Salmon'],['Silverfin','Cooked Cod']])smelting.push({output,count:1,ingredients:{[fish]:1,Coal:1}});
// Regional building materials and utility conversions.
for(const [output,ingredients,count=1] of [
 ['Wood',{'Oak Log':1}],['Planks',{Wood:1},4],['Leaves',{'Oak Leaves':1}],
 ['Red Nether Bricks',{'Nether Bricks':4,'Red Sand':1},4],
 ['Crimson Nylium',{'Crimson Stem':1,Dirt:2},2],['Warped Nylium',{'Warped Stem':1,Dirt:2},2],
 ['Nether Wart Block',{'Nether Wart Crop':4}],['Warped Wart Block',{'Warped Stem':1,'Nether Wart Crop':3}],
 ['Honeycomb Block',{Sugar:3,'Sweet Berries':2}],['Honey Block',{'Honeycomb Block':1,Sugar:1}],
 ['Slime Block',{'Honey Block':1,'Glow Berries':2}],['Dried Kelp Block',{'Glowfern':4,Coal:1}],
 ['Gilded Blackstone',{Blackstone:2,'Gold Ingot':1},2],['Obsidian Crying',{Obsidian:1,'Ender Pearl':1}],
 ['Froglight Ochre',{Glowstone:1,Dandelion:1}],['Froglight Verdant',{Glowstone:1,Fern:1}],
 ['Froglight Pearlescent',{Glowstone:1,'Rift Bloom':1}],['Sculk Catalyst',{Sculk:2,'Rift Husk':1}],
 ['Reinforced Deepslate',{'Deepslate Bricks':4,'Iron Ingot':1},4],
 ['Flint and Steel',{Flint:1,'Iron Ingot':1}],['Blaze Rod',{Stick:1,'Magma Block':1}],
 ['Ender Pearl',{'Rift Husk':1,'Amethyst Shard':1}],['Gunpowder',{Coal:1,'Redstone Dust':1}],
 ['Glow Berries',{'Sweet Berries':2,'Glowstone Dust':1},2],['Rabbit Stew',{'Cooked Chicken':1,Carrot:1,'Brown Mushroom':1}],
 ['Lava Bucket',{Bucket:1,'Magma Block':2}],['Obsidian',{'Lava Bucket':1,Ice:1},2],
 ['Torch',{Stick:2,'Blaze Rod':1},6],['Arrow',{Stick:2,Gunpowder:1,Flint:1},6],
 ['Furnace',{Cobble:6,'Flint and Steel':1}]
])add(output,count,ingredients);
add('Switch',1,{Stick:1,Cobble:1});
add('Signal Lamp',1,{Glass:2,Torch:1,'Copper Ingot':1});

recipes.push(...wildRecipes);
recipes.push(forge,riftForge);
recipes.push(...crownMonuments);
add('Red Bed',1,{'Pale Oak Planks':3,'White Wool':3});
add('Lantern',1,{Torch:1,'Copper Ingot':2,Glass:1});
// Portable local river transport, crafted from any matching plank species.
for(const wood of ['Oak','Birch','Spruce','Jungle','Acacia','Dark Oak','Mangrove','Cherry','Pale Oak'])add('Reed Skiff',1,{[wood+' Planks']:6,Stick:2,String:1});

// Homestead alternate meals combine forage with farming and renewable animal
// products. Classic recipe options remain available; no new item IDs.
add('Sun Crisp',1,{Sunspike:1,Wheat:1,Egg:1});
add('Mooncap Soup',1,{Mooncap:1,'Brown Mushroom':1,Carrot:1});
add('Reed Cake',1,{'Mist Reed':1,Wheat:1,Egg:1});
add('Lily Jam',1,{'Flare Lily':1,'Sweet Berries':1,Sugar:1});
// Resource-efficient original constructions from husbandry and regional plants.
add('Woven Reed Panel',4,{'Mist Reed':2,Stick:2,'Gloam Silk':1});
add('Aurora Mosaic',4,{'Prism Moss':2,'Glint Scale':1,'Verdigris Shale':2});
add('Stellar Lantern',1,{'Daystar':1,'Copper Ingot':1,Glass:2});
add('Mossy Stone Bricks',4,{'Stone Bricks':4,'Prism Moss':1});
