import {tells} from './threat.js';
import {Group} from 'three';
function joint(root,x,y,z,parts){
 const pivot=new Group();pivot.position.set(x,y,z);root.add(pivot);
 for(const part of parts){part.position.sub(pivot.position);pivot.add(part)}
 return pivot;
}
export function rig(v,m){
 const {g,legs,type}=v,body=v.body||g;
 v.clock=m.id*1.73;v.stride=0;v.walk=0;v.pace=0;v.alert=0;v.motionY=g.position.y;
 g.rotation.y=m.yaw;
 if(v.preRigged)return;
 if(type===undefined){
  v.head=joint(g,0,v.headHeight??.95,.5,g.children.filter(p=>p.position.z>.56&&p.position.y>(v.headHeight?.34:.55)));
  v.wings=m.kind==='Bristlewing'||m.kind==='Chicken'?g.children.filter(p=>Math.abs(p.position.x)>.42&&p.position.y>.6):[];
 }
 if(type===2)v.arms=body.children.filter(p=>Math.abs(p.position.x)>.4);
 v.hips=legs.map(leg=>{
  const {x,y,z}=leg.position;
  const toes=type===undefined?body.children.filter(p=>p.position.y<.13&&p.position.x===x&&Math.abs(p.position.z-z)<.16):[];
  return joint(body,x,y+leg.scale.y*.45,z,[leg,...toes]);
 });
}
export function animate(v,m,dt){
 if(!dt)return;
 const g=v.g,k=1-Math.exp(-14*dt);
 const dx=m.x-g.position.x,dz=m.z-g.position.z;
 g.position.lerp(m,k);
 // Keep the smoothed terrain anchor separate from temporary animation hops.
 v.motionY+=(m.y-v.motionY)*k;g.position.y=v.motionY;
 const delta=m.yaw-g.rotation.y;
 g.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*k;
 v.clock+=dt;
 const distance=Math.hypot(dx,dz)*k;
 const passive=v.type===undefined,flee=passive&&m.flee>0?1:0;
 v.alert+=(flee-v.alert)*k;
 v.stride+=Math.min(distance,.3)*(m.baby?13:8)*(1+.20*v.alert);
 v.walk+=(Math.min(1,distance/dt*1.3)-v.walk)*k;
 const stride=Math.sin(v.stride)*v.walk;
 const tell=m.wind>0?1:0,impact=m.strike>0?Math.sin(Math.PI*Math.min(1,m.strike/.24)):0;
 v.pace+=(tell-v.pace)*k;
 if(v.signal)v.signal.scale.setScalar(1+v.pace*(.34+.14*Math.sin(v.clock*18))+.22*impact);
 if(v.warning){
  v.warning.visible=tell>0;
  if(tell){
   // The attack heading locks before the model finishes turning.
   v.warning.rotation.y=m.yaw-g.rotation.y;
   const charge=1-Math.min(1,m.wind/(tells[m.move]?.seconds||1));
   for(const ring of v.warning.children){
    ring.visible=ring.name===m.move;
    ring.material.opacity=ring.userData.fill?.13+.27*charge:.85;
   }
  }
  v.body.rotation.x=impact*.32-v.pace*.16;
  v.body.rotation.y=m.move==='Sweep'?-v.pace*.24+impact*.46:0;
  v.body.rotation.z=m.move==='Lance'?-v.pace*.11+impact*.14:0;
 }
 g.rotation.x=v.warning?0:impact*.32-v.pace*.23-(m.stun>0?.24:0);
 g.rotation.z=!v.warning&&m.stun>0?Math.sin(m.stun*11)*.16:0;
 v.tails?.forEach((tail,i)=>{tail.rotation.y=Math.sin(v.clock*3)*.38+(v.tails.length===2?(i?.36:-.36):0);tail.rotation.x=.28+.12*Math.cos(v.clock*4)});
 if(m.kind==='Gloam Hare')g.position.y+=Math.abs(stride)*(.045+.045*v.alert);
 if(passive&&v.preRigged&&v.body!==g)v.body.position.y=Math.abs(stride)*(.025+.025*v.alert);
 if(v.head){
  const grazing=passive&&m.graze>0&&!flee,peck=m.kind==='Chicken'?.18*Math.sin(v.clock*11):.04*Math.sin(v.clock*5);
  const pitch=v.type===2?-v.pace*.25+impact*.15:grazing?.92+peck:passive?.10*v.alert+.07*Math.sin(v.clock*2):0;
  v.head.rotation.x+=(pitch-v.head.rotation.x)*k;
  if(passive){const scan=grazing||flee?0:Math.sin(v.clock*.92)*.26*(1-v.walk);v.head.rotation.y+=(scan-v.head.rotation.y)*k;}
 }
 v.wings?.forEach(w=>{
  const flap=(v.walk*.25+v.alert*.48),rest=.09;
  w.rotation.z=Math.sign(w.position.x)*(rest+flap*(.6+.4*Math.sin(v.clock*(7+5*v.alert))));
 });
 v.arms?.forEach(a=>{
  const s=Math.sign(a.position.x);
  a.rotation.x=-v.pace*1.7-impact*.7+stride*s*.32;
  if(v.type===2&&!v.warning){a.rotation.x=-v.pace*(s>0?1.75:1.05)-impact*(s>0?1.0:.65)+stride*s*.34;a.rotation.z=s*(v.pace*.12+impact*.22)}
  if(v.warning){
   // Different readable attack preparations; telegraph and damage timings
   // remain authoritative and unchanged.
   if(m.move==='Burst'){a.rotation.x=-v.pace*.48-impact*.7;a.rotation.z=s*(v.pace*1.12+impact*.34)}
   else if(m.move==='Lance'){a.rotation.x=-v.pace*(s>0?1.56:.62)-impact*.62;a.rotation.z=s*v.pace*.15}
   else if(m.move==='Sweep'){a.rotation.x=-v.pace*.76-impact*.62;a.rotation.z=s*(v.pace*.64+impact*.25)}
   else a.rotation.z=0;
  }
 });
 if(v.type===0){v.body.position.y=Math.sin(v.clock*2.4)*.12+.28*v.pace-.10*impact;v.body.rotation.y+=dt*(.65+v.pace*5)}
 if(v.type===1){v.body.position.y=-v.pace*.13+impact*.13;v.body.rotation.x=-v.pace*.12+impact*.19}
 v.hips.forEach((hip,i)=>{
  const sign=(v.hips.length===4?(i===0||i===3):i%2===0)?1:-1;
  if(v.type===1){hip.rotation.y=sign*(.4*stride+.16*v.pace);hip.rotation.z=sign*(.18*v.walk*Math.cos(v.stride)+v.pace*.16-impact*.10)}
  else hip.rotation.x=sign*(.49+.15*v.alert)*stride;
 });
}
