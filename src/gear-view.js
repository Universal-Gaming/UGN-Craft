import {armorCondition,armorRepairQuote,effectiveProtection} from './armor-integrity.js';
import {armorSlot,armorSlots,armorProtection} from './armor.js';
import {displayName,nameMatches} from './content-names.js';
import {condition,repairPlan} from './toolcare.js';
import {drawLoadout} from './loadout-art.js';

const node=(tag,className,text)=>{
 const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n;
};
const button=(label,action,disabled=false)=>{
 const b=node('button','',label);b.type='button';b.disabled=disabled;b.onclick=action;return b;
};
export function gearView(grid,{entries,stock,wear,integrity,integrityError,equipment,allowed,icon,query,select,equip,repair,repairArmor,notice}){
 grid.replaceChildren();grid.dataset.gear='1';delete grid.dataset.recipes;
 const summary=node('section','ugn-gear-summary');
 const title=node('h3','','Armor loadout');
 const current=Math.round(effectiveProtection(equipment,integrity)*100),full=Math.round(armorProtection(equipment)*100);
 const protection=node('strong','','Protection '+current+'%'+(current!==full?' / '+full+'% maintained':''));
 summary.append(title,protection);
 const slots=node('div','ugn-gear-slots');
 for(const slot of armorSlots){
  const name=equipment[slot],id=entries.findIndex(e=>e.name===name);
  const card=node('div','ugn-gear-slot');
  card.append(node('small','',slot));
  if(id>=0){const c=armorCondition(integrity,name);card.append(icon(id),node('span','',displayName(name)),node('small','ugn-integrity-percent',c.percent+'% integrity'),button('Unequip',()=>equip(slot,null)))}
  else card.append(node('span','','Empty'));
  slots.append(card);
 }
 const loadout=node('div','ugn-loadout');
 const portrait=document.createElement('canvas');portrait.width=64;portrait.height=80;portrait.className='ugn-loadout-portrait';portrait.setAttribute('aria-label','UGN expedition suit loadout preview');portrait.setAttribute('role','img');
 const theme=getComputedStyle(document.body);drawLoadout(portrait.getContext('2d'),equipment,theme.getPropertyValue('--trail-base').trim()||'#6250a1',theme.getPropertyValue('--trail-edge').trim()||'#d3c4ff');
 loadout.append(portrait,slots);summary.append(loadout);grid.append(summary);
 const status=node('p','ugn-gear-status',notice||integrityError||'Equip armor or service worn equipment with its matching material.');status.setAttribute('role','status');grid.append(status);
 const owned=entries.map((e,id)=>({e,id})).filter(({e})=>allowed(e.name)&&stock.get(e.name)>0);
 const matches=({e})=>nameMatches(e.name,query);
 const armor=owned.filter(({e})=>armorCondition(integrity,e.name)).filter(matches);
 const tools=owned.filter(({e})=>condition(wear,e.name)).filter(matches);
 function heading(text){grid.append(node('h3','ugn-gear-heading',text))}
 heading('Armor maintenance');
 if(!armor.length)grid.append(node('p','ugn-gear-empty',query?'No matching armor.':'Craft or collect armor to equip it here.'));
 for(const {e,id} of armor){
  const p=armorRepairQuote(stock,integrity,e.name,allowed),slot=armorSlot(e.name),active=equipment[slot]===e.name;
  const row=node('article','ugn-gear-row ugn-tool-row ugn-armor-row'),label=node('div','ugn-gear-info');
  label.append(node('strong','',displayName(e.name)),node('small','',slot+' · '+(active?'Equipped':stock.get(e.name)+' owned')+' · '+p.percent+'% integrity'));
  const bar=node('progress','');bar.max=p.max;bar.value=p.left;bar.dataset.condition=p.percent<=10?'critical':p.percent<=25?'low':'good';bar.setAttribute('aria-label',displayName(e.name)+' integrity');label.append(bar);
  const actions=node('div','ugn-gear-actions');
  if(!active){const equipButton=button('Equip',()=>equip(slot,e.name));equipButton.setAttribute('aria-label','Equip '+displayName(e.name));actions.append(equipButton)}
  const service=button(p.used?'Service · 1 '+displayName(p.material):'Fully maintained',()=>repairArmor(e.name,p.material),!p.ready||!!integrityError);
  service.setAttribute('aria-label','Service '+displayName(e.name)+' with one '+displayName(p.material));
  actions.append(service);row.append(icon(id),label,actions);
  if(p.used)row.append(node('small','ugn-gear-cost','Restores '+p.restore+' integrity · '+p.materials+' '+displayName(p.material)+' owned'));
  grid.append(row);
 }
 heading('Tool maintenance');
 if(!tools.length)grid.append(node('p','ugn-gear-empty',query?'No matching tools.':'Craft or collect a tool to maintain it here.'));
 for(const {e,id} of tools){
  const p=repairPlan(stock,wear,e.name,allowed);
  const row=node('article','ugn-gear-row ugn-tool-row'),label=node('div','ugn-gear-info');
  label.append(node('strong','',displayName(e.name)),node('small','',p.left+'/'+p.max+' uses · '+p.percent+'% condition'));
  const bar=node('progress','');bar.max=p.max;bar.value=p.left;bar.dataset.condition=p.percent<=10?'critical':p.percent<=25?'low':'good';bar.setAttribute('aria-label',displayName(e.name)+' condition');label.append(bar);
  const actions=node('div','ugn-gear-actions');
  const use=button('Select',()=>select(id));use.setAttribute('aria-label','Select '+displayName(e.name)+' for hotbar');
  const repairButton=button(!p.used?'Fully maintained':'Repair · 1 '+displayName(p.material),()=>repair(e.name,p.material),!p.ready);
  repairButton.setAttribute('aria-label','Repair '+displayName(e.name)+' with one '+displayName(p.material));
  if(p.used)repairButton.title='Restore '+p.restore+' uses';
  actions.append(use,repairButton);
  row.append(icon(id),label,actions);
  if(p.used)row.append(node('small','ugn-gear-cost','Restores '+p.restore+' uses · '+(stock.get(p.material)||0)+' '+displayName(p.material)+' owned'));
  grid.append(row);
 }
}
