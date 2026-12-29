import {tactics,visible} from './encounters.js';

const attacks={
 Sentinel:{label:'Core pulse',tactic:tactics[0]},
 Skitter:{label:'Lunge',tactic:tactics[1]},
 Strider:{label:'Heavy swing',tactic:tactics[2]},
 'Basalt Lurker':{label:'Scoria lunge',tactic:tactics[3]},
 'Echo Warden':{label:'Resonance strike',tactic:tactics[4]}
};
export const attackName=kind=>Object.hasOwn(attacks,kind)?attacks[kind].label:null;
// Read exactly the ordinary encounter's existing range, heading and
// wind-up. A cue is advisory: player movement, cover and server targeting
// can still prevent a hit. No client-side damage or prediction is added.
export function nearbyWindup(m,p,solid=()=>false){
 const attack=Object.hasOwn(attacks,m.kind)?attacks[m.kind]:null;
 if(!attack||!Number.isFinite(m.wind)||m.wind<=0||![m.x,m.y,m.z,m.yaw,p.x,p.y,p.z].every(Number.isFinite))return null;
 const {tactic:t}=attack,d=Math.hypot(p.x-m.x,p.z-m.z);
 if(!Number.isFinite(d)||Math.abs(p.y-m.y-1)>=1.8||d>t.reach+.75)return null;
 const facing=Math.cos(Math.atan2(p.x-m.x,p.z-m.z)-m.yaw);
 if(facing<=.32||!visible(m,p,solid))return null;
 return {id:m.id,kind:m.kind,label:attack.label,remaining:Math.min(t.tell,m.wind),duration:t.tell,distance:d,inReach:d<=t.reach,x:m.x,z:m.z};
}
export function selectWindup(mobs,p,solid){
 let best=null;
 for(const m of mobs){
  const candidate=nearbyWindup(m,p,solid);
  if(!candidate)continue;
  if(!best||Number(candidate.inReach)>Number(best.inReach)||candidate.inReach===best.inReach&&(candidate.remaining<best.remaining||candidate.remaining===best.remaining&&candidate.distance<best.distance))best=candidate;
 }
 return best;
}
export function threatBearing(p,yaw,m){
 const angle=Math.atan2(m.x-p.x,p.z-m.z)+yaw;
 return ['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)%8+8)%8];
}

export function installHostileWarning(camera,solid){
 const root=document.createElement('div');root.id='ugn-hostile-alert';root.hidden=true;root.dataset.reach='false';
 const text=document.createElement('strong');text.setAttribute('role','status');
 const progress=document.createElement('progress');progress.setAttribute('aria-label','Creature attack wind-up');
 root.append(text,progress);document.body.append(root);
 let timer=0;
 return (dt,mobs,paused=false)=>{
  if(paused){root.hidden=true;timer=0;return}
  timer-=dt;if(timer>0)return;timer=.08;
  const cue=selectWindup(mobs,camera.position,solid);
  if(!cue){root.hidden=true;return}
  const label=threatBearing(camera.position,camera.rotation.y,cue)+' '+cue.kind+' · '+cue.label+(cue.inReach?' — Dodge!':' — Keep back');
  if(text.textContent!==label)text.textContent=label;
  root.dataset.reach=String(cue.inReach);progress.max=cue.duration;progress.value=cue.remaining;root.hidden=false;
 };
}
