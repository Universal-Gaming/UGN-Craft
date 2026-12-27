import {crops} from './farming.js';
import {rangedDelay} from './ranged.js';

const drink=name=>name==='Water Bottle'||name==='Milk Bucket';

export function useLabel(item,survival,reeling=false){
 if(item?.name==='Fishing Rod')return reeling?'Reel':'Cast';
 if(rangedDelay(item?.name))return 'Shoot';
 if(!survival||!item)return 'Place';
 if(item.name==='Shield')return 'Block';
 if(item.category==='Armor')return 'Equip';
 if(drink(item.name))return 'Drink';
 if(item.category==='Food'&&!Object.hasOwn(crops,item.name))return 'Eat';
 return 'Place';
}

// Capture before the first edit, which may consume the last item or
// change the selection. Never transfer a held action to another item.
export function repeatGuard(inv,secondary){
 const item=inv.selectedItem,block=inv.selected;
 if(secondary&&item&&(item.category==='Armor'||item.category==='Food'||item.name==='Fishing Rod'||drink(item.name)))return null;
 return ()=>inv.selectedItem===item&&inv.selected===block;
}
