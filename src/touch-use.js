import {ration} from './rations.js';
import {crops} from './farming.js';
import {rangedDelay} from './ranged.js';
import {husbandryIntent} from './husbandry.js';
import {sprouts} from './orchard.js';

const drink=name=>Boolean(ration(name)?.drink);

// Match the existing interaction priorities; context is descriptive, never a
// different command. A target is supplied only after the real scene raycast.
export function primaryLabel(target){return target?.creature?'Strike':'Mine'}
export function useLabel(item,survival,reeling=false,target=null){
 const name=item?.name,block=target?.block;
 if(name==='Reed Skiff'&&survival)return target?.skiff?'Pack':'Launch';
 if(name==='Fishing Rod')return reeling?'Reel':'Cast';
 if(survival&&name==='Shield')return 'Block';
 if(survival&&item?.category==='Armor')return 'Equip';
 if(['Map','Compass','Clock'].includes(name))return 'Read';
 if(survival&&target?.creature){
  const intent=husbandryIntent(target.creature,name??target.heldName??null);
  if(intent)return intent.label;
 }
 if(survival&&drink(name))return 'Drink';
 if(survival&&ration(name))return Object.hasOwn(crops,name)&&block==='Farmland'?'Plant':'Eat';
 if(rangedDelay(name))return 'Shoot';
 if(!target||!block)return 'Place';
 if(survival&&target.crop&&target.solo&&item?.kind==='Hoe')return 'Harvest';
 if(survival&&target.crop&&target.solo&&name==='Water Bucket')return 'Water';
 if(name==='Water Bucket'&&sprouts.has(block))return 'Water';
 if(item?.kind==='Axe'&&/ Log$/.test(block)&&!block.includes('Stripped'))return 'Strip';
 if(target.building)return 'Place';
 if(/^Switch( On)?$| Button$/.test(block))return 'Toggle';
 if(name==='Bucket'&&['Water','Lava'].includes(block)||name==='Glass Bottle'&&block==='Water')return 'Fill';
 if(['Water Bucket','Lava Bucket'].includes(name))return 'Pour';
 if(!item&&/Door|Trapdoor|Fence Gate/.test(block))return block.endsWith(' (Open)')?'Close':'Open';
 if(survival&&(!item||name==='Flint and Steel'&&block==='Furnace')&&['Chest','Furnace','Crafting Table'].includes(block))return 'Open';
 if(survival&&!item&&block==='Red Bed')return 'Rest';
 if(survival&&item?.kind==='Hoe'&&target.canTill)return 'Till';
 if(survival&&Object.hasOwn(crops,name)&&block==='Farmland'&&target.canPlant)return 'Plant';
 return 'Place';
}

// Capture before the first edit, which may consume the last item or
// change the selection. Never transfer a held action to another item.
export function repeatGuard(inv,secondary,label){
 const item=inv.selectedItem,block=inv.selected;
 if(secondary&&label&&!['Place','Block','Shoot'].includes(label))return null;
 if(secondary&&item&&(item.category==='Armor'||item.category==='Food'||(item.name==='Fishing Rod'||item.name==='Reed Skiff')||ration(item.name)))return null;
 return ()=>inv.selectedItem===item&&inv.selected===block;
}

// Repeated placement is intentionally narrower than a normal use command.
// A hold that started by placing a block must never open storage, use a
// switch, feed an animal, or activate another action when aim changes.
export function placementRepeatAllowed(inv,survival,target){
 return inv.selected!==null&&inv.selected!==undefined&&!inv.selectedItem&&
 Boolean(target?.block)&&!target.creature&&
 (target.building||target.block!=='Water')&&useLabel(null,survival,false,target)==='Place';
}
