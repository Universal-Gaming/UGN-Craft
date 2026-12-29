import * as THREE from 'three';
import {look} from './look.js';
import {catchBook,fishNames,castAccess,tidecast,waters,fishingHint} from './tidecast.js';
import {occludes} from './encounters.js';
import {fluidAtPoint} from './fluid-surface.js';

export function installTidecast({profile,scene,camera,world,blocks,inv,notice,fx,survival,onCatch}){
 const key=profile.key('ugncraft-tidecast-v1');
 let raw;try{raw=JSON.parse(localStorage.getItem(key))}catch{}
 const book=catchBook(raw);
 const cast=tidecast({book,collect:fish=>inv.collect(fish)});
 const panel=document.createElement('div');
 panel.id='ugn-tidecast';panel.hidden=true;
 const cue=document.createElement('strong'),hint=document.createElement('span'),bar=document.createElement('progress');
 bar.max=1;bar.setAttribute('aria-label','Time remaining to reel');
 cue.setAttribute('role','status');panel.append(cue,hint,bar);document.body.append(panel);
 const journal=document.createElement('details');journal.id='ugn-catch-journal';
 journal.innerHTML='<summary></summary><p>Craft a Fishing Rod from 3 sticks and 2 string. Aim at exposed water with the rod to inspect the habitat. Cast from above water and wait for the bite, then tap Reel or right-click. Shallows favor River Trout; Deepwater favors Silverfin. Stay within range and keep the line clear. Cook your catch in a furnace.</p><div></div><p data-goal></p>';
 const read=(x,y,z)=>blocks[world.get([x,y,z].join(','))]?.name;
 const solid=(x,y,z)=>occludes(blocks[world.get([x,y,z].join(','))]);
 const inspect=point=>castAccess(read,solid,camera.position,point,fluidAtPoint(world,blocks,camera.position)!==null);
 const marker=new THREE.Group();
 const float=new THREE.Mesh(new THREE.BoxGeometry(.15,.18,.15),new THREE.MeshBasicMaterial({color:0xd5b0ff}));
 const cap=new THREE.Mesh(new THREE.BoxGeometry(.12,.07,.12),new THREE.MeshBasicMaterial({color:0x70f4e1}));
 cap.position.y=.1;marker.add(float,cap);scene.add(marker);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.36,.42,24),new THREE.MeshBasicMaterial({color:0x8ef5df,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));
 ring.rotation.x=-Math.PI/2;scene.add(ring);
 const data=new THREE.BufferAttribute(new Float32Array(6),3);
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',data);
 const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:0xc0e3f9,transparent:true,opacity:.85}));
 line.frustumCulled=false;scene.add(line);
 marker.visible=ring.visible=line.visible=false;
 const hand=new THREE.Vector3();
 function drawJournal(){
  const stats=book.snapshot(),list=journal.querySelector('div');list.replaceChildren();
  journal.querySelector('summary').textContent='Tidecast journal · '+book.total+' caught';
  for(const name of [...fishNames,...waters,'Best streak']){
   const row=document.createElement('div');row.className='ugn-catch-stat';
   const n=document.createElement('span'),value=document.createElement('strong');n.textContent=name;value.textContent=stats.fish[name]??stats.waters[name]??stats.best;row.append(n,value);list.append(row);
  }
  journal.querySelector('[data-goal]').textContent=book.complete?'Waterways mastered · both fish and all three water habitats recorded.':'Waterways challenge · land both species and catch a fish in each of the three water habitats.';
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(book.snapshot()))}catch{notice('Catch recorded for this session; journal storage unavailable.')}}
 function lineReason(active){
  if(inv.selectedItem?.name!=='Fishing Rod'||document.hidden)return 'Line cancelled';
  const result=inspect(active.point);
  return result.reason||(result.habitat!==active.habitat?'Water habitat changed · Cast again':'');
 }
 function event(result){
  if(!result)return;
  if(result.type==='bite'){fx.sound('place');}
  if(result.type==='caught'){
   fx.sound('place');
   notice('+1 '+result.fish+' · '+result.habitat+' · Streak '+book.streak);
   if(survival)onCatch?.(2,result.fish);
   save();drawJournal();
  }else if(result.type==='escaped')notice('The fish slipped away. Cast again.');
  else if(result.type==='early')notice('Reeled too soon. Wait for the bite.');
  else if(result.type==='unavailable')notice('Catch could not be collected.');
 }
 function use(point){
  if(cast.active){
   const reason=lineReason(cast.active);if(reason){cast.cancel();notice(reason);return}
   event(cast.reel());return;
  }
  const result=inspect(point);
  if(result.reason){notice(result.reason+'.');return}
  cast.cast(point,result.habitat);fx.sound('place');
 }
 function update(dt,paused){
  const active=cast.active;
  if(active){
   const reason=paused?'Paused':lineReason(active);
   if(reason){cast.cancel();if(!paused&&reason!=='Line cancelled')notice(reason)}
   else event(cast.advance(dt));
  }
  const state=cast.active,show=!!state&&!paused;
  marker.visible=line.visible=ring.visible=show;panel.hidden=!show;
  if(!show)return;
  const [x,y,z]=state.point,bite=state.phase==='bite',elapsed=state.duration-state.remaining;
  marker.position.set(x,y+.57+Math.sin(elapsed*(bite?24:4))*(bite?.12:.035),z);
  float.material.color.setHex(bite?0xffd280:0xd5b0ff);
  ring.position.set(x,y+.515,z);
  ring.scale.setScalar(1+(elapsed%1)*(bite?1.7:.7));
  ring.material.opacity=bite?.95:.35;
  hand.set(look.leftHanded?-.24:.24,-.18,-.55).applyMatrix4(camera.matrixWorld);
  data.setXYZ(0,hand.x,hand.y,hand.z);data.setXYZ(1,marker.position.x,marker.position.y,marker.position.z);data.needsUpdate=true;
  const title=bite?'BITE — REEL NOW':'Tidecast · '+state.habitat;
  const text=bite?'Tap Reel or right-click before the bar empties.':fishingHint(state.habitat)+' · Wait for the bite.';
  if(cue.textContent!==title)cue.textContent=title;
  if(hint.textContent!==text)hint.textContent=text;
  panel.dataset.bite=String(bite);bar.hidden=!bite;bar.value=state.remaining/state.duration;
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cast.cancel()});
 addEventListener('blur',()=>{cast.cancel()});
 drawJournal();
 return {use,update,inspect,stats:()=>book.snapshot(),mount(menu){menu.querySelector('[data-journey]').before(journal)},get reeling(){return !!cast.active}};
}
