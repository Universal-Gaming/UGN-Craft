import {notes,sightings,speciesGroup} from './sightings.js';
import {portraitFactory} from './creature-portrait.js';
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
 const book=sightings(profile,raw),portrait=portraitFactory();
 let filter='All',jobs=[],painting=false;
 const panel=document.createElement('details');
 panel.id='ugn-field-guide';
 panel.innerHTML='<summary></summary><progress aria-label="Creature discoveries"></progress><p>Aim at a creature within eight blocks to record it.</p><div class="journal-filters" aria-label="Creature journal filter"></div><div class="journal-cards"></div><small role="status"></small>';
 const filters=panel.querySelector('.journal-filters');
 for(const category of ['All','Seen','Unseen','Wildlife','Threats',...(profile.vault?['Guardians']:[])]){
  const b=document.createElement('button');b.textContent=category;b.type='button';b.onclick=()=>{filter=category;draw()};filters.append(b);
 }
 document.querySelector('#ugn-perks').after(panel);
 function paintNext(){
  if(painting||!jobs.length||!panel.open)return;painting=true;
  const run=()=>{
   painting=false;const job=jobs.shift();
   if(job?.img.isConnected&&panel.open){const src=portrait(job.kind);if(src){job.img.src=src;job.img.hidden=false}}
   paintNext();
  };
  if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:300});
  else setTimeout(run,16);
 }
 function draw(){
  panel.querySelector('summary').textContent='Creature journal · '+book.seen.size+'/'+book.names.length;
  const progress=panel.querySelector('progress');progress.max=book.names.length;progress.value=book.seen.size;
  if(!panel.open)return;
  for(const b of filters.children)b.setAttribute('aria-pressed',String(b.textContent===filter));
  const list=panel.querySelector('.journal-cards');jobs=[];list.replaceChildren();
  for(const kind of book.names){
   const known=book.seen.has(kind),group=speciesGroup(kind);
   if(filter==='Seen'&&!known||filter==='Unseen'&&known||!['All','Seen','Unseen',group].includes(filter))continue;
   const row=document.createElement('article');row.className='journal-card';
   const visual=document.createElement('div');visual.className='journal-portrait';
   if(known){const img=new Image();img.alt='';img.hidden=true;visual.append(img);jobs.push({kind,img})}
   else{const mystery=document.createElement('span');mystery.textContent='?';mystery.setAttribute('aria-hidden','true');visual.append(mystery)}
   const copy=document.createElement('div'),title=document.createElement('strong'),description=document.createElement('span'),tag=document.createElement('small');
   title.textContent=known?kind:'Unrecorded creature';description.textContent=known?notes(kind):clue(kind);tag.textContent=group;
   copy.append(title,tag,description);row.append(visual,copy);row.dataset.known=String(known);list.append(row);
  }
  if(!list.children.length){const empty=document.createElement('p');empty.textContent='No creatures match this filter.';list.append(empty)}
  paintNext();
 }
 panel.ontoggle=draw;draw();
 const observe=kind=>{
  if(!book.observe(kind))return;
  try{localStorage.setItem(key,JSON.stringify([...book.seen]))}
  catch{panel.querySelector('small[role=status]').textContent='New sightings last until reload.'}
  draw();notice('Journal · '+kind+' · '+book.seen.size+'/'+book.names.length);
 };
 return {observe,seen:book.seen};
}
