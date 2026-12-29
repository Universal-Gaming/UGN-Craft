import {evade,floorCheck} from './evade.js';
import {warningText,inReach,tells} from './threat.js';
import {vaults,riftVaults,crownVaults,vaultFor} from './vaults.js';
export function bearing(camera,target){
 const dx=target.x-camera.position.x,dz=target.z-camera.position.z;
 const angle=Math.atan2(dx,-dz)+camera.rotation.y;
 const arrow=['↑','↑→','→','↓→','↓','↓←','←','↑←'][(Math.round(angle*4/Math.PI)%8+8)%8];
 const d=Math.round(Math.hypot(dx,dz));return d<2?'Here':arrow+' '+d+' m';
}
export function vaultHud(camera,creatures,survival,world,blocks,trial,riftlands=false){
 const courts=riftlands==='crownlands'?crownVaults:riftlands?riftVaults:vaults;
 const card=document.createElement('div');card.id='vault-hud';
 card.innerHTML='<strong></strong><progress max="1" aria-label="Guardian health"></progress><span></span>';
 const [title,hp,detail]=card.children;
 document.querySelector('#hud').append(card);
 const cue=document.createElement('div');
 cue.id='ugn-dodge';cue.hidden=true;
 const action=document.createElement('strong'),time=document.createElement('progress');
 time.setAttribute('aria-label','Time until strike');
 cue.append(action,time);document.body.append(cue);
 const clear=floorCheck.bind(null,world,blocks,camera.position);
 let timer=0;
 return dt=>{
  timer-=dt;if(timer>0)return;timer=.08;
  const near=courts.find(v=>Math.max(Math.abs(camera.position.x-v.x),Math.abs(camera.position.z-v.z))<9);
  const boss=creatures.positions().find(m=>near&&vaultFor(m)===near);
  const next=courts.find(v=>!creatures.clears.includes(v.boss));
  hp.hidden=!boss;
  cue.hidden=true;
  if(survival&&boss?.wind>0&&inReach(boss,camera.position)&&
    Math.abs(camera.position.y-boss.y)<4&&
    Math.max(Math.abs(camera.position.x-near.x),Math.abs(camera.position.z-near.z))<7){
   const exit=evade(boss,camera,clear());
   action.textContent=exit?exit.arrow+'  Dodge · '+boss.move:tells[boss.move].cue+'!';
   time.max=tells[boss.move].seconds*(boss.hp<=near.hp/2?.82:1);
   time.value=boss.wind;
   cue.hidden=false;
  }
  if(boss){
   card.style.color='#ffb18f';hp.value=boss.hp/near.hp;
   title.textContent=boss.kind+' · '+boss.hp+'/'+near.hp+(trial?.current?' · '+trial.current.seconds.toFixed(1)+'s':'');
   detail.textContent=boss.wind>0?warningText(boss,camera.position):boss.hp<=near.hp/2?'Enraged':'Guardian';
  }else{
   card.style.color='#94f4e9';
   const wait=near&&Math.ceil(creatures.rest[near.boss]||0);
   title.textContent=next?next.name+'  '+bearing(camera,next):'All guardian courts cleared';
   detail.textContent=!survival?'Bosses appear in Survival':wait?'Rematch in '+wait+'s':near&&near!==next&&next?'Clear '+next.name+' first':next?'Vault '+(courts.indexOf(next)+1)+' of '+courts.length+' · '+next.boss:riftlands==='crownlands'?'Craft Crownlands monument materials':riftlands?'Forge the Resonance Blade':'Forge the Eclipse Saber';
  }
 };
}
