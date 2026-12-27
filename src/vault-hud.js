import {vaults,vaultFor} from './vaults.js';
export function bearing(camera,target){
 const dx=target.x-camera.position.x,dz=target.z-camera.position.z;
 const angle=Math.atan2(dx,-dz)+camera.rotation.y;
 const arrow=['↑','↑→','→','↓→','↓','↓←','←','↑←'][(Math.round(angle*4/Math.PI)%8+8)%8];
 const d=Math.round(Math.hypot(dx,dz));return d<2?'Here':arrow+' '+d+' m';
}
export function vaultHud(camera,creatures,survival){
 const card=document.createElement('div');card.id='vault-hud';
 card.innerHTML='<strong></strong><progress max="1" aria-label="Guardian health"></progress><span></span>';
 const [title,hp,detail]=card.children;
 document.querySelector('#hud').append(card);
 let timer=0;
 return dt=>{
  timer-=dt;if(timer>0)return;timer=.08;
  const near=vaults.find(v=>Math.max(Math.abs(camera.position.x-v.x),Math.abs(camera.position.z-v.z))<9);
  const boss=creatures.positions().find(m=>near&&vaultFor(m)===near);
  const next=vaults.find(v=>!creatures.clears.includes(v.boss));
  hp.hidden=!boss;
  if(boss){
   card.style.color='#ffb18f';hp.value=boss.hp/near.hp;
   title.textContent=boss.kind+' · '+boss.hp+'/'+near.hp;
   detail.textContent=boss.wind>0?({Burst:'Burst · back away!',Sweep:'Sweep · get behind!',Lance:'Lance · sidestep!'})[boss.move]:boss.hp<=near.hp/2?'Enraged':'Guardian';
  }else{
   card.style.color='#94f4e9';
   const wait=near&&Math.ceil(creatures.rest[near.boss]||0);
   title.textContent=next?next.name+'  '+bearing(camera,next):'All three vaults cleared';
   detail.textContent=!survival?'Bosses appear in Survival':wait?'Rematch in '+wait+'s':near&&near!==next&&next?'Clear '+next.name+' first':next?'Vault '+(vaults.indexOf(next)+1)+' of 3 · '+next.boss:'Forge the Eclipse Saber';
  }
 };
}
