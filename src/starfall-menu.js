import {starfall,habitat,studyArrival} from './starfall.js';

export function starfallMenu({profile,stock,seed,limit,position,visited,seen,track}){
 const key=profile.key('ugncraft-starfall-v1');
 let raw;try{raw=JSON.parse(localStorage.getItem(key))}catch{}
 const book=starfall(raw,stock);
 const panel=document.createElement('details');panel.id='ugn-starfall';
 panel.innerHTML='<summary></summary><p>Complete four studies in each habitat to unlock the Zenith trail color. A route leads to the habitat, not an exact creature location.</p><div></div><small role="status"></small>';
 const atlas=document.querySelector('#ugn-atlas');
 atlas.querySelector('[data-trail]').before(panel);
 const grid=panel.querySelector('div'),note=panel.querySelector('small');
 const rows=()=>book.rows(seen,visited);
 function save(){
  try{localStorage.setItem(key,JSON.stringify(book.snapshot()))}
  catch{note.textContent='Progress may be lost when this session ends.'}
 }
 function total(){return rows().reduce((n,r)=>n+r.count,0)}
 function render(){
  panel.querySelector('summary').textContent='Starfall studies · '+total()+'/16';
  if(!panel.open)return;
  grid.replaceChildren();
  for(const {w,tasks,count} of rows()){
   const section=document.createElement('section'),name=document.createElement('strong');
   section.style.setProperty('--region','#'+w.bloom.toString(16).padStart(6,'0'));
   name.textContent=w.name+' · '+count+'/4';section.append(name);
   for(const [done,text] of tasks){
    const row=document.createElement('p');row.dataset.done=String(done);
    row.textContent=(done?'✓ ':'○ ')+text;section.append(row);
   }
   const route=document.createElement('button');
   route.textContent='Track '+w.name;
   route.onclick=()=>{
    const dest=habitat(seed,position,w.name,limit);
    if(!dest){note.textContent='No land found nearby. Move closer to the center and retry.';note.scrollIntoView({block:'nearest'});return}
    track(dest);atlas.scrollTop=0;
   };
   section.append(route);grid.append(section);
  }
 }
 panel.ontoggle=render;
 save();render();
 return {render,total,arrival:(target,terrain)=>studyArrival(target,terrain,rows()),record(name){if(book.record(name))save()}};
}
