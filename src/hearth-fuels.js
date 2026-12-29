import {smelting} from './recipes.js';
import {batches,batchQuote} from './batches.js';
import {validRecipe} from './recipe-transaction.js';

// Placed hearths can burn existing carried materials. Carbon fuel remains
// faster; a kindling bundle and two planks have equal cost in the stock economy.
// All alternatives are generated from known furnace recipes, never submitted
// by a consumer as an arbitrary ingredient list.
export const HEARTH_FUELS=Object.freeze([
 Object.freeze({name:'Coal',cost:1,rate:1}),
 Object.freeze({name:'Stick',cost:4,rate:1.5}),
 ...['Oak','Birch','Spruce','Jungle','Acacia','Dark Oak','Mangrove','Cherry','Pale Oak','Bamboo','Crimson','Warped'].map(wood=>Object.freeze({name:wood+' Planks',cost:2,rate:1.5}))
]);
const fuelByName=new Map(HEARTH_FUELS.map(f=>[f.name,f]));
const variants=new Map(),canonical=new Map(),fuelFor=new Map();
for(const base of smelting){
 const options=new Map();
 if(!validRecipe(base)||base.ingredients.Coal!==1)continue;
 for(const fuel of HEARTH_FUELS){
  // Combining the fuel with an input of the same type could change the base
  // material cost. Never generate that ambiguous alternative.
  if(fuel.name!=='Coal'&&Object.hasOwn(base.ingredients,fuel.name))continue;
  const recipe=fuel.name==='Coal'?base:Object.freeze({output:base.output,count:base.count,ingredients:Object.freeze({...Object.fromEntries(Object.entries(base.ingredients).filter(([n])=>n!=='Coal')),[fuel.name]:fuel.cost})});
  options.set(fuel.name,recipe);canonical.set(recipe,base);fuelFor.set(recipe,fuel);
 }
 variants.set(base,options);
}
export function hearthVariant(base,fuel='Coal'){return variants.get(base)?.get(fuel)??null}
export const canonicalHearthRecipe=recipe=>canonical.get(recipe)??null;
export const hearthFuel=recipe=>fuelFor.get(recipe)??null;
export const hearthFuelRule=name=>fuelByName.get(name)??null;

// Fixed batch modes must remain fixed even if supplies are low. Max selects
// the currently unallocated amount (bounded to 8 batches or 64 output items).
export function hearthOrder(recipe,free,mode){
 if(!validRecipe(recipe)||![1,4,'max'].includes(mode))return null;
 const available=Math.max(0,batches(recipe,free));
 if(!Number.isSafeInteger(available))return null;
 const count=mode==='max'?Math.max(1,available):mode;
 const quote=batchQuote(recipe,count);
 if(!quote)return null;
 return {...quote,count,available,ready:available>=count,lines:quote.ingredients.map(([name,needed])=>{
  const carried=free.get(name)||0;
  return {name,needed,free:carried,missing:Math.max(0,needed-carried)};
 })};
}
