import {armorCare,armorCondition,effectiveProtection} from './armor-integrity.js';
import {commitRecipeBatch} from './recipe-transaction.js';
import {canonicalHearthRecipe} from './hearth-fuels.js';
import {commitGardenAction} from './garden-care.js';
import {recallBlock,recallSlot} from './material-recall.js';
import {isLocalBuildState} from './slab-state.js';
import {rationDetails,stageRation,ration} from './rations.js';
import {furnitureIcon} from './furniture-art.js';
import {condition,readWear,wearOnce,repairPlan,toolServiceQuote,strictWear} from './toolcare.js';
import {commitEquipmentService} from './equipment-service.js';
import {gearView} from './gear-view.js';
import {sources} from './recipe-links.js';
import {hotbarLayouts} from './hotbar-layouts.js';
import {installToolbelt,selectedToolbelt} from './toolbelt.js';
import {availableBatches,craftBatch,batchQuote} from './batches.js';
import {installPlan} from './blueprint.js';
import {wildBlocks,wildItems} from './wilds.js';
import {displayName,nameMatches} from './content-names.js';
import {frontierBlocks,frontierItems} from './frontier.js';
import {armorSlot,ownedArmor,changeArmor} from './armor.js';
import {recipes,smelting} from './recipes.js';
import {items,itemIcon} from './items.js';
import {recipeGoal} from './expedition.js';
export function inventory(blocks,materials,keys,profile,onProgress=()=>{}){
const params=new URLSearchParams(location.search),survival=params.get('mode')==='survival';let active=0,slots=[0,1,2,3,4,6,7,8,null],opened=false,category='All';
const bar=document.querySelector('#hotbar');const css=document.createElement('style');css.textContent='#hotbar{pointer-events:auto!important;display:flex;gap:2px;padding:4px!important;max-width:98vw;box-sizing:border-box} .ugn-slot{width:clamp(25px,8vw,48px);height:clamp(32px,8vw,48px);background:#303348;border:2px solid #777b91;color:white;padding:3px;position:relative;box-sizing:border-box;touch-action:manipulation} .ugn-slot.active{border:3px solid #d9d3ff;background:#6553bc} .ugn-slot img{width:100%;height:100%;object-fit:contain;image-rendering:pixelated} .ugn-slot small{position:absolute;bottom:0;right:2px;font-size:9px}';document.head.append(css);
const icons=[];function blockIcon(id){const prop=furnitureIcon(blocks[id].name);if(prop)return prop;const m=materials[id];const top=(Array.isArray(m)?m[2]:m).map.image;const side=(Array.isArray(m)?m[0]:m).map.image;const front=(Array.isArray(m)?m[4]:m).map.image;const c=document.createElement('canvas');c.width=c.height=48;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;const shape=blocks[id].shape;if(shape==='plant'){ctx.drawImage(top,4,4,40,40);return c.toDataURL();}if(shape==='torch'||shape==='lantern'||shape==='thin'||shape==='pot'){const color='#'+blocks[id].color.toString(16).padStart(6,'0');ctx.fillStyle=color;if(shape==='torch'){ctx.fillStyle='#805735';ctx.fillRect(21,16,6,28);ctx.fillStyle=color;ctx.fillRect(18,5,12,14);ctx.fillStyle='#fff1ad';ctx.fillRect(21,8,6,7);}else if(shape==='lantern'){ctx.strokeStyle='#41434c';ctx.lineWidth=3;ctx.strokeRect(20,3,8,9);ctx.fillStyle='#41434c';ctx.fillRect(12,12,24,29);ctx.fillStyle=color;ctx.fillRect(16,17,16,19);ctx.fillStyle='#41434c';ctx.fillRect(22,15,3,23);}else if(shape==='pot'){ctx.fillRect(13,17,22,23);ctx.fillStyle='#78432f';ctx.fillRect(10,13,28,7);}else{ctx.fillRect(12,5,5,38);ctx.fillRect(31,5,5,38);for(let y=9;y<43;y+=10)ctx.fillRect(17,y,14,4);}return c.toDataURL();}if(['slab','carpet','plate','trapdoor'].includes(shape)){const h=shape==='slab'?10:3;face(side,1.25,.625,0,h/16,4,33-h,.15);face(front,1.25,-.625,0,h/16,24,43-h,.32);face(top,1.25,.625,-1.25,.625,24,23-h,0);return c.toDataURL();}function face(img,a,b,d,e,x,y,shade){ctx.save();ctx.setTransform(a,b,d,e,x,y);ctx.drawImage(img,0,0,16,16);if(shade){ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(0,0,0,'+shade+')';ctx.fillRect(0,0,16,16);}ctx.restore();}face(side,1.25,.625,0,1.25,4,13,.15);face(front,1.25,-.625,0,1.25,24,23,.32);face(top,1.25,.625,-1.25,.625,24,3,0);return c.toDataURL();}
const entries=[...blocks,...items];const frontierNames=new Set([...frontierBlocks,...frontierItems].map(e=>e.name));const wildNames=new Set([...wildBlocks,...wildItems].map(e=>e.name));
const stateNames=new Set(blocks.filter(b=>isLocalBuildState(b)).map(b=>b.name));const allowed=name=>!stateNames.has(name)&&(name!=='Reed Skiff'||survival&&!profile.online)&&(!profile.online||profile.wild||(!wildNames.has(name)&&!frontierNames.has(name)));if(survival)slots=Array(9).fill(null);const storageKey=survival?profile.key('ugncraft-survival-bar',params.get('seed')||'42'):profile.worldId?profile.key('ugncraft-creative-bar'):'ugncraft-hotbar-v1';
let savedBar;
try{savedBar=JSON.parse(localStorage.getItem(storageKey)||'null')}catch{}
const layouts=hotbarLayouts(savedBar,entries,allowed);
if(layouts.initial)({slots,active}=layouts.initial);
function saveBar(){
 try{localStorage.setItem(storageKey,JSON.stringify(layouts.snapshot({slots,active})))}catch{}
}
function swapLayout(){
 ({slots,active}=layouts.swap({slots,active}));
 render();
}
const icon=id=>{const img=document.createElement('img');img.src=icons[id]??(icons[id]=id<blocks.length?blockIcon(id):itemIcon(items[id-blocks.length]));img.alt=displayName(entries[id].name);return img;};
const overlay=document.createElement('div');overlay.id='ugn-inventory';overlay.hidden=true;overlay.dataset.mode=survival?'survival':'creative';
overlay.innerHTML='<section class="ugn-panel" role="dialog" aria-modal="true" aria-labelledby="ugn-pack-title"><header class="ugn-pack-header"><div><span class="ugn-pack-brand">UGN CRAFT</span><h2 id="ugn-pack-title"></h2></div><button id="ugn-close" type="button">Close ✕</button></header><nav id="ugn-tabs" aria-label="Inventory sections"></nav><div class="ugn-pack-toolbar"><label class="ugn-pack-search">Search<input id="ugn-search" placeholder="Find an item or ingredient" autocomplete="off"></label><label class="ugn-pack-filter">Category<select id="ugn-filter" aria-label="Item category"></select></label></div><div id="ugn-recipe-controls" hidden><div class="ugn-recipe-filters" role="group" aria-label="Recipe availability"><button type="button" data-recipes-all aria-pressed="true">All recipes</button><button type="button" data-recipes-ready aria-pressed="false">Ready now</button></div><div id="ugn-recipe-goal" hidden><span></span><button type="button">Clear objective</button></div><p id="ugn-recipe-notice" role="status" hidden></p></div><div class="ugn-pack-caption"><span id="ugn-catalog-heading"></span><small id="ugn-catalog-count" aria-live="polite"></small></div><div class="ugn-grid" id="ugn-grid"></div><footer class="ugn-pack-footer"><div class="ugn-pack-selection"><div id="ugn-selected-icon" aria-hidden="true"></div><div class="ugn-pack-selection-text"><strong id="ugn-selected-name">Empty slot</strong><p id="ugn-selected" role="status"></p></div><button id="ugn-clear" type="button">Clear</button></div><div class="ugn-pack-bar-label"><span>Quick bar</span><button id="ugn-swap-bar" type="button"></button></div><div id="ugn-slots" aria-label="Quick bar slots"></div></footer></section>';
document.body.append(overlay);
overlay.querySelector('#ugn-pack-title').textContent=survival?'Field inventory':'Creative catalog';
const filter=overlay.querySelector('#ugn-filter');
const primary=['All','Crafting','Smelting',...(survival?['Gear']:[])],groups=['All',...(!survival?['Collected']:[]),'Building','Nature','Terrain','Colors','Resources','Utility','UGN','Tools','Combat','Armor','Food'];
for(const name of groups){const option=document.createElement('option');option.value=name;option.textContent=name==='All'?'All items':name;filter.append(option)}
const stock=new Map();const craftKey=survival?profile.key('ugncraft-survival-stock',params.get('seed')||'42'):profile.key('ugncraft-crafting-stock',params.get('seed'));try{for(const [name,n] of JSON.parse(localStorage.getItem(craftKey)||'[]'))if(Number.isSafeInteger(n)&&n>0)stock.set(name,n);}catch{}const planner=survival?installPlan(craftKey+':plan',stock,catalog):null;function saveStock(){planner?.update();try{localStorage.setItem(craftKey,JSON.stringify([...stock]));}catch{}}function collect(id,n=1){if(profile.inventoryLocked?.())return false;const name=typeof id==='string'?id:entries[id]?.name;if(!name||!Number.isSafeInteger(n)||n<=0)return false;const idFound=entries.findIndex(e=>e.name===name);if(idFound<0||!allowed(name))return false;stock.set(name,(stock.get(name)||0)+n);if(survival&&!slots.includes(idFound)){const free=slots.indexOf(null);if(free>=0)slots[free]=idFound;}saveStock();render();onProgress('collect',name,n);return true;}
function consume(id){if(profile.inventoryLocked?.())return false;const name=entries[id]?.name,n=stock.get(name)||0;if(n<1)return false;if(n===1){stock.delete(name);if(survival)slots=slots.map(slot=>slot===id?null:slot);}else stock.set(name,n-1);saveStock();render();return true;}
function consumeRation(expected){
 if(!survival||profile.inventoryLocked?.())return false;
 const id=slots[active],name=entries[id]?.name;if(name!==expected)return false;
 const next=stageRation(stock,name,allowed);if(!next)return false;
 stock.clear();for(const [key,value] of next)stock.set(key,value);
 if(!stock.has(name))slots=slots.map(slot=>slot===id?null:slot);
 const returned=ration(name).container;
 if(returned){const idFound=entries.findIndex(e=>e.name===returned);if(idFound>=0&&!slots.includes(idFound)){const free=slots.indexOf(null);if(free>=0)slots[free]=idFound;}}
 saveStock();render();return true;
}

let gardenBlocked='';
function tendGarden(farm,farmKey,action,pos,block,now){
 if(!survival||profile.online||profile.inventoryLocked?.())return {ok:false,error:'Garden care unavailable · finish the room transfer'};
 if(gardenBlocked)return {ok:false,error:gardenBlocked};
 const held=entries[slots[active]];
 if(!held||!(stock.get(held.name)>0)||!allowed(held.name)||!(action==='water'?held.name==='Water Bucket':action==='reap'&&held.kind==='Hoe'))return {ok:false,error:'Select the correct garden tool'};
 let storage;try{storage=localStorage}catch{return {ok:false,error:'Garden save could not be read'}}
 const result=commitGardenAction({storage,stock,farm,stockKey:craftKey,farmKey,action,pos,block,now,allowed:n=>allowed(n)&&entries.some(e=>e.name===n)});
 if(!result.ok){if(result.rollbackFailed)gardenBlocked=result.error;return result}
 if(!stock.get(held.name))slots=slots.map(id=>entries[id]?.name===held.name?null:id);
 const received=entries.findIndex(e=>e.name===result.item);
 if(received>=0&&!slots.includes(received)){const free=slots.indexOf(null);if(free>=0)slots[free]=received}
 planner?.update();render();if(opened)catalog();
 if(action==='reap')onProgress('collect',result.food,result.count);
 return result;
}

const armorKey=craftKey+':armor';let equipped={};
try{equipped=JSON.parse(localStorage.getItem(armorKey)||'{}')||{}}catch{}
function saveArmor(){try{localStorage.setItem(armorKey,JSON.stringify(equipped))}catch{}}
function equip(slot,name){
 if(!survival||profile.inventoryLocked?.())return false;
 const next=changeArmor(equipped,stock,slot,name,allowed);
 if(!next)return false;
 equipped=next;gearNotice=name?displayName(name)+' equipped':slot+' unequipped';saveArmor();render();if(opened&&category==='Gear')catalog();return true;
}
function equipArmor(){
 const name=entries[slots[active]]?.name,slot=armorSlot(name);
 if(!slot||!(stock.get(name)>0))return false;
 return equip(slot,equipped[slot]===name?null:name);
}
let armorStorage;try{armorStorage=localStorage}catch{}
const suit=armorCare({storage:armorStorage,key:craftKey+':integrity',stock,stockKey:craftKey,allowed});
function protection(){return effectiveProtection(ownedArmor(equipped,stock,allowed),suit.wear)}
function damageArmor(amount){
 if(!survival||profile.inventoryLocked?.())return null;
 const result=suit.impact(equipped,amount);
 if(result.changed){render();if(opened&&category==='Gear')catalog()}
 return result;
}
function repairArmor(name,material){
 const result=serviceEquipment(name,material,1);
 gearNotice=result.ok?displayName(name)+' serviced · restored '+result.restored+' integrity':result.error;
 catalog();
}
const wearKey=craftKey+':wear';let wear=readWear([]);
try{wear=readWear(JSON.parse(localStorage.getItem(wearKey)||'[]'))}catch{}
function saveWear(){try{localStorage.setItem(wearKey,JSON.stringify([...wear]))}catch{}}
function damageTool(expected=null){
 if(!survival||profile.inventoryLocked?.())return null;
 const id=expected?entries.findIndex(e=>e.name===expected):slots[active],item=entries[id];
 if(!item||!(stock.get(item.name)>0))return null;
 const result=wearOnce(wear,item.name);
 if(!result)return null;
 if(result.broken)consume(id);
 saveWear();render();
 return {...result,name:displayName(item.name)};
}
let gearNotice='',toolServiceBlocked='';
function serviceItems(){
 if(!survival)return [];
 return [...stock].flatMap(([name,n])=>{
  if(!Number.isSafeInteger(n)||n<1||!allowed(name)||!entries.some(e=>e.name===name))return [];
  const tool=condition(wear,name),c=tool??armorCondition(suit.wear,name);
  return c?[{name,kind:tool?'tool':'armor',...c}]:[];
 }).sort((a,b)=>a.percent-b.percent||a.name.localeCompare(b.name));
}
function serviceQuoteFor(name,material,mode=1){
 if(!survival||!entries.some(e=>e.name===name))return null;
 return armorCondition(suit.wear,name)?suit.quote(name,material,mode):toolServiceQuote(stock,wear,name,material,mode,allowed);
}
function serviceEquipment(name,material,mode=1,expected){
 if(!survival||profile.inventoryLocked?.())return {ok:false,error:'Inventory is locked · finish the room transfer'};
 const quote=serviceQuoteFor(name,material,mode);
 if(!quote?.ready)return {ok:false,error:'Repair unavailable · check materials'};
 const armor=!!armorCondition(suit.wear,name);
 let result;
 if(armor)result=suit.repair(name,material,mode,expected);
 else{
  if(toolServiceBlocked)return {ok:false,error:toolServiceBlocked};
  let storage;try{storage=localStorage}catch{return {ok:false,error:'Equipment save could not be read'}}
  result=commitEquipmentService({storage,stock,wear,stockKey:craftKey,wearKey,readWear:strictWear,quote,expected});
  if(result.rollbackFailed)toolServiceBlocked=result.error;
 }
 if(result.ok){
  planner?.update();render();if(opened)catalog();
  if(!armor)for(let i=0;i<result.count;i++)onProgress('repair',name,1);
 }
 return result;
}
function repairGear(name,material){
 const plan=repairPlan(stock,wear,name,allowed);
 const result=plan?.material===material?serviceEquipment(name,material,1):{ok:false,error:'Repair unavailable · check materials'};
 gearNotice=result.ok?displayName(name)+' repaired · restored '+result.restored+' uses':result.error;
 catalog();
}
const group=id=>{if(id>=blocks.length)return entries[id].category;const n=entries[id].name;if(blocks[id].shape==='plant')return 'Nature';if(/^UGN/.test(n))return 'UGN';if(/Ore$|^(Coal|Iron|Gold|Diamond|Emerald) Block$/.test(n))return 'Resources';if(/Concrete|Wool|Terracotta|Stained Glass/.test(n))return 'Colors';if(/Bookshelf|Crafting Table|Furnace|Chest/.test(n))return 'Utility';if([4,5].includes(id)||/Log|Leaves/.test(n))return 'Nature';if([0,1,3,8].includes(id)||/Sand$|Gravel|Clay|Snow|Ice/.test(n))return 'Terrain';return 'Building';};
function slotButton(id,i){const b=document.createElement('button');b.className='ugn-slot'+(i===active?' active':'');b.title=id===null?'Empty':displayName(entries[id].name);b.setAttribute('aria-label','Slot '+(i+1)+': '+b.title);if(id!==null){b.append(icon(id));if(survival){const count=document.createElement('span');count.textContent=stock.get(entries[id].name)||0;count.className='ugn-quantity';if(count.textContent==='1')count.dataset.single='';count.style.cssText='position:absolute;left:2px;bottom:0;font-size:10px';b.append(count);const c=condition(wear,entries[id].name)??armorCondition(suit.wear,entries[id].name);if(c){const meter=document.createElement('span');meter.className='ugn-wear';meter.dataset.condition=c.percent<=10?'critical':c.percent<=25?'low':'good';meter.style.width=Math.max(0,80*c.left/c.max)+'%';b.title+=' · '+c.percent+'% condition';b.append(meter);}}}const n=document.createElement('small');n.textContent=i+1;b.append(n);b.onclick=()=>{active=i;render()};return b;}
const paintToolbelt=installToolbelt(document.querySelector('#hud'),swapLayout,()=>opened||profile.inventoryLocked?.()||!!document.querySelector('dialog[open],#ugn-death'));
const switcher=overlay.querySelector('#ugn-swap-bar');
switcher.onclick=swapLayout;
switcher.title='Switch hotbar layouts (G). Both use your inventory.';
function render(){
 switcher.textContent='Switch to bar '+(layouts.current==='A'?'B':'A');
 if(survival){slots=slots.map(id=>id!==null&&(stock.get(entries[id]?.name)||0)<=0?null:id);const valid=ownedArmor(equipped,stock,allowed);if(JSON.stringify(valid)!==JSON.stringify(equipped)){equipped=valid;saveArmor()}}saveBar();bar.replaceChildren(...slots.map(slotButton));const more=document.createElement('button');more.className='ugn-slot';more.textContent='…';more.title='Inventory · Bar '+layouts.current;more.setAttribute('aria-label','Open inventory');more.onclick=()=>toggle();bar.append(more);overlay.querySelector('#ugn-slots').replaceChildren(...slots.map(slotButton));const id=slots[active],selected=id===null?null:entries[id];overlay.querySelector('#ugn-selected-name').textContent=selected?displayName(selected.name):'Empty slot';overlay.querySelector('#ugn-selected-icon').replaceChildren(...(selected?[icon(id)]:[]));const count=selected&&survival?stock.get(selected.name)||0:null;paintToolbelt(selectedToolbelt(selected?.name,stock,wear,survival,suit.wear),layouts.current);overlay.querySelector('#ugn-selected').textContent='Slot '+(active+1)+' · '+(selected?(survival?count+' carried':group(id)):'Choose an item or another slot')+(survival?' · Armor '+Math.round(protection()*100)+'%':'');overlay.querySelector('#ugn-clear').disabled=!selected;for(const el of overlay.querySelectorAll('[data-item-id]'))el.setAttribute('aria-pressed',String(Number(el.dataset.itemId)===id));}
let part=null,readyOnly=false,recipeNotice='',goalFilter=null;
const recipeControls=overlay.querySelector('#ugn-recipe-controls'),goalControl=recipeControls.querySelector('#ugn-recipe-goal');
goalControl.querySelector('button').onclick=()=>{goalFilter=null;recipeNotice='';catalog();overlay.querySelector('#ugn-grid').scrollTop=0};
for(const [selector,ready] of [['[data-recipes-all]',false],['[data-recipes-ready]',true]])recipeControls.querySelector(selector).onclick=()=>{readyOnly=ready;part=null;catalog();overlay.querySelector('#ugn-grid').scrollTop=0};
function showParts(next){
 const plan=planner?.pinned;
 if(!plan)return;
 part=next;
 category=next?.category??(smelting.includes(plan)?'Smelting':'Crafting');
 overlay.querySelector('input').value='';
 catalog();overlay.querySelector('#ugn-grid').scrollTop=0;
}
function syncCategory(){
 const specialist=['Crafting','Smelting','Gear'].includes(category);
 for(const tab of overlay.querySelector('#ugn-tabs').children)tab.setAttribute('aria-pressed',String(tab.dataset.section===(specialist?category:'All')));
 filter.disabled=specialist;filter.value=specialist?'All':category;overlay.dataset.specialist=specialist?'1':'0';
 overlay.querySelector('#ugn-catalog-heading').textContent=category==='All'?(survival?'Backpack':'All blocks & items'):category;
 overlay.querySelector('#ugn-catalog-count').textContent='';
 const recipeTab=category==='Crafting'||category==='Smelting';recipeControls.hidden=!recipeTab;
 recipeControls.querySelector('[data-recipes-all]').setAttribute('aria-pressed',String(!readyOnly));recipeControls.querySelector('[data-recipes-ready]').setAttribute('aria-pressed',String(readyOnly));
 goalControl.hidden=!goalFilter||!!part;goalControl.querySelector('span').textContent=goalFilter?.title??'';
 const status=recipeControls.querySelector('#ugn-recipe-notice');status.textContent=recipeNotice;status.hidden=!recipeNotice;
}
function catalog(){
 syncCategory();
 if(!planner?.pinned)part=null;
 const gearGrid=overlay.querySelector('#ugn-grid');
 if(category==='Gear'&&survival){
  gearView(gearGrid,{entries,stock,wear,integrity:suit.wear,integrityError:suit.blocked,equipment:ownedArmor(equipped,stock,allowed),allowed,icon,query:overlay.querySelector('input').value,select:id=>{slots[active]=id;gearNotice=displayName(entries[id].name)+' selected in slot '+(active+1);render();catalog()},equip,repair:repairGear,repairArmor,notice:gearNotice});
  return;
 }
 delete gearGrid.dataset.gear;
 if(category==='Crafting'||category==='Smelting'){const grid=overlay.querySelector('#ugn-grid');grid.dataset.recipes='1';grid.replaceChildren();let readyCount=0,matchCount=0;
 if(part){
  const back=document.createElement('button');
  back.className='ugn-back-plan';
  back.textContent='← Back to '+displayName(planner.pinned.output);
  back.onclick=()=>showParts(null);
  grid.append(back);
 }
 for(const recipe of category==='Smelting'?smelting:recipes){if(part&&recipe.output!==part.name)continue;if(goalFilter&&!part&&!goalFilter.matches(recipe.output))continue;const query=overlay.querySelector('input').value;if(!nameMatches(recipe.output,query)&&!Object.keys(recipe.ingredients).some(n=>nameMatches(n,query)))continue;const id=entries.findIndex(e=>e.name===recipe.output);if(id<0||!allowed(recipe.output))continue;const amount=availableBatches(recipe,stock,category==='Smelting');matchCount++;if(amount>0)readyCount++;
 if(readyOnly&&!part&&amount===0&&planner?.pinned!==recipe)continue;
 const b=document.createElement('button');b.className='ugn-item';const title=document.createElement('strong'),cost=document.createElement('span');title.textContent=displayName(recipe.output)+' ×'+recipe.count;cost.textContent=Object.entries(recipe.ingredients).map(([name,n])=>displayName(name)+' '+(stock.get(name)||0)+'/'+n).join(' · ');b.append(icon(id),title,cost);
 if(category==='Smelting'&&!(stock.get('Furnace')>0)){const missing=document.createElement('small');missing.textContent='Carry a furnace to smelt here';b.append(missing)}
 b.disabled=amount<1;const make=count=>{
 if(profile.inventoryLocked?.()){recipeNotice='Finish the room locker transfer before crafting.';catalog();return}
 if(count>availableBatches(recipe,stock,category==='Smelting')||!craftBatch(recipe,stock,count)){recipeNotice='Supplies changed · choose an available quantity.';catalog();return}
 planner?.crafted(recipe);saveStock();slots[active]=id;recipeNotice=(category==='Smelting'?'Smelted ':'Made ')+recipe.count*count+' × '+displayName(recipe.output);render();catalog();onProgress('craft',recipe.output,recipe.count*count);
 };b.onclick=()=>make(1);b.style.order=b.disabled?'1':'0';const tile=planner?.tile(recipe,b)??b;
if(planner?.pinned===recipe&&b.disabled){
 for(const source of sources(recipe,stock,allowed)){
  const link=document.createElement('button');
  link.className='ugn-part';
  link.textContent=(source.category==='Smelting'?'Smelt ':'Make ')+displayName(source.name)+' ×'+source.missing;
  link.onclick=()=>showParts(source);
  tile.append(link);
 }
}
if(planner&&amount>1){
 const form=document.createElement('div'),label=document.createElement('label'),slider=document.createElement('input'),quote=document.createElement('small'),bulk=document.createElement('button');
 form.className='ugn-batch';label.textContent='Batches ';slider.type='range';slider.min='1';slider.max=String(amount);slider.step='1';slider.value=String(amount);slider.setAttribute('aria-label','Batch count for '+displayName(recipe.output));
 const number=document.createElement('strong');label.append(number,slider);
 bulk.className='ugn-bulk';bulk.type='button';
 function sync(){const count=slider.valueAsNumber,detail=batchQuote(recipe,count);if(!detail)return;number.textContent=count+' / '+amount;quote.textContent=detail.ingredients.map(([n,v])=>displayName(n)+' ×'+v).join(' + ');bulk.textContent=(category==='Smelting'?'Smelt ':'Make ')+detail.quantity;bulk.title=quote.textContent;bulk.setAttribute('aria-label',bulk.textContent+' '+displayName(recipe.output)+' using '+quote.textContent);}
 slider.oninput=sync;bulk.onclick=()=>make(slider.valueAsNumber);sync();form.append(label,quote,bulk);tile.append(form);
}
grid.append(tile);}
 const total=grid.querySelectorAll('.ugn-item').length;overlay.querySelector('#ugn-catalog-count').textContent=readyCount+' ready / '+matchCount+' recipes';
 if(!total){const empty=document.createElement('p');empty.className='ugn-pack-empty';empty.textContent=readyOnly&&!part?'No ready recipes match. Open All recipes to see missing ingredients.':'No matching recipes.';grid.append(empty)}return;}const q=overlay.querySelector('input').value.toLowerCase();const grid=overlay.querySelector('#ugn-grid');delete grid.dataset.recipes;grid.replaceChildren();entries.forEach((b,id)=>{if(b.temporary||b.internal||!allowed(b.name))return;if((survival||category==='Collected')&&!(stock.get(b.name)>0))return;if((category!=='All'&&category!=='Collected'&&group(id)!==category)||!nameMatches(b.name,q))return;const el=document.createElement('button');el.type='button';el.className='ugn-item ugn-pack-tile';el.dataset.itemId=id;
 const qty=stock.get(b.name)||0,name=displayName(b.name),img=icon(id);img.alt='';img.setAttribute('aria-hidden','true');
 const label=document.createElement('span');label.className='ugn-pack-item-name';label.textContent=name;
 el.append(img,label);const nutrition=survival?rationDetails(b.name):'';if(nutrition){const n=document.createElement('small');n.className='ugn-ration-info';n.textContent=nutrition;el.append(n)}if(survival||qty){const count=document.createElement('span');count.className='ugn-pack-count';count.textContent=String(qty);el.append(count)}
 el.setAttribute('aria-label',name+(survival||qty?' ×'+qty:'')+(nutrition?' · '+nutrition:'')+' · Assign to selected quick bar slot');el.title=name+(nutrition?' · '+nutrition:'');el.setAttribute('aria-pressed',String(slots[active]===id));
 el.onclick=()=>{slots[active]=id;render()};grid.append(el);});
 const total=grid.childElementCount;overlay.querySelector('#ugn-catalog-count').textContent=total+' '+(total===1?'type':'types');
 if(!total){const empty=document.createElement('p');empty.className='ugn-pack-empty';empty.textContent=q?'No matching items.':survival?'Nothing here yet. Gather supplies or open Crafting.':'No items in this category.';grid.append(empty)}
}
function chooseCategory(next){part=null;goalFilter=null;category=next;gearNotice='';recipeNotice='';catalog();overlay.querySelector('#ugn-grid').scrollTop=0}
for(const name of primary){const b=document.createElement('button');b.type='button';b.dataset.section=name;b.textContent=name==='All'?'All':name;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',String(name==='All'));b.onclick=()=>chooseCategory(name);overlay.querySelector('#ugn-tabs').append(b)}
filter.onchange=()=>chooseCategory(filter.value);
function toggle(){if(!opened&&profile.inventoryLocked?.())return;opened=!opened;overlay.hidden=!opened;keys.clear();if(opened){document.exitPointerLock?.();catalog();render();overlay.querySelector('#ugn-close').focus({preventScroll:true});}else{recipeNotice='';goalFilter=null;if(overlay.contains(document.activeElement))document.activeElement.blur();}}
overlay.querySelector('#ugn-clear').onclick=()=>{slots[active]=null;render()};overlay.querySelector('#ugn-close').onclick=toggle;overlay.querySelector('input').oninput=()=>{part=null;recipeNotice='';catalog()};overlay.addEventListener('click',e=>{if(e.target===overlay)toggle()});addEventListener('keydown',e=>{if(document.querySelector('#ugn-atlas[open],#world-menu,#ugn-station[open],#ugn-room-locker[open],#ugn-chat[open],#ugn-death, #ugn-pause[open],#ugn-home[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&e.code!=='Escape')return;if(e.code==='KeyG'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();swapLayout();return;}
if((e.code==='KeyE'&&!e.repeat)||(e.code==='Escape'&&opened)){e.preventDefault();toggle();}else if(/^Digit[1-9]$/.test(e.code)){active=Number(e.code.slice(-1))-1;render();}});
function canCraftStation(recipe){return !!canonicalHearthRecipe(recipe)&&allowed(recipe.output)&&entries.some(e=>e.name===recipe.output)&&Object.keys(recipe.ingredients).every(n=>allowed(n)&&entries.some(e=>e.name===n))}
function canCraftWorkshop(recipe){return survival&&recipes.includes(recipe)&&allowed(recipe.output)&&entries.some(e=>e.name===recipe.output)&&Object.keys(recipe.ingredients).every(n=>allowed(n)&&entries.some(e=>e.name===n))}
function commitPlacedRecipe(recipe,count,accept,tracked=recipe){
 if(profile.inventoryLocked?.())return {ok:false,reason:'blocked'};
 if(!accept(recipe))return {ok:false,reason:'shortage'};
 let storage;try{storage=localStorage}catch{return {ok:false,reason:'save'}}
 const result=commitRecipeBatch(storage,craftKey,stock,recipe,count);if(!result.ok)return result;
 planner?.crafted(tracked);planner?.update();render();if(opened)catalog();onProgress('craft',recipe.output,recipe.count*count);return result;
}
function craftStation(recipe,count){return commitPlacedRecipe(recipe,count,canCraftStation,canonicalHearthRecipe(recipe))}
function craftWorkshop(recipe,count){return commitPlacedRecipe(recipe,count,canCraftWorkshop)}
function workshopCategory(name){const id=entries.findIndex(e=>e.name===name);return id>=0?group(id):'Other'}
function trackWorkshop(recipe){
 if(!planner||profile.inventoryLocked?.()||!canCraftWorkshop(recipe))return false;
 planner.toggle(recipe);return true;
}
function recall(id){
 if(opened||profile.inventoryLocked?.())return {ok:false,reason:'busy'};
 const match=recallBlock(blocks,id,allowed);if(!match)return {ok:false,reason:'unavailable'};
 if(survival&&!(stock.get(match.name)>0))return {ok:false,reason:'unowned',name:match.name};
 const next=recallSlot(slots,active,match.id);if(!next)return {ok:false,reason:'unavailable'};
 ({slots,active}=next);render();return {ok:true,name:match.name,slot:active+1,replaced:next.replaced};
}
render();return {collect,consume,tendGarden,stock,recall,stockKey:craftKey,iconForName(name){const id=entries.findIndex(entry=>entry.name===name);return id>=0?icon(id):null},canCraftStation,craftStation,canCraftWorkshop,craftWorkshop,workshopCategory,trackWorkshop,serviceItems,serviceQuote:serviceQuoteFor,serviceEquipment,isTracked(recipe){return planner?.pinned===recipe},refresh(){saveStock();render();if(opened)catalog()},openCrafting(){part=null;goalFilter=null;if(!opened)toggle();category='Crafting';catalog()},openObjectiveRecipes(id){const goal=recipeGoal(id,profile.frontier);if(!survival||!goal||profile.inventoryLocked?.())return false;part=null;goalFilter=goal;recipeNotice='';category='Crafting';overlay.querySelector('#ugn-search').value='';readyOnly=recipes.some(r=>goal.matches(r.output)&&allowed(r.output)&&availableBatches(r,stock)>0);if(!opened)toggle();else catalog();overlay.querySelector('#ugn-grid').scrollTop=0;return true},equipArmor,protection,damageArmor,consumeRation,consumeSelected(){return consume(slots[active])},damageTool,get selected(){return slots[active]!==null&&slots[active]<blocks.length&&(!survival||stock.get(entries[slots[active]].name)>0)?slots[active]:null},get selectedItem(){return slots[active]!==null&&slots[active]>=blocks.length&&(!survival||stock.get(entries[slots[active]].name)>0)?entries[slots[active]]:null},get opened(){return opened}};
}
