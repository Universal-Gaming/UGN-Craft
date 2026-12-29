import {advance,visible} from './encounters.js';
import {vaults,vaultFor} from './vaults.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function guardianStep(m,players,dt,hurt,solid,ground){
 const v=vaultFor(m),tier=v.tier??vaults.indexOf(v),rage=m.hp<=v.hp/2;
 const inside=p=>p.survival&&Math.max(Math.abs(p.x-v.x),Math.abs(p.z-v.z))<7&&Math.abs(p.y-m.y)<4;
 const targets=players.filter(inside).sort((a,b)=>dist(a,m)-dist(b,m));
 const p=targets[0];
 if(!p){m.wind=0;m.cool=.45;return}
 const angle=Math.atan2(p.x-m.x,p.z-m.z);
 if(m.wind>0){
  m.wind=Math.max(0,m.wind-dt);
  if(!m.wind){
   for(const t of targets){
    if(!visible(m,t,solid))continue;
    const d=dist(t,m),forward=Math.cos(Math.atan2(t.x-m.x,t.z-m.z)-m.yaw);
    const hit=m.move==='Burst'?d<4.2:m.move==='Lance'?d<7&&forward>.91:d<2.9&&forward>.1;
    if(hit)hurt(t,(3+tier)+(rage?1:0));
   }
   m.strike=.24;m.cool=rage?.88:1.4;
  }
  return;
 }
 m.yaw=angle;
 const d=dist(p,m);
 if(m.cool<=0&&visible(m,p,solid)&&(d<2.55||tier===2&&d<6||tier===1&&d<3.5)){
  m.sequence=(m.sequence||0)+1;
  m.move=tier===2&&d>=2.55?'Lance':tier===1&&d>=2.55?'Burst':m.sequence%2?'Sweep':tier===2?'Lance':'Burst';
  m.wind=(m.move==='Sweep'?.78:1.2)*(rage?.82:1);return;
 }
 if(d>1.7&&m.cool<.8)advance(m,dt*(rage?2.6:1.8),(x,z)=>Math.max(Math.abs(v.x-x),Math.abs(v.z-z))<5.9?ground(x,z):null);
}
