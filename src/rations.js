// UGN survival balance: food restores hunger and provides a bounded
// travel reserve. Every edible canonical item has an explicit profile.
const nutrition={
 Apple:[4,1],Bread:[5,2],Carrot:[3,1],Potato:[3,.5],
 'Cooked Beef':[8,3.5],'Cooked Pork':[8,3],'Cooked Mutton':[6,2.5],'Cooked Chicken':[6,2.5],
 'Raw Beef':[2,.25],'Raw Pork':[2,.25],'Raw Mutton':[2,.25],'Raw Chicken':[2,.25],
 Cookie:[2,.25],'Melon Slice':[3,.5],'Golden Apple':[8,4],
 Egg:[2,.25],Beetroot:[3,1],'Sweet Berries':[2,.5],'Glow Berries':[3,.75],
 'Cooked Salmon':[7,3],'Cooked Cod':[6,2.5],'Pumpkin Pie':[7,3],
 'Mushroom Stew':[6,2.5],'Rabbit Stew':[8,3.5],
 'Sun Crisp':[6,2.5],'Mooncap Soup':[6,2.5],'Reed Cake':[6,2.5],'Lily Jam':[6,2.5],
 'Milk Bucket':[5,1.5,'Bucket'],'Water Bottle':[2,0,'Glass Bottle']
};
export const reserveLimit=8;
export function ration(name){
 if(!Object.hasOwn(nutrition,name))return null;
 const [food,reserve,container]=nutrition[name];
 return {food,reserve,container:container??null,drink:Boolean(container)};
}
export function rationDetails(name){
 const r=ration(name);
 return r?('+'+r.food+' food'+(r.reserve?' · +'+r.reserve+' reserve':'')):'';
}
// Stage both input and empty vessel before changing inventory. Fail closed if
// a received stack was malformed or the container cannot fit.
export function stageRation(stock,name,allowed=()=>true){
 const r=ration(name),n=stock.get(name);
 if(!r||!allowed(name)||!Number.isSafeInteger(n)||n<1)return null;
 const next=new Map(stock);
 if(n===1)next.delete(name);else next.set(name,n-1);
 if(r.container){
  const count=next.get(r.container)??0;
  if(!allowed(r.container)||!Number.isSafeInteger(count)||count<0||!Number.isSafeInteger(count+1))return null;
  next.set(r.container,count+1);
 }
 return next;
}
// At least a displayed point of food must be missing. This prevents an
// accidental click from wasting a meal while the HUD still reads 20/20.
export function useRation(vitals,name,spend,meal){
 const r=ration(name);
 if(!r||vitals.dead)return {ok:false,reason:'unavailable'};
 if(vitals.hunger>19)return {ok:false,reason:'full'};
 if(!spend(name))return {ok:false,reason:'unavailable'};
 const before=vitals.hunger,reserveBefore=vitals.reserve;
 vitals.eat(r.food,r.reserve);
 const bonus=meal?.start(name)??false;
 return {ok:true,food:vitals.hunger-before,reserve:vitals.reserve-reserveBefore,bonus};
}
