import {nightSky} from './night-cycle.js';
import {starfallMenu} from './starfall-menu.js';
import {returnTrail,directions} from './return-trail.js';
import {survey} from './landmarks.js';
import {discoveries} from './discoveries.js';
import {chart,cartographer,tile,point} from './cartography.js';
import {drawAtlas} from './atlas-view.js';
import {vaults} from './vaults.js';
export function installAtlas({getDay,profile,guide,stock,seed,world,blocks,camera,limit,keys,creatures,isBusy,onDiscovery}){
 const key=profile.key('ugncraft-atlas-v1');
 let raw;try{raw=JSON.parse(localStorage.getItem(key))}catch{}
 const trail=returnTrail(raw?.trail);
 const sites=survey(seed,world,blocks,raw?.sites);
 const journal=discoveries(raw?.found),map=chart(raw),sample=cartographer(seed,profile,world,blocks);
 let death=point(raw?.death)?raw.death:null,step=4,last='',dirty=false;
 const dialog=document.createElement('dialog');dialog.id='ugn-atlas';dialog.className='ugn-menu';
 dialog.setAttribute('aria-label','Expedition atlas');
 dialog.innerHTML='<header><h2>Expedition atlas</h2><button data-back>Back</button></header><div data-place></div><div data-forecast></div><canvas width="640" height="336" aria-label="North-up terrain map. Tap to set a trail marker."></canvas><div class="atlas-toolbar"><button data-out aria-label="Zoom out">−</button><button data-in aria-label="Zoom in">+</button><button data-clear>Stop tracking</button></div><p data-caption>Tap the map to mark a destination. Dark regions are unexplored.</p><details data-trail><summary>Return trail</summary><p data-info></p><div class="atlas-toolbar"><button data-record>Start recording</button><button data-retrace>Retrace</button><button data-erase>Clear trail</button></div></details><form><input maxlength="24" placeholder="Name this location" aria-label="Waypoint name" required><button>Save here</button></form><button class="ugn-full" data-scan>Find a nearby cabin or ruin</button><p data-survey></p><div data-pins></div><h3>Regions discovered</h3><p data-regions></p><p data-alert role="status"></p>';
 document.body.append(dialog);
 const find=s=>dialog.querySelector(s),canvas=find('canvas'),p=camera.position;
 const hud=document.createElement('div');hud.id='ugn-route';hud.hidden=true;document.querySelector('#hud').append(hud);
 const pause=document.querySelector('#ugn-pause'),entry=document.createElement('button');
 entry.textContent='Expedition atlas';entry.className='ugn-full';pause.querySelector('[data-resume]').after(entry);
 let back=false,arrivalUntil=0;
 function save(){
  try{localStorage.setItem(key,JSON.stringify({...map.snapshot(),trail:trail.snapshot(),sites:sites.snapshot(),death,found:[...journal.found]}));dirty=false}
  catch{find('[data-alert]').textContent='Atlas storage unavailable. Changes will last this session.'}
 }
 const info=find('[data-info]'),record=find('[data-record]'),retrace=find('[data-retrace]'),erase=find('[data-erase]');
 function trailPanel(){
  const n=trail.path.length;
  info.textContent=n?({record:'Recording',return:'Returning',paused:'Paused',arrived:'Back at the start'}[trail.mode]+' · '+n+'/512 points. Recording pauses at the limit or after a large jump.'):'Record your walk, then follow your turns back. Arrows show direction. Height tells you when to climb or descend.';
  record.hidden=!!n&&trail.mode!=='record';
  record.textContent=n?'Finish recording':'Start recording';
  retrace.hidden=!n||trail.mode==='arrived';
  retrace.textContent=trail.target?'Stop returning':'Retrace';
  erase.hidden=!n;
  erase.textContent='Clear trail';
 }
 record.onclick=()=>{if(trail.mode==='record')trail.pause();else trail.start(p);save();render()};
 retrace.onclick=()=>{
  if(trail.target)trail.pause();else{map.track(null);trail.retrace(p)}
  save();render();
 };
 erase.onclick=()=>{
  if(erase.textContent!=='Confirm clear'){erase.textContent='Confirm clear';return}
  trail.clear();save();render();
 };
 const studies=profile.wild&&guide?starfallMenu({profile,stock,seed,limit,position:p,visited:journal.found,seen:guide.seen,track}):null;
 function forecast(){
  const {seconds,shower}=nightSky(seed,getDay());
  const text=shower>.01?'Meteor shower · Look up outside':'Meteor peak in '+Math.floor(seconds/60)+'m '+seconds%60+'s of play';
  const el=find('[data-forecast]');
  if(el.textContent!==text)el.textContent=text;
 }
 function render(){
  forecast();
  studies?.render();
  trailPanel();
  find('[data-regions]').textContent=[...journal.found].join('  ·  ')||'Explore to reveal regions.';
  const landmarks=[{name:'Spawn',x:0,z:10},...(death?[death]:[]),...(profile.vault?vaults:[]),...sites.nearby(p)];
  find('[data-scan]').disabled=sites.count>=128;
  find('[data-survey]').textContent=sites.count>=128?'Survey complete · 128 sites':'Sites surveyed · '+sites.count+'/128 · '+(3-sites.count%3)+' to next bonus';
  drawAtlas(canvas,map,sample,camera,step,landmarks,limit,trail.path);
  find('[data-place]').textContent=sample(Math.round(p.x),Math.round(p.z)).name+'  ·  X '+Math.round(p.x)+'  Y '+Math.round(p.y)+'  Z '+Math.round(p.z);
  find('[data-in]').disabled=step>=8;find('[data-out]').disabled=step<=2;
  find('[data-clear]').disabled=!map.target&&!trail.target;
  const list=find('[data-pins]');list.replaceChildren();
  for(const q of [...map.pins,...landmarks]){
   const row=document.createElement('div'),button=document.createElement('button');row.className='atlas-row';
   button.textContent=(q.boss&&creatures.clears.includes(q.boss)?'✓ ':'')+q.name+' · '+directions(camera,q);
   button.className=q.boss?'atlas-vault':'';
   button.onclick=()=>track(q);row.append(button);
   if(map.pins.includes(q)){
    const del=document.createElement('button');del.textContent='×';del.setAttribute('aria-label','Remove '+q.name);
    del.onclick=()=>{map.remove(q);save();render()};row.append(del);
   }
   list.append(row);
  }
  find('[data-caption]').textContent=trail.target?'Return · '+directions(camera,trail.target):map.target?'Tracking '+map.target.name+' · '+directions(camera,map.target)+' · X '+map.target.x+' Z '+map.target.z:'Tap the map to mark a destination. Dark regions are unexplored.';
 }
 function track(q){if(trail.target)trail.pause();map.track(q);save();render()}
 find('[data-scan]').onclick=()=>{
  const site=sites.scan(p,limit);
  find('[data-alert]').textContent='';
  if(!site){
   find('[data-survey]').textContent='No new sites nearby. Explore farther and scan again.';
   return;
  }
  track(site);
  dialog.scrollTop=0;
 };
 find('[data-clear]').onclick=()=>track(null);
 find('[data-in]').onclick=()=>{step*=2;render()};
 find('[data-out]').onclick=()=>{step/=2;render()};
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect();
  const clamp=n=>limit?Math.max(-limit,Math.min(limit-1,Math.round(n))):Math.round(n);
  track({name:'Trail marker',x:clamp(p.x+((e.clientX-r.left)/r.width-.5)*canvas.width/step),z:clamp(p.z+((e.clientY-r.top)/r.height-.5)*canvas.height/step)});
 };
 find('form').onsubmit=e=>{
  e.preventDefault();const input=find('input');
  if(!map.mark(input.value,p)){find('[data-alert]').textContent='Use a name and keep up to 12 locations.';return}
  if(trail.target)trail.pause();input.value='';find('[data-alert]').textContent='';save();render();
 };
 function discover(travel=false){
   const k=tile(p.x,p.z);if(k!==last){last=k;if(map.visit(p))dirty=true;}
    // Geographical boundaries may cut across a single 8-block fog tile.
    const terrain=sample(Math.round(p.x),Math.round(p.z)),name=terrain.name;
    const earned=journal.enter(name);
    if(earned){save();onDiscovery(name,earned)}
    if(travel&&map.target?.habitat){
     const message=studies?.arrival(map.target,terrain);
     if(message){
      map.track(null);save();notice=message;noticeUntil=performance.now()+6500;
     }
    }
   const site=sites.enter(p);
   if(site){
    if(map.target?.kind&&map.target.x===site.x&&map.target.z===site.z)map.track(null);
    save();onDiscovery(site.name,site.xp);
   }
 }
 function open(fromMenu){
  if(dialog.open)return;
  if(fromMenu)pause.close();else if(isBusy())return;
  back=fromMenu;discover();keys.clear();document.exitPointerLock?.();render();dialog.showModal();dialog.scrollTop=0;
 }
 entry.onclick=()=>open(true);
 find('[data-back]').onclick=()=>dialog.close();
 dialog.onclose=()=>{keys.clear();if(back)document.querySelector('#ugn-pause-toggle').click()};
 addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){if(dialog.open)dialog.close();else open(false)}});
 addEventListener('pagehide',save);
 setInterval(()=>{if(dirty)save()},5000);
 let clock=0,notice='',noticeUntil=0;
 return {
  studies,
  stats(){return {studies:studies?.total()||0,regions:journal.found.size,sites:sites.count}},
  stopReturn(){map.track(null);save()},
  death(restored){if(trail.path.length)trail.pause();if(!restored||!death)death={name:'Last fall',y:Math.round(p.y),x:Math.round(p.x),z:Math.round(p.z)};map.track(death);save();return death},
  update(dt){
   clock-=dt;if(clock>0||document.body.classList.contains('ugn-title-flow'))return;clock=.2;
   if(dialog.open)forecast();
   discover(!dialog.open&&!pause.open);
   if(!dialog.open&&trail.step(p)){dirty=true;if(trail.mode==='arrived')arrivalUntil=performance.now()+4500}
   if(trail.target){
    hud.hidden=false;hud.textContent='Return · '+(trail.index+1)+' left · '+directions(camera,trail.target);return;
   }
   const q=map.target;hud.hidden=!q;
   if(!q&&trail.mode==='record'){hud.hidden=false;hud.textContent='Recording trail · '+trail.path.length+'/512'}
   if(!q&&trail.mode==='arrived'&&performance.now()<arrivalUntil){hud.hidden=false;hud.textContent='Back at the start'}
   if(!q&&performance.now()<noticeUntil){hud.hidden=false;hud.textContent=notice}
   if(q)hud.textContent=q.name+' · '+directions(camera,q);
  }
 };
}
