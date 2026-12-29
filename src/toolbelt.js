import {rationDetails} from './rations.js';
import {armorCondition} from './armor-integrity.js';
import {condition} from './toolcare.js';
import {displayName} from './content-names.js';

// Read only: the existing inventory stock, names and tool wear remain canonical.
export function selectedToolbelt(name,stock,wear,survival,integrity=new Map()){
 if(!name)return {label:'Empty hand',detail:'',critical:false};
 const label=displayName(name),count=stock.get(name)||0;
 if(!survival)return {label,detail:'',critical:false};
 if(count<=0)return {label:'Empty hand',detail:'',critical:false};
 const c=condition(wear,name),armor=armorCondition(integrity,name),food=rationDetails(name);
 return {label,detail:c?c.percent+'% condition · '+c.left+'/'+c.max+' uses':armor?armor.percent+'% integrity · '+armor.left+'/'+armor.max:count+' carried'+(food?' · '+food:''),critical:!!(c||armor)&&(c||armor).percent<=10};
}
export function installToolbelt(root,swap,blocked){
 const info=document.createElement('div');info.className='ugn-toolbelt-info';
 const name=document.createElement('strong'),detail=document.createElement('small');info.append(name,detail);root.append(info);
 const button=document.createElement('button');button.type='button';button.id='ugn-bar-swap';button.title='Switch quick bar (G)';button.onclick=()=>{if(!blocked())swap()};document.body.append(button);
 return (state,layout)=>{
  if(name.textContent!==state.label)name.textContent=state.label;
  if(detail.textContent!==state.detail)detail.textContent=state.detail;
  detail.hidden=!state.detail;info.classList.toggle('critical',state.critical);
  const text=layout+' ⇄';if(button.textContent!==text)button.textContent=text;
  button.setAttribute('aria-label','Switch quick bar to '+(layout==='A'?'B':'A')+', current '+layout);
 };
}
