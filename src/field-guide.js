import {notes,sightings} from './sightings.js';
import {wilds} from './wilds.js';
import {vaults} from './vaults.js';
import {hostileNames} from './population.js';

function clue(kind){
 const wild=wilds.find(w=>w.animal===kind);
 const vault=vaults.find(v=>v.boss===kind);
 return wild?.name||vault?.name||(hostileNames.includes(kind)?'After dark':'Daytime wildlife');
}
export function installGuide(profile,notice){
 const key=profile.key('ugncraft-sightings-v1');
 let raw;try{raw=JSON.parse(localStorage.getItem(key))}catch{}
 const book=sightings(profile,raw);
 const panel=document.createElement('details');
 panel.id='ugn-field-guide';
 panel.innerHTML='<summary></summary><p>Aim at a creature within eight blocks to record it. Clues point to those you haven’t seen yet.</p><div></div><small role="status"></small>';
 document.querySelector('#ugn-perks').after(panel);
 function draw(){
  panel.querySelector('summary').textContent='Creature journal · '+book.seen.size+'/'+book.names.length;
  if(!panel.open)return;
  const list=panel.querySelector('div');
  list.replaceChildren();
  for(const kind of book.names){
   const row=document.createElement('p');
   const known=book.seen.has(kind);
   const title=document.createElement('strong');
   title.textContent=known?kind:'?';
   row.append(title,' · '+(known?notes(kind):clue(kind)));
   row.dataset.known=String(known);
   list.append(row);
  }
 }
 panel.ontoggle=draw;draw();
 const observe=kind=>{
  if(!book.observe(kind))return;
  try{localStorage.setItem(key,JSON.stringify([...book.seen]))}
  catch{panel.querySelector('small').textContent='New sightings last until reload.'}
  draw();notice('Journal · '+kind+' · '+book.seen.size+'/'+book.names.length);
 };
 return {observe,seen:book.seen};
}
