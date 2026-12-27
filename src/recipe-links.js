import {recipes,smelting} from './recipes.js';

export function sources(recipe,stock,allowed){
 const required=Object.entries(recipe.ingredients);
 if(smelting.includes(recipe))required.unshift(['Furnace',1]);
 const result=[];
 for(const [name,amount] of required){
  const missing=amount-(stock.get(name)||0);
  if(missing<=0||!allowed(name))continue;
  for(const [category,list] of [['Crafting',recipes],['Smelting',smelting]]){
   if(list.some(r=>r.output===name&&r!==recipe))result.push({name,category,missing});
  }
 }
 return result;
}
