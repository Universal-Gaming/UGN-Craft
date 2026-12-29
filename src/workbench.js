import {batches,batchQuote} from './batches.js';
import {displayName,nameMatches} from './content-names.js';
import {validRecipe} from './recipe-transaction.js';

export const WORKSHOP_PAGE=48;
export function variantKey(recipe){
 return JSON.stringify([recipe.output,recipe.count,Object.entries(recipe.ingredients).sort(([a],[b])=>a.localeCompare(b))]);
}
export function workshopGroups(recipes,allowed,category){
 const groups=new Map(),seen=new Set();
 for(const recipe of recipes){
  if(!validRecipe(recipe)||!allowed(recipe))continue;
  const key=variantKey(recipe);if(seen.has(key))continue;
  seen.add(key);
  if(!groups.has(recipe.output))groups.set(recipe.output,{name:recipe.output,category:category(recipe.output),variants:[]});
  groups.get(recipe.output).variants.push(recipe);
 }
 return [...groups.values()];
}
export function workshopAvailable(recipe,stock){
 return validRecipe(recipe)?Math.max(0,batches(recipe,stock)):0;
}
export function chooseVariant(group,stock,query='',preferred=null){
 if(!group?.variants.length)return null;
 if(group.variants.includes(preferred))return preferred;
 const q=query.trim();
 const matching=q&&!nameMatches(group.name,q)?group.variants.filter(r=>Object.keys(r.ingredients).some(n=>nameMatches(n,q))):group.variants;
 const eligible=matching.length?matching:group.variants;
 return eligible.reduce((best,r)=>!best||workshopAvailable(r,stock)>workshopAvailable(best,stock)?r:best,null);
}
export function filterWorkshop(groups,stock,{query='',category='All',readyOnly=false}={}){
 const q=query.trim();
 return groups.flatMap(group=>{
  if(category!=='All'&&group.category!==category)return [];
  const matching=nameMatches(group.name,q)?group.variants:group.variants.filter(r=>Object.keys(r.ingredients).some(n=>nameMatches(n,q)));
  if(!matching.length)return [];
  const available=Math.max(...matching.map(r=>workshopAvailable(r,stock)));
  return readyOnly&&!available?[]:[{...group,available}];
 }).sort((a,b)=>Number(b.available>0)-Number(a.available>0)||displayName(a.name).localeCompare(displayName(b.name))||a.name.localeCompare(b.name));
}
export function workshopQuote(recipe,stock,mode){
 if(!validRecipe(recipe)||![1,4,'max'].includes(mode))return null;
 const available=workshopAvailable(recipe,stock),count=mode==='max'?Math.max(1,available):mode;
 const quote=batchQuote(recipe,count);
 if(!quote)return null;
 return {count,available,quantity:quote.quantity,ingredients:quote.ingredients.map(([name,needed])=>({name,needed,owned:stock.get(name)||0,missing:Math.max(0,needed-(stock.get(name)||0))})),ready:available>=count};
}
