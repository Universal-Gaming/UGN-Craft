// Offer at most 8 batches or 64 output items per shortcut.
export function batches(recipe,stock){
 const amounts=Object.entries(recipe.ingredients).map(([name,n])=>Math.floor((stock.get(name)||0)/n));
 return Math.min(8,Math.floor(64/recipe.count),...amounts);
}
export function craftBatch(recipe,stock,count=1){
 if(!Number.isSafeInteger(count)||count<1||count>batches(recipe,stock))return false;
 const output=stock.get(recipe.output)||0;
 const total=output+recipe.count*count;
 if(!Number.isSafeInteger(total))return false;
 for(const [name,n] of Object.entries(recipe.ingredients))stock.set(name,stock.get(name)-count*n);
 stock.set(recipe.output,(stock.get(recipe.output)||0)+recipe.count*count);
 return true;
}

// UI readiness uses the same bounded batch calculation as the actual craft.
// A carried furnace remains required for the inventory smelting shortcut.
export function availableBatches(recipe,stock,requiresFurnace=false){
 if(requiresFurnace&&!(stock.get('Furnace')>0))return 0;
 return Math.max(0,batches(recipe,stock));
}
export function batchQuote(recipe,count){
 if(!Number.isSafeInteger(count)||count<1||count>8||recipe.count*count>64)return null;
 return {quantity:recipe.count*count,ingredients:Object.entries(recipe.ingredients).map(([name,n])=>[name,n*count])};
}
