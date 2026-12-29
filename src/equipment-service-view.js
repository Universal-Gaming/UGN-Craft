import {displayName} from './content-names.js';
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
function button(text,action){const b=el('button','',text);b.type='button';b.onclick=action;return b}
const units=item=>item.kind==='armor'?'integrity':'uses';

export function installEquipmentService({panel,inv,valid,icon,say,notice,refresh}){
 panel.className='ugn-workshop-body ugn-service';
 panel.innerHTML='<section class="ugn-workshop-catalog"><h3>Carried equipment</h3><div class="ugn-service-list" data-equipment aria-label="Carried equipment"></div></section><section class="ugn-workshop-detail" data-service-detail aria-label="Equipment service quote"></section>';
 const list=panel.querySelector('[data-equipment]'),detail=panel.querySelector('[data-service-detail]');
 let selected=null,material=null,mode=1;
 function meter(item,left=item.left){
  const bar=el('progress');bar.max=item.max;bar.value=left;bar.setAttribute('aria-label',displayName(item.name)+' condition');bar.dataset.condition=left/item.max<=.1?'critical':left/item.max<=.25?'low':'good';return bar;
 }
 function render(){
  const items=inv.serviceItems(),scroll=list.scrollTop;
  if(!items.some(i=>i.name===selected)){selected=items[0]?.name??null;material=null;mode=1}
  list.replaceChildren();
  for(const item of items){
   const b=button('',()=>{selected=item.name;material=null;mode=1;render();[...list.children].find(n=>n.dataset.gear===selected)?.focus({preventScroll:true})});
   b.className='ugn-service-item';b.dataset.gear=item.name;b.setAttribute('aria-pressed',String(selected===item.name));b.setAttribute('aria-label',displayName(item.name)+' · '+item.percent+'% condition');
   const info=el('span','ugn-service-item-label');info.append(el('strong','',displayName(item.name)),el('small','',item.percent+'% '+(item.used?'condition':'· maintained')),meter(item));
   b.append(icon(item.name),info);list.append(b);
  }
  list.scrollTop=scroll;
  if(!items.length)list.append(el('p','ugn-workshop-empty','Craft or collect equipment to service it here.'));
  renderDetail(items.find(i=>i.name===selected));
 }
 function renderDetail(item=inv.serviceItems().find(i=>i.name===selected)){
  detail.replaceChildren();
  if(!item){detail.append(el('p','ugn-workshop-empty','No equipment to service.'));return}
  let quote=inv.serviceQuote(item.name,material,mode);
  if(!quote){material=null;quote=inv.serviceQuote(item.name,null,mode)}
  const header=el('div','ugn-workshop-output'),title=el('div');title.append(el('h3','',displayName(item.name)),el('small','',item.left+' / '+item.max+' '+units(item)+' · '+item.percent+'%'));
  header.append(icon(item.name),title);detail.append(header,meter(item));
  if(!quote){detail.append(el('p','ugn-workshop-empty','No compatible repair material in this world.'));return}
  material=quote.material;
  if(!item.used){detail.append(el('p','ugn-service-maintained','Fully maintained'));return}
  const label=el('label','ugn-workshop-variants','Repair material'),menu=el('select');menu.setAttribute('aria-label','Repair material');
  for(const name of quote.choices){
   const opt=el('option','',displayName(name)+' · '+(inv.stock.get(name)||0)+' carried');opt.value=name;menu.append(opt);
  }
  menu.value=material;menu.onchange=()=>{material=menu.value;renderDetail();detail.querySelector('select')?.focus({preventScroll:true})};label.append(menu);detail.append(label);
  const modes=el('div','ugn-workshop-quantities');
  for(const [value,label] of [[1,'One'],['max','Affordable'],['full','Full']]){
   const b=button(label,()=>{mode=value;renderDetail();modesFocus()});b.setAttribute('aria-pressed',String(mode===value));modes.append(b);
  }
  function modesFocus(){detail.querySelector('.ugn-workshop-quantities [aria-pressed=true]')?.focus({preventScroll:true})}
  detail.append(modes);
  const cost=el('div','ugn-workshop-ingredient');cost.dataset.missing=String(quote.missing>0);
  const costLabel=el('div','ugn-workshop-ingredient-label');
  costLabel.append(el('strong','',quote.count+' × '+displayName(material)),el('small','',quote.available+' carried'+(quote.missing?' · need '+quote.missing+' more':'')));
  cost.append(icon(material),costLabel);detail.append(cost);
  const outcome=el('div','ugn-service-outcome');outcome.append(el('strong','',item.percent+'% → '+quote.after+'% condition'),meter(item,item.left+quote.restored),el('small','',quote.restored+' '+units(item)+' restored'));detail.append(outcome);
  const b=button(quote.count?'Service with '+quote.count+' material'+(quote.count===1?'':'s'):'No materials available',()=>{
   if(!valid()){say('Crafting table unavailable · nothing consumed',true);refresh();return}
   const result=inv.serviceEquipment(item.name,quote.material,mode,quote);
   const text=result.ok?displayName(item.name)+' serviced · '+result.restored+' '+units(item)+' restored':result.error;
   say(text,!result.ok);if(result.ok)notice(text);refresh();
  });b.className='ugn-workshop-make';b.dataset.serviceCommit='';b.disabled=!quote.ready||!valid();detail.append(b);
 }
 return {render};
}
