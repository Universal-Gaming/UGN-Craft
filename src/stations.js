import {cacheLoot} from './cache-loot.js';
import {chestLogistics} from './chest-logistics.js';
import {openChest} from './chest-view.js';
import {openWorkshop} from './workbench-view.js';
import {furnaceView} from './hearth-view.js';

export function stations(seed,inv,keys,profile,preset,{validFurnace,validChest,validWorkshop,notice}){
 const furnace=furnaceView({keys,inv,valid:validFurnace,notice});
 let storage;try{storage=localStorage}catch{}
 const model=chestLogistics({storage,stock:inv.stock,stockKey:inv.stockKey,chestKey:profile.key('ugncraft-chests'),valid:validChest,
  lootFor:(pos,looted)=>cacheLoot(seed,pos,preset,looted)});
 return {
  open(type,pos){
   if(type==='Crafting Table')return openWorkshop({keys,inv,pos,valid:validWorkshop,notice});
   if(type==='Furnace')return furnace.open(pos);
   if(type==='Chest')openChest({keys,inv,model,pos,online:profile.online,openShared:profile.roomLockerAvailable?.()?profile.openRoomLocker:null,openRoomChest:profile.sharedChestAvailable?.()?profile.openSharedChest:null});
  },
  spill(pos){
   const result=model.spill(pos);
   if(!result.ok){notice(result.error+' · chest not mined');return false}
   if(result.moved){inv.refresh();notice('Recovered '+result.moved+' stored items')}
   return true;
  }
 };
}
