import {MAX_CIRCUIT_STOPS,validCircuitStop} from './expedition-circuit.js';

export function circuitPanel({root,book,pins,camp=()=>null,position,inside,changed,activate}){
 root.innerHTML='<summary>Expedition circuit</summary><p data-circuit-status></p><p data-circuit-help>Build a route from 2–8 saved waypoints with height or your current location. Follow each numbered stop using the compass. Optimize from your current location or reverse the route.</p><div class="ugn-circuit-adder"><select aria-label="Saved waypoint for circuit"></select><button data-add-pin>Add waypoint</button><button data-add-here>Add here</button><button data-add-camp hidden>Add camp</button></div><div class="atlas-toolbar" data-circuit-order><button data-optimize>Optimize route</button><button data-reverse>Reverse route</button></div><ol class="ugn-circuit-list"></ol><div class="atlas-toolbar"><button data-route-start>Start circuit</button><button data-route-pause>Pause circuit</button><button data-route-edit>Edit circuit</button><button data-route-clear>Clear circuit</button></div><p data-circuit-message role="status"></p>';
 const find=s=>root.querySelector(s),select=find('select'),list=find('ol'),summary=find('summary');
 const add=find('[data-add-pin]'),here=find('[data-add-here]'),start=find('[data-route-start]'),pause=find('[data-route-pause]'),edit=find('[data-route-edit]'),clear=find('[data-route-clear]');
 const message=find('[data-circuit-message]'),campButton=find('[data-add-camp]'),optimize=find('[data-optimize]'),reverse=find('[data-reverse]');
 let candidates=[],confirmClear=false;
 function report(text){message.textContent=text}
 function apply(result,fail){
  if(!result){report(fail);return}
  confirmClear=false;report('');changed();
 }
 add.onclick=()=>apply(book.add(candidates[Number(select.value)]),'Choose a recorded waypoint at least 6 blocks from the other stops.');
 here.onclick=()=>apply(book.add({name:'Here '+Math.round(position.x)+', '+Math.round(position.z),x:position.x,y:position.y,z:position.z}),'This location is too close to another stop or outside the play area.');
 campButton.onclick=()=>apply(book.add(camp()),'Register a camp first, at least 6 blocks from the other stops.');
 optimize.onclick=()=>{
  const before=book.remainingDistance(position);
  if(!book.optimize(position)){report('Add at least two stops to optimize.');return}
  confirmClear=false;
  const saved=Math.max(0,before-book.remainingDistance(position));
  changed();report(saved>=1?'Route shortened by '+Math.round(saved)+' blocks.':saved>1e-8?'Route optimized by less than one block.':'Route is already shortest from here.');
 };
 reverse.onclick=()=>apply(book.reverse(),'Add at least two stops to reverse.');
 start.onclick=()=>{if(book.start()){report('');confirmClear=false;activate();changed()}};
 pause.onclick=()=>apply(book.pause(),'Circuit is not active.');
 edit.onclick=()=>apply(book.edit(),'Pause your circuit first.');
 clear.onclick=()=>{
  if(!confirmClear){confirmClear=true;clear.textContent='Confirm clear';return}
  apply(book.clear(),'Pause your circuit first.');
 };
 function render(){
  const stops=book.stops,draft=book.mode==='draft',active=book.mode==='active',complete=book.mode==='complete';
  summary.textContent='Expedition circuit · '+(draft?stops.length+'/8 stops':book.index+'/'+stops.length+' visited');
  if(!root.open)return;
  const selected=select.value;
  candidates=pins().filter(q=>validCircuitStop(q,inside));
  select.replaceChildren();
  for(const [i,q] of candidates.entries()){
   const option=document.createElement('option');option.value=String(i);option.textContent=q.name+' · X '+q.x+' Y '+q.y+' Z '+q.z;select.append(option);
  }
  if(!candidates.length){const o=document.createElement('option');o.value='';o.textContent='No recorded waypoints with height';select.append(o)}
  if(selected!==''&&candidates[Number(selected)])select.value=selected;
  const full=stops.length>=MAX_CIRCUIT_STOPS;
  select.disabled=!draft||full||!candidates.length;add.disabled=select.disabled;here.disabled=!draft||full;
  campButton.hidden=!camp();campButton.disabled=!draft||full;
  find('[data-circuit-order]').hidden=!draft;optimize.disabled=!draft||stops.length<2;reverse.disabled=optimize.disabled;
  find('.ugn-circuit-adder').hidden=!draft;
  find('[data-circuit-help]').hidden=!draft;
  find('[data-circuit-status]').textContent=(complete?'Circuit complete':active?'In progress':book.mode==='paused'?'Paused':'Plan your journey')+' · '+Math.round(book.distance)+' blocks between stops · '+book.completed+' completed'+(!complete&&stops.length?' · '+Math.round(book.remainingDistance(position))+' blocks from here (estimate)':'');
  list.replaceChildren();
  for(const [i,q] of stops.entries()){
   const row=document.createElement('li');row.className='ugn-circuit-stop';
   row.dataset.state=i<book.index?'visited':active&&i===book.index?'current':'pending';
   const number=document.createElement('span');number.className='ugn-circuit-number';number.textContent=String(i+1);
   const text=document.createElement('div'),label=document.createElement('strong'),details=document.createElement('small');
   label.textContent=q.name;details.textContent='X '+q.x+' · Y '+q.y+' · Z '+q.z+(i<book.index?' · Visited':active&&i===book.index?' · Next':'');text.append(label,details);
   row.append(number,text);
   if(draft){
    const actions=document.createElement('div');actions.className='ugn-circuit-actions';
    for(const [name,caption,run,disabled] of [['Move '+q.name+' earlier','↑',()=>book.move(i,-1),i===0],['Move '+q.name+' later','↓',()=>book.move(i,1),i===stops.length-1],['Remove '+q.name+' from circuit','×',()=>book.remove(i),false]]){
     const b=document.createElement('button');b.type='button';b.textContent=caption;b.setAttribute('aria-label',name);b.disabled=disabled;b.onclick=()=>apply(run(),'Circuit could not be edited.');actions.append(b);
    }
    row.append(actions);
   }
   list.append(row);
  }
  start.hidden=active;start.disabled=stops.length<2;start.textContent=complete?'Run again':book.mode==='paused'?'Resume circuit':'Start circuit';
  pause.hidden=!active;edit.hidden=active||draft;clear.hidden=active||!stops.length;clear.textContent=confirmClear?'Confirm clear':'Clear circuit';
 }
 root.ontoggle=render;
 return {render};
}
