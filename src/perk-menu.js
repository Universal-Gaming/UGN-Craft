import {paths,loadout} from './perks.js';
export function installPerks(profile,xp){
 const key=profile.key('ugncraft-perk-v1');
 let saved;try{saved=localStorage.getItem(key)}catch{}
 const perks=loadout(xp,saved);
 const section=document.createElement('details');section.id='ugn-perks';
 const summary=document.createElement('summary'),body=document.createElement('div');
 section.append(summary,body);
 function update(){
  summary.textContent='Survival perks · '+(perks.current?.name||'Choose a perk');
  if(!section.open)return;
  body.replaceChildren();
  const label=document.createElement('p');
  label.textContent='Level '+xp.level+' · '+xp.xp+' XP · '+(10*(xp.level+1)**2-xp.xp)+' XP to next level. Choose one perk. Switch anytime for free.';
  body.append(label);
  for(const path of paths){
   const b=document.createElement('button'),name=document.createElement('strong'),detail=document.createElement('span');
   const selected=path.id===perks.current?.id;
   b.disabled=xp.level<path.level;b.setAttribute('aria-pressed',String(selected));b.style.setProperty('--accent',path.color);
   name.textContent=path.name+' · '+(selected?'Equipped':b.disabled?'Unlock at '+10*path.level**2+' XP':'Equip');
   detail.textContent=path.hint;b.append(name,detail);
   b.onclick=()=>{
    if(!perks.equip(selected?null:path.id))return;
    try{localStorage.setItem(key,perks.current?.id||'')}catch{}
    update();body.querySelectorAll('button')[paths.indexOf(path)].focus({preventScroll:true});
   };body.append(b);
  }
 }
 section.ontoggle=update;update();
 return {perks,mount(pause){pause.querySelector('[data-worlds]').parentElement.after(section)},update};
}
