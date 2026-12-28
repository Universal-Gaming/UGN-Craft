import {commissions,commissionBook} from './commissions.js';

export function installCommissions(profile,notice){
 const key=profile.key('ugncraft-commissions-v1');
 let raw;try{raw=JSON.parse(localStorage.getItem(key)||'null')}catch{}
 const book=commissionBook(raw),pause=document.querySelector('#ugn-pause');
 const panel=document.createElement('details');panel.id='ugn-commissions';
 panel.innerHTML='<summary>Trail commissions</summary><p>Take one commission at a time. Finish its tasks to earn a personal stamp. No expiry or currency.</p><p data-commission-stats></p><div data-commission-active></div><div class="ugn-commission-list" data-commission-list></div><small role="status"></small>';
 pause.querySelector('[data-settings]').before(panel);
 const hud=document.createElement('div');hud.id='ugn-commission-hud';hud.hidden=true;
 document.querySelector('#hud').append(hud);
 const find=q=>panel.querySelector(q);
 const text=(tag,value)=>{const node=document.createElement(tag);node.textContent=value;return node};
 const control=(value,action)=>{const button=text('button',value);button.type='button';button.onclick=action;return button};
 let confirming=false;
 function save(){
  try{localStorage.setItem(key,JSON.stringify(book.snapshot()));find('small').textContent=''}
  catch{find('small').textContent='Commission progress lasts until reload. Browser storage is unavailable.'}
 }
 function refresh(){
  const c=book.active,counts=book.counts;
  find('summary').textContent='Trail commissions · '+(c?c.name:book.total+' stamps');
  find('[data-commission-stats]').textContent=book.total+' stamps · '+book.distinct+'/'+commissions.length+' commission types completed';
  hud.hidden=!c||!book.track;hud.replaceChildren();
  const active=find('[data-commission-active]');active.replaceChildren();
  const list=find('[data-commission-list]');list.replaceChildren();
  if(c){
   active.append(text('h3',c.name),text('p',c.summary));
   const next=c.tasks.findIndex((t,i)=>counts[i]<t.target);
   if(next>=0){const task=c.tasks[next];hud.append(text('strong',c.name),text('span',task.label+' · '+counts[next]+'/'+task.target))}
   c.tasks.forEach((task,i)=>{
    const row=document.createElement('div');row.className='ugn-honor-task';
    const bar=document.createElement('progress');bar.value=counts[i];bar.max=task.target;bar.setAttribute('aria-label',task.label);
    row.append(text('span',task.label),text('strong',counts[i]+'/'+task.target),bar);active.append(row);
   });
   const track=control(book.track?'Hide commission from HUD':'Track commission on HUD',()=>{book.setTrack(!book.track);save();refresh();find('[data-track]').focus({preventScroll:true})});
   track.dataset.track='';track.setAttribute('aria-pressed',String(book.track));
   const abandon=control(confirming?'Confirm abandon':'Abandon commission',()=>{
    if(!confirming){confirming=true;refresh();find('[data-abandon]').focus({preventScroll:true});return}
    book.abandon();confirming=false;save();refresh();find('[data-accept]')?.focus({preventScroll:true});
   });abandon.dataset.abandon='';
   active.append(track);
   if(confirming)active.append(text('p','Abandoning discards only this unfinished commission. Earned stamps stay.'));
   active.append(abandon);
   if(confirming)active.append(control('Keep commission',()=>{confirming=false;refresh();find('[data-abandon]').focus({preventScroll:true})}));
   return;
  }
  if(book.last)active.append(text('p',commissions.find(v=>v.id===book.last).name+' completed. Choose another commission.'));
  for(const option of commissions){
   const card=document.createElement('section');card.className='ugn-commission-card';
   card.append(text('h3',option.name),text('p',option.summary),text('small',option.tasks.map(t=>t.label+' × '+t.target).join(' · ')));
   if(book.completed(option.id)>0)card.append(text('p','Completed '+book.completed(option.id)+' times'));
   const button=control('Accept '+option.name,()=>{
    if(!book.accept(option.id))return;
    confirming=false;save();refresh();find('[data-track]').focus({preventScroll:true});
   });button.dataset.accept=option.id;
   card.append(button);list.append(card);
  }
 }
 panel.ontoggle=()=>{if(!panel.open)confirming=false;if(panel.open)refresh()};
 pause.addEventListener('close',()=>{confirming=false});
 refresh();
 return {
  stats:()=>({commissionStamps:book.total,commissionTypes:book.distinct}),
  record(...event){
   const result=book.record(...event);if(!result)return;
   if(result.complete)confirming=false;
   save();refresh();
   if(result.complete)notice(result.name+' complete · +1 commission stamp');
  }
 };
}
