import {displayName,nameMatches} from './content-names.js';
import {stackRequests} from './storage.js';

const number=new Intl.NumberFormat();
const el=(tag,text='')=>{const node=document.createElement(tag);node.textContent=text;return node};
export const transferLabel=n=>n===Infinity?'All':String(n);
export function transferCount(count,quantity,limit=Infinity,all=false){
 if(!Number.isSafeInteger(count)||count<1)return 0;
 if(!(quantity===Infinity||Number.isSafeInteger(quantity)&&quantity>0)||!(limit===Infinity||Number.isSafeInteger(limit)&&limit>0))return 0;
 return Math.min(count,limit,all?Infinity:quantity);
}
export const storageEntries=(stock,query='',sort='name')=>stackRequests(stock)
 .filter(([name])=>nameMatches(name,query.trim()))
 .sort((a,b)=>(sort==='quantity'?b[1]-a[1]:0)||displayName(a[0]).localeCompare(displayName(b[0]))||a[0].localeCompare(b[0]));

// The existing model stores a counted stack per item type, not fixed slots.
// Empty wells are visual space/drop targets, never a fabricated capacity.
export function makeStorageTrays({root,inv,groups,onMove,limit=Infinity}){
 let state=null,layout='grid',drag=null;
 const panes=new Map();
 for(const {id,label} of groups){
  const section=el('section');section.className='ugn-tray';section.dataset.tray=id;
  const heading=el('h3',label);heading.id=root.id+'-'+id+'-heading';
  const info=el('span');info.className='ugn-tray-count';
  const head=el('div');head.className='ugn-tray-head';head.append(heading,info);
  const list=el('div');list.className='ugn-storage-list ugn-tray-slots';list.dataset.items=id;list.dataset.layout=layout;
  list.setAttribute('role','group');list.setAttribute('aria-labelledby',heading.id);list.tabIndex=-1;
  // Genuine native desktop drags only. Ignore outside payloads and same-tray
  // drops. Never debit until the existing transaction handler accepts it.
  const canDrop=()=>drag&&drag.side!==id&&!state?.disabled;
  list.ondragover=e=>{if(canDrop()){e.preventDefault();e.dataTransfer.dropEffect='move';list.dataset.drop='true'}};
  list.ondragleave=e=>{if(!list.contains(e.relatedTarget))delete list.dataset.drop};
  list.ondrop=e=>{if(!canDrop())return;e.preventDefault();const source=drag;clearDrag();move(source.side,source.name,source.all)};
  section.append(head,list);root.append(section);panes.set(id,{section,list,info});
 }
 function clearDrag(){drag=null;for(const {list} of panes.values())delete list.dataset.drop}
 function move(side,name,all=false){
  if(!state||state.disabled)return;
  const count=state.stocks[side]?.get(name);
  const n=transferCount(count,state.quantity,limit,all);
  if(n>0)onMove(side,name,n);
 }
 function render(next){
  state=next;clearDrag();
  for(const {id,verb} of groups){
   const {list,info}=panes.get(id),stock=state.stocks[id]??new Map(),scroll=list.scrollTop;
   const matches=storageEntries(stock,state.query,state.sort);
   const total=stackRequests(stock).length;info.textContent=number.format(total)+(total===1?' type':' types');
   list.dataset.layout=layout;list.replaceChildren();
   for(const [name,count] of matches){
    const n=transferCount(count,state.quantity,limit),button=el('button');
    button.type='button';button.className='ugn-storage-stack';button.dataset.stack=name;button.disabled=state.disabled;
    button.setAttribute('aria-label',verb+' '+n+' '+displayName(name));button.title=displayName(name)+' · '+number.format(count)+' available · '+verb+' '+number.format(n);
    const icon=inv.iconForName(name);if(icon){icon.alt='';icon.setAttribute('aria-hidden','true');icon.draggable=false;button.append(icon)}
    else{const marker=el('span','◆');marker.className='ugn-storage-unknown';marker.setAttribute('aria-hidden','true');button.append(marker)}
    const badge=el('span',number.format(count));badge.className='ugn-slot-count';button.append(badge);
    const label=el('span');label.className='ugn-stack-label';label.append(el('strong',displayName(name)),el('small',number.format(count)+' available'));
    const action=el('span',verb+' '+number.format(n));action.className='ugn-storage-action';button.append(label,action);
    button.onclick=e=>move(id,name,e.shiftKey);
    button.draggable=!state.disabled;
    button.ondragstart=e=>{if(state.disabled||!e.dataTransfer){e.preventDefault();return}drag={side:id,name,all:e.shiftKey};e.dataTransfer.setData('text/plain',displayName(name));e.dataTransfer.effectAllowed='move'};
    button.ondragend=clearDrag;
    list.append(button);
   }
   if(layout==='grid'){
    // Keep empty containers a recognisable tray rather than a blank message.
    // All real stacks remain visible/scrollable even beyond this minimum.
    for(let i=matches.length;i<24;i++){const well=el('span');well.className='ugn-empty-well';well.setAttribute('aria-hidden','true');list.append(well)}
   }
   if(layout==='list'&&!matches.length)list.append(el('p',state.query?'No matching items.':'Empty'));
   list.scrollTop=scroll;
  }
  if(state.focus){
   const pane=panes.get(state.focus.side);const button=[...pane.list.querySelectorAll('[data-stack]')].find(b=>b.dataset.stack===state.focus.name);
   (button&&!button.disabled?button:pane.list).focus({preventScroll:true});
  }
 }
 return {render,setLayout(next){layout=next;if(state)render({...state,focus:null})},get layout(){return layout},resetScroll(){for(const {list} of panes.values())list.scrollTop=0}};
}
