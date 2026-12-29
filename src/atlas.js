import {mountWayfinder} from './wayfinder.js';
import {look} from './look.js';
import {atlasViewport,atlasMultiGesture} from './atlas-viewport.js';
import {nightSky} from './night-cycle.js';
import {starfallMenu} from './starfall-menu.js';
import {returnTrail,directions} from './return-trail.js';
import {survey} from './landmarks.js';
import {deepSurvey} from './deep-survey.js';
import {discoveries} from './discoveries.js';
import {chart,cartographer,tile,point} from './cartography.js';
import {drawAtlas} from './atlas-view.js';
import {circuitBook} from './expedition-circuit.js';
import {circuitPanel} from './circuit-view.js';
import {abyssSites} from './abyss.js';
import {vaults,riftVaults,crownVaults} from './vaults.js';
import {campDestination,reconcileCampTarget} from './camp-navigation.js';
import {depositChart,depositInfo,depositKey,MAX_DEPOSITS,reconcileSurveyTarget,surveyTarget} from './prospector.js';
import {displayName} from './content-names.js';
import {insideArea} from './world-library.js';
export function installAtlas({getDay,getCamp=()=>null,profile,guide,stock,seed,survival=false,iconForName=()=>null,world,blocks,camera,limit,keys,creatures,isBusy,onDiscovery}){
 const key=profile.key('ugncraft-atlas-v1');
 let raw;try{raw=JSON.parse(localStorage.getItem(key))}catch{}
 const trail=returnTrail(raw?.trail);
 const sites=survey(seed,world,blocks,raw?.sites,profile.homestead?'homestead':'classic');
 const caves=deepSurvey({seed,world,blocks,limit,saved:raw?.caves,enabled:profile.underdeep&&!profile.online});
 const journal=discoveries(raw?.found),map=chart(raw),sample=cartographer(seed,profile,world,blocks);
 const inside=(x,z)=>insideArea(x,z,limit);
 const deposits=depositChart(raw?.deposits,inside),circuit=circuitBook(raw?.circuit,inside);
 if(circuit.target){trail.pause();map.track(null)}
 if(survival)map.track(reconcileSurveyTarget(map.target,deposits));
 let death=point(raw?.death)?raw.death:null,last='',dirty=false;
 const dialog=document.createElement('dialog');dialog.id='ugn-atlas';dialog.className='ugn-menu';
 dialog.setAttribute('aria-label','Expedition atlas');
 dialog.innerHTML='<header><h2>Expedition atlas</h2><button data-back>Back</button></header><div data-place></div><div data-forecast></div><canvas width="640" height="336" tabindex="0" aria-label="North-up terrain map. Drag or use arrow keys to pan. Pinch to zoom. Tap or press Enter to mark a destination."></canvas><div class="atlas-toolbar"><button data-out aria-label="Zoom out">−</button><button data-in aria-label="Zoom in">+</button><button data-home>My location</button><button data-focus>Find target</button></div><div class="atlas-toolbar atlas-map-actions"><button data-center>Mark center</button><button data-clear>Stop tracking</button><button data-camp hidden>Track camp</button></div><p data-map-center aria-live="polite"></p><p data-caption>Drag or pinch to explore; tap to track a destination. Dark regions are unexplored.</p><details data-trail><summary>Return trail</summary><p data-info></p><div class="atlas-toolbar"><button data-record>Start recording</button><button data-retrace>Retrace</button><button data-erase>Clear trail</button></div></details><details data-circuit></details><form><input maxlength="24" placeholder="Name this location" aria-label="Waypoint name" required><button type="submit" value="here">Save here</button><button type="submit" value="target" data-save-target>Save target</button></form><button class="ugn-full" data-scan>Find a nearby outpost</button><p data-survey></p><p data-caves hidden></p><details data-prospector hidden><summary></summary><p>Mark visible deposits with Survey or V. Notes show last-seen blocks, not a live ore scanner.</p><label>Filter deposits<select data-ore-filter aria-label="Filter deposits"></select></label><div data-deposits></div></details><div data-pins></div><h3>Regions discovered</h3><p data-regions></p><p data-alert role="status"></p>';
 document.body.append(dialog);
 const find=s=>dialog.querySelector(s),canvas=find('canvas'),p=camera.position;
 const view=atlasViewport(canvas.width,canvas.height,limit),gesture=atlasMultiGesture();
 let drawQueued=false;
 const hud=document.createElement('div');hud.id='ugn-route';hud.hidden=true;document.querySelector('#hud').append(hud);const compass=mountWayfinder(document.querySelector('#hud'));
 const pause=document.querySelector('#ugn-pause'),entry=document.createElement('button');
 entry.textContent='Expedition atlas';entry.className='ugn-full';pause.querySelector('[data-resume]').after(entry);
 let back=false,arrivalUntil=0;
 function save(){
  try{localStorage.setItem(key,JSON.stringify({...map.snapshot(),trail:trail.snapshot(),sites:sites.snapshot(),caves:caves.snapshot(),death,found:[...journal.found],deposits:deposits.snapshot(),circuit:circuit.snapshot()}));dirty=false}
  catch{find('[data-alert]').textContent='Atlas storage unavailable. Changes will last this session.'}
 }
 const prospect=find('[data-prospector]'),oreFilter=find('[data-ore-filter]');
 prospect.hidden=!survival;
 let oreChoice='All';
 function renderDeposits(){
  if(!survival)return;
  prospect.querySelector('summary').textContent='Prospector’s chart · '+deposits.count+'/'+MAX_DEPOSITS;
  if(!prospect.open)return;
  const entries=deposits.nearby(p),names=[...new Set(entries.map(q=>q.name))].sort((a,b)=>displayName(a).localeCompare(displayName(b)));
  if(oreChoice!=='All'&&!names.includes(oreChoice))oreChoice='All';
  oreFilter.replaceChildren();
  for(const name of ['All',...names]){const option=document.createElement('option');option.value=name;option.textContent=name==='All'?'All deposits':displayName(name);oreFilter.append(option)}
  oreFilter.value=oreChoice;
  const list=find('[data-deposits]');list.replaceChildren();
  for(const note of entries.filter(q=>oreChoice==='All'||q.name===oreChoice)){
   const rule=depositInfo(note.name),row=document.createElement('article'),route=document.createElement('button'),text=document.createElement('span');
   row.className='ugn-deposit-row';row.dataset.position=depositKey(note);
   route.type='button';route.className='ugn-deposit-track';route.setAttribute('aria-label','Track '+displayName(note.name)+' at '+depositKey(note));route.setAttribute('aria-pressed',String(!!map.target?.survey&&depositKey(map.target)===depositKey(note)));
   const img=iconForName(note.name);if(img){img.alt='';img.draggable=false;route.append(img)}
   const title=document.createElement('strong'),coords=document.createElement('small'),yieldInfo=document.createElement('small');
   title.textContent=displayName(note.name);coords.textContent='X '+note.x+' · Y '+note.y+' · Z '+note.z+' · '+directions(camera,note);
   yieldInfo.textContent=displayName(rule.tool)+' or better → '+displayName(rule.drop);text.append(title,coords,yieldInfo);route.append(text);
   route.onclick=()=>{view.focus(note);track(surveyTarget(note));};
   const remove=document.createElement('button');remove.textContent='Forget';remove.setAttribute('aria-label','Forget '+displayName(note.name)+' at '+depositKey(note));remove.onclick=()=>{deposits.remove(note);map.track(reconcileSurveyTarget(map.target,deposits));dirty=true;save();render()};
   row.append(route,remove);list.append(row);
  }
  if(!list.children.length){const empty=document.createElement('p');empty.textContent='No surveyed deposits. Aim at an exposed ore and mark it.';list.append(empty)}
 }
 oreFilter.onchange=()=>{oreChoice=oreFilter.value;renderDeposits()};
 prospect.ontoggle=renderDeposits;
 const activeTarget=()=>trail.target??circuit.target??map.target;
 const routePanel=circuitPanel({root:find('[data-circuit]'),book:circuit,pins:()=>map.pins,camp,position:p,inside,changed:()=>{save();render()},activate:()=>{trail.pause();map.track(null)}});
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
 record.onclick=()=>{if(trail.mode==='record')trail.pause();else{circuit.pause();trail.start(p)};save();render()};
 retrace.onclick=()=>{
  if(trail.target)trail.pause();else{circuit.pause();map.track(null);trail.retrace(p)}
  save();render();
 };
 erase.onclick=()=>{
  if(erase.textContent!=='Confirm clear'){erase.textContent='Confirm clear';return}
  trail.clear();save();render();
 };
 const studies=profile.wild&&!profile.riftlands&&guide?starfallMenu({profile,stock,seed,limit,position:p,visited:journal.found,seen:guide.seen,track}):null;
 function forecast(){
  const {seconds,shower}=nightSky(seed,getDay());
  const text=shower>.01?'Meteor shower · Look up outside':'Meteor peak in '+Math.floor(seconds/60)+'m '+seconds%60+'s of play';
  const el=find('[data-forecast]');
  if(el.textContent!==text)el.textContent=text;
 }
 function camp(){return campDestination(getCamp(),limit)}
 function syncCamp(){const next=reconcileCampTarget(map.target,camp());if(next!==map.target){map.track(next);dirty=true}}
 function landmarks(all=false){const base=camp();return [{name:'Spawn',x:0,z:10},...(base?[base]:[]),...(death?[death]:[]),...(profile.vault?(profile.crownlands?crownVaults:profile.riftlands?riftVaults:vaults):[]),...(profile.abyss?abyssSites(seed).map(v=>v.entrance):[]),...(all?sites.locations():sites.nearby(p)),...(all?caves.locations():caves.nearby(p)),...(all&&survival?deposits.all().map(surveyTarget):[])]}
 function draw(){
  drawAtlas(canvas,map,sample,camera,view,landmarks(true),limit,trail.path,circuit.snapshot());
  const q=view.center,text='Map center · X '+Math.round(q.x)+' Z '+Math.round(q.z);
  if(find('[data-map-center]').textContent!==text)find('[data-map-center]').textContent=text;
  find('[data-in]').disabled=!view.canZoomIn;find('[data-out]').disabled=!view.canZoomOut;
 }
 function redraw(){if(drawQueued)return;drawQueued=true;requestAnimationFrame(()=>{drawQueued=false;if(dialog.open)draw()})}
 function render(){
  syncCamp();
  forecast();
  studies?.render();
  trailPanel();
  routePanel.render();
  renderDeposits();
  find('[data-regions]').textContent=[...journal.found].join('  ·  ')||'Explore to reveal regions.';
  const pins=landmarks();
  find('[data-scan]').disabled=sites.count>=128;
  find('[data-survey]').textContent=sites.count>=128?'Survey complete · 128 sites':'Sites surveyed · '+sites.count+'/128 · '+(3-sites.count%3)+' to next bonus';
  const caveInfo=find('[data-caves]');caveInfo.hidden=!profile.underdeep||profile.online;
  if(!caveInfo.hidden)caveInfo.textContent='Caverns charted · '+caves.count+'/128'+(caves.count>=128?' · Survey complete':' · '+(3-caves.count%3)+' to next XP bonus. Follow cavern hints underground; purple diamonds mark discoveries.');
  draw();
  find('[data-place]').textContent=sample(Math.round(p.x),Math.round(p.z)).name+'  ·  X '+Math.round(p.x)+'  Y '+Math.round(p.y)+'  Z '+Math.round(p.z);
  find('[data-focus]').disabled=!activeTarget();
  find('[data-save-target]').disabled=!map.target;
  find('[data-clear]').disabled=!activeTarget();
  find('[data-camp]').hidden=!camp();
  const list=find('[data-pins]');list.replaceChildren();
  for(const q of [...map.pins,...pins]){
   const row=document.createElement('div'),button=document.createElement('button');row.className='atlas-row';
   button.textContent=(q.boss&&creatures.clears.includes(q.boss)?'✓ ':'')+q.name+(q.deep?' · Y '+Math.round(q.y):'')+' · '+directions(camera,q);
   button.className=q.boss?'atlas-vault':q.camp?'atlas-camp':q.deep?'atlas-deep':'';
   button.onclick=()=>{view.focus(q);track(q)};row.append(button);
   if(map.pins.includes(q)){
    const del=document.createElement('button');del.textContent='×';del.setAttribute('aria-label','Remove '+q.name);
    del.onclick=()=>{map.remove(q);save();render()};row.append(del);
   }
   list.append(row);
  }
  find('[data-caption]').textContent=trail.target?'Return · '+directions(camera,trail.target):circuit.target?'Circuit '+(circuit.index+1)+'/'+circuit.stops.length+' · '+circuit.target.name+' · '+directions(camera,circuit.target):map.target?'Tracking '+(map.target.survey?displayName(map.target.name)+' · Last seen':map.target.name)+' · '+directions(camera,map.target)+' · X '+map.target.x+' Z '+map.target.z:'Drag or pinch to explore; tap to track a destination. Dark regions are unexplored.';
 }
 function track(q){if(trail.target)trail.pause();circuit.pause();map.track(q);save();render()}
 find('[data-scan]').onclick=()=>{
  const site=sites.scan(p,limit);
  find('[data-alert]').textContent='';
  if(!site){
   find('[data-survey]').textContent='No new sites nearby. Explore farther and scan again.';
   return;
  }
  view.focus(site);track(site);
  dialog.scrollTop=0;
 };
 find('[data-clear]').onclick=()=>track(null);
 find('[data-camp]').onclick=()=>{const q=camp();if(q){view.focus(q);track(q)}};
 find('[data-in]').onclick=()=>{view.zoom(1);draw()};
 find('[data-out]').onclick=()=>{view.zoom(-1);draw()};
 find('[data-home]').onclick=()=>{view.focus(p);draw()};
 find('[data-focus]').onclick=()=>{view.focus(activeTarget());draw()};
 find('[data-center]').onclick=()=>track({name:'Trail marker',...view.marker()});
 function coordinates(e){
  const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];
 }
 function select(e){
  const [x,y]=coordinates(e);
  const nearby=[...map.pins,...landmarks(true)].find(q=>{const [a,b]=view.project(q);return Math.hypot(a-x,b-y)<18});
  track(nearby??{name:'Trail marker',...view.marker(x,y)});
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();
  if(gesture.start(e.pointerId,e.clientX,e.clientY)){canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})}
  else canvas.classList.remove('atlas-dragging');
 };
 canvas.onpointermove=e=>{
  const delta=gesture.move(e.pointerId,e.clientX,e.clientY);if(!delta)return;
  const r=canvas.getBoundingClientRect();canvas.classList.add('atlas-dragging');
  view.pan(delta.dx*canvas.width/r.width,delta.dy*canvas.height/r.height);if(delta.zoom)view.zoomAt(delta.zoom,(delta.cx-r.left)*canvas.width/r.width,(delta.cy-r.top)*canvas.height/r.height);redraw();
 };
 canvas.onpointerup=e=>{
  const action=gesture.end(e.pointerId);canvas.classList.remove('atlas-dragging');
  if(action==='tap')select(e);
  else if(action==='drag')draw();
 };
 canvas.onpointercancel=()=>{gesture.cancel();canvas.classList.remove('atlas-dragging')};
 canvas.onlostpointercapture=e=>{gesture.end(e.pointerId);canvas.classList.remove('atlas-dragging')};
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(!e.deltaY)return;const [x,y]=coordinates(e);view.zoomAt(-Math.sign(e.deltaY),x,y);redraw()},{passive:false});
 canvas.onkeydown=e=>{
  const moves={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,80],ArrowDown:[0,-80]};
  if(!moves[e.key]&&e.key!=='Enter')return;
  e.preventDefault();e.stopPropagation();
  if(moves[e.key]){view.pan(...moves[e.key]);draw()}
  else find('[data-center]').click();
 };
 find('form').onsubmit=e=>{
  e.preventDefault();const input=find('input');
  const destination=e.submitter?.value==='target'?map.target:p;
  if(!destination||!map.mark(input.value,destination)){find('[data-alert]').textContent='Use a name and keep up to 12 locations.';return}
  if(trail.target)trail.pause();circuit.pause();input.value='';find('[data-alert]').textContent='';save();render();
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
   if(travel){
    const cavern=caves.enter(p);
    if(cavern){save();onDiscovery(cavern.name,cavern.xp);if(dialog.open)render();}
   }
 }
 function open(fromMenu){
  if(dialog.open)return;
  if(fromMenu)pause.close();else if(isBusy())return;
  back=fromMenu;gesture.cancel();view.focus(p);discover();keys.clear();document.exitPointerLock?.();render();dialog.showModal();dialog.scrollTop=0;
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
  surveyDeposit(name,p){
   if(!survival)return {ok:false,reason:'invalid'};
   const result=deposits.record(name,p);
   if(result.ok&&result.changed){map.track(reconcileSurveyTarget(map.target,deposits));dirty=true;save();if(dialog.open)render()}
   return result;
  },
  changedDeposit(pos,name){
   if(!survival)return false;
   const [x,y,z]=String(pos).split(',').map(Number);
   if(!deposits.invalidate({x,y,z},name))return false;
   map.track(reconcileSurveyTarget(map.target,deposits));dirty=true;
   if(dialog.open)render();return true;
  },
  flush(){if(dirty)save()},
  stats(){return {studies:studies?.total()||0,regions:journal.found.size,sites:sites.count}},
  stopReturn(){circuit.pause();map.track(null);save()},
  death(restored){circuit.pause();if(trail.path.length)trail.pause();if(!restored||!death)death={name:'Last fall',y:Math.round(p.y),x:Math.round(p.x),z:Math.round(p.z)};map.track(death);save();return death},
  update(dt,active=true){
   compass(dt,camera,activeTarget(),look.compass);clock-=dt;if(clock>0||document.body.classList.contains('ugn-title-flow'))return;clock=.2;
   syncCamp();
   if(dialog.open)forecast();
   discover(active&&!dialog.open&&!pause.open);
   if(!dialog.open&&trail.step(p)){dirty=true;if(trail.mode==='arrived')arrivalUntil=performance.now()+4500}
   if(trail.target){
    hud.hidden=false;hud.textContent='Return · '+(trail.index+1)+' left · '+directions(camera,trail.target);return;
   }
   if(circuit.target){
    const reached=circuit.step(p,active&&!dialog.open&&!pause.open);
    if(reached){save();if(reached.complete){notice='Expedition circuit complete · '+circuit.completed+' total';noticeUntil=performance.now()+6500}}
    const next=circuit.target;if(next){hud.hidden=false;hud.textContent='Circuit '+(circuit.index+1)+'/'+circuit.stops.length+' · '+next.name+' · '+directions(camera,next);return}
   }
   const q=map.target;hud.hidden=!q;
   if(!q&&trail.mode==='record'){hud.hidden=false;hud.textContent='Recording trail · '+trail.path.length+'/512'}
   if(!q&&trail.mode==='arrived'&&performance.now()<arrivalUntil){hud.hidden=false;hud.textContent='Back at the start'}
   if(!q&&performance.now()<noticeUntil){hud.hidden=false;hud.textContent=notice}
   if(!q&&active&&hud.hidden&&caves.hint(p)){hud.hidden=false;hud.textContent='Uncharted cavern nearby · Explore this level'}
   if(q)hud.textContent=(q.survey?displayName(q.name)+' · Last seen':q.name)+' · '+directions(camera,q);
  }
 };
}
