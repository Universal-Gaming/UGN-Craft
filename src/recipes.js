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
