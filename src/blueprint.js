import {recipes,smelting} from './recipes.js';
import {displayName} from './content-names.js';

export function recipeKey(r){
 return JSON.stringify([smelting.includes(r),r.output,r.count,Object.entries(r.ingredients).sort()]);
}
export function findPlan(key){
 return key && [...recipes,...smelting].find(r=>recipeKey(r)===key) || null;
}
export function progress(r,stock){
 const needs=Object.entries(r.ingredients);
 if(smelting.includes(r))needs.unshift(['Furnace',1]);
 const missing=needs.filter(([name,n])=>(stock.get(name)||0)<n);
 return missing.map(([name,n])=>displayName(name)+' '+(stock.get(name)||0)+'/'+n).join(' · ')||'Ready in '+(smelting.includes(r)?'Smelting':'Crafting');
}
