import {fieldHonors} from './honors.js';

export function installHonors(profile,getContext){
 const key=profile.key('ugncraft-honors-v1');
 let saved;
 try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
 const book=fieldHonors(saved);
 const pause=document.querySelector('#ugn-pause');
 const panel=document.createElement('details');
 panel.id='ugn-honors';
 panel.innerHTML='<summary>Field honors</summary><p>Explore, fish and craft to earn trail colors for this world.</p><div class="ugn-honor-list"></div><small role="status"></small>';
 pause.querySelector('[data-settings]').before(panel);
 function refresh(){
  const rows=book.rows(getContext());
  panel.querySelector('summary').textContent='Field honors · '+rows.filter(h=>h.done===3).length+'/'+rows.length;
  const cards=rows.map(h=>{
   const card=document.createElement('section');
   card.className='ugn-honor-card';
   card.dataset.complete=String(h.done===3);
   const heading=document.createElement('h3'),reward=document.createElement('p');
   heading.textContent=h.name+' · '+h.done+'/3';
   reward.textContent=h.reward+' trail color · '+(h.done===3?'Unlocked':'Reward');
   card.append(heading,reward);
   for(const task of h.tasks){
    const row=document.createElement('div'),label=document.createElement('span'),count=document.createElement('strong'),bar=document.createElement('progress');
    row.className='ugn-honor-task';
    label.textContent=task.label;
    count.textContent=task.count+'/'+task.target;
    bar.max=task.target;
    bar.value=task.count;
    bar.setAttribute('aria-label',task.label);
    row.append(label,count,bar);
    card.append(row);
   }
   return card;
  });
  panel.querySelector('.ugn-honor-list').replaceChildren(...cards);
 }
 panel.ontoggle=()=>{if(panel.open)refresh()};
 new MutationObserver(()=>{if(pause.open)refresh()}).observe(pause,{attributes:true,attributeFilter:['open']});
 refresh();
 return {
  stats:()=>book.stats(getContext()),
  record(...event){
   if(!book.record(...event))return;
   try{localStorage.setItem(key,JSON.stringify(book.snapshot()))}catch{panel.querySelector('small').textContent='New progress lasts until reload.'}
   if(pause.open)refresh();
  }
 };
}
