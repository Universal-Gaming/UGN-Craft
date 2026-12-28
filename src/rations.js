import {meals} from './trail-meals.js';
const amounts={'Sun Crisp':6,'Mooncap Soup':6,'Reed Cake':6,'Lily Jam':6,Bread:5,'Golden Apple':8,'Cooked Beef':8,'Cooked Pork':8,'Cooked Mutton':6,'Cooked Chicken':6,'Raw Beef':2,'Raw Pork':2,'Raw Mutton':2,'Raw Chicken':2};
export function rationProfile(item){
 const name=item?.name;
 if(name==='Milk Bucket')return {food:5,verb:'Drank',container:'Bucket',sound:'drink',effect:null};
 if(name==='Water Bottle')return {food:2,verb:'Drank',container:'Glass Bottle',sound:'drink',effect:null};
 if(item?.category!=='Food'||typeof name!=='string')return null;
 return {food:Object.hasOwn(amounts,name)?amounts[name]:4,verb:'Ate',container:null,sound:'eat',effect:Object.hasOwn(meals,name)?meals[name]:null};
}
// Share the exact existing restoration values across normal, crop-food and
// drink paths. Never consume food when the visible meter already says 20/20.
export function useRation(item,vitals,consume,collect,startMeal){
 const info=rationProfile(item);
 if(!info)return {status:'not-ration'};
 if(vitals.dead||!Number.isFinite(vitals.hunger))return {status:'unavailable'};
 if(Math.ceil(vitals.hunger)>=20)return {status:'full'};
 const before=vitals.hunger;
 if(!consume())return {status:'unavailable'};
 vitals.eat(info.food);
 if(info.container)collect(info.container);
 const effect=info.effect&&startMeal(item.name)?info.effect:null;
 return {status:'used',restored:vitals.hunger-before,info,effect};
}
