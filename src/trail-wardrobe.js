import {medals} from './guardian-trials.js';
import {collection,equipped} from './trail-colors.js';
import {vaults} from './vaults.js';

export function installWardrobe(profile,atlas,xp,creatures,held,trial,honors,commissions){
 const key=profile.key('ugncraft-trail-color-v1');
 let chosen='nova';
 try{chosen=localStorage.getItem(key)||chosen}catch{}
 const panel=document.createElement('details');
 panel.id='ugn-wardrobe';
 panel.innerHTML='<summary>Trail colors</summary><p>Explore to unlock colors for your sleeve and hotbar. Only you see them in this world.</p><div></div><small role="status"></small>';
 document.querySelector('#ugn-pause [data-settings]').before(panel);
 const grid=panel.querySelector('div');
 function refresh(){
  const stats={...atlas.stats(),...(honors?.stats()??{}),...(commissions?.stats()??{}),trials:trial?medals(trial):undefined,level:xp.level,guardians:vaults.filter(v=>creatures.clears.includes(v.boss)).length};
  const list=collection(stats,profile.vault,profile.wild);
  const active=equipped(list,chosen);
  document.body.style.setProperty('--trail-base',active.base);
  document.body.style.setProperty('--trail-edge',active.edge);
  held.tint(active.base);
  panel.querySelector('summary').textContent='Trail colors · '+active.name+' · '+list.filter(c=>c.unlocked).length+'/'+list.length;
  grid.replaceChildren();
  for(const c of list){
   const button=document.createElement('button');
   button.style.setProperty('--base',c.base);
   button.style.setProperty('--edge',c.edge);
   const title=document.createElement('strong'),label=document.createElement('span');
   title.textContent=c.name;
   label.textContent=c.unlocked?active===c?'Equipped':'Equip':c.count+'/'+c.target+' '+c.label;
   button.disabled=!c.unlocked;
   button.setAttribute('aria-pressed',String(active===c));
   button.append(title,label);
   button.onclick=()=>{
    chosen=c.id;
    try{localStorage.setItem(key,chosen)}catch{panel.querySelector('small').textContent='Changes last until reload.'}
    refresh();
    grid.children[list.indexOf(c)].focus({preventScroll:true});
   };
   grid.append(button);
  }
 }
 refresh();
 panel.ontoggle=()=>{if(panel.open)refresh()};
 const pause=panel.closest('dialog');
 new MutationObserver(()=>{if(pause.open)refresh()}).observe(pause,{attributes:true,attributeFilter:['open']});
}
