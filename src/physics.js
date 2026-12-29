import {look} from './look.js';
import {safeAxis,canVaultStep} from './footing.js';
import {blockOverlapsPlayer,playerOverlaps,playerSupported,halfStep} from './player-collision.js';
import {fluidAtPoint} from './fluid-surface.js';
import {climbContact,climbVelocity,climbRise} from './shaft-climb.js';
// Swim up to breathe when idle, or intentionally descend with Edge.
export function swimVelocity(keys,headWet){return keys.has('Space')?3:keys.has('ControlLeft')?-3:headWet ? .75 : 0;}
export function playerPhysics(world,camera,keys,inv,blocks=[]){
const survival=new URLSearchParams(location.search).get('mode')==='survival';let flying=!survival,vy=0,grounded=false;
const solid=(x,y,z)=>{const id=world.get([x,y,z].join(','));return id!==undefined&&id!==8&&!blocks[id]?.fluid&&!['button','plate'].includes(blocks[id]?.shape)&&!['Ladder','Scaffolding'].includes(blocks[id]?.name)&&!blocks[id]?.open&&blocks[id]?.shape!=='plant';};
const overlaps=p=>playerOverlaps(world,blocks,p);
const support=p=>playerSupported(world,blocks,p,.12,.24);
const button=document.createElement('button');button.id='ugn-mode-toggle';button.style.cssText='position:fixed;top:12px;right:12px;z-index:6;padding:10px;background:#252844;color:white;border:1px solid #aaa;border-radius:8px';document.body.append(button);
function toggle(){if(inv.opened||survival)return;flying=!flying;vy=0;keys.clear();if(!flying){let tries=0;while(overlaps(camera.position)&&tries++<100)camera.position.y+=.25;}button.textContent=flying?'Mode: Fly':'Mode: Walk';}
button.textContent=survival?'Mode: Survival':'Mode: Fly';button.disabled=survival;button.onclick=toggle;addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&!inv.opened)toggle()});
function axis(name,delta,stepUp=false){
 const n=Math.max(1,Math.ceil(Math.abs(delta)/.08));
 for(let i=0;i<n;i++){
  const before=camera.position[name],current={x:camera.position.x,y:camera.position.y,z:camera.position.z};
  camera.position[name]+=delta/n;
  if(overlaps(camera.position)){
   const y=stepUp?halfStep(world,blocks,current,camera.position):null;
   if(y!==null){camera.position.y=y;continue}
   camera.position[name]=before;return false;
  }
 }
 return true;
}
const grip=()=>flying?null:climbContact(world,blocks,camera.position);
return {get climbing(){return grip()},reset(){vy=0;grounded=false},step(dt,dx,dz){if(inv.opened||dt<=0)return;if(flying){camera.position.x+=dx;camera.position.z+=dz;if(keys.has('Space'))camera.position.y+=dt*6;if(keys.has('ControlLeft'))camera.position.y-=dt*6;return;}if(grip()){
 // Ladders are centered pass-through climbing cells. Permit an existing
 // half-step onto a ledge, but apply no free vertical acceleration on exit.
 axis('x',dx*.65,true);axis('z',dz*.65,true);vy=0;
 if(grip()){
  const rise=climbVelocity(keys)*dt;
  if(rise>0)axis('y',climbRise(world,blocks,camera.position,rise));
  else if(rise<0)axis('y',rise);
  grounded=false;return;
 }
 // Horizontal motion already ran; gravity/swimming resumes immediately.
 dx=dz=0;grounded=support(camera.position);
}
const wet=survival&&fluidAtPoint(world,blocks,camera.position,-1)==='water';if(wet){axis('x',dx*.55);axis('z',dz*.55);vy=swimVelocity(keys,fluidAtPoint(world,blocks,camera.position)==='water');axis('y',vy*dt);grounded=false;return;}
let hop=false;
const careful=keys.has('ControlLeft')&&grounded&&!keys.has('Space')&&support(camera.position);
if(careful){
 axis('x',safeAxis(camera.position,'x',dx*.34,solid,support));
 axis('z',safeAxis(camera.position,'z',dz*.34,solid,support));
}else{
 const stepUp=grounded&&!keys.has('Space');
 const blockedX=!axis('x',dx,stepUp),blockedZ=!axis('z',dz,stepUp);
 if(look.autoJump&&grounded&&!keys.has('Space')&&!keys.has('ControlLeft')&&(blockedX||blockedZ)){
  hop=canVaultStep(camera.position,dx,dz,solid,overlaps,
   (x,y,z)=>/Lava$|^(Cactus|Magma|Fire)$/.test(blocks[world.get([x,y,z].join(','))]?.name),support);
 }
}
if(grounded&&(hop||keys.has('Space'))){vy=7;grounded=false;}vy=Math.max(-22,vy-20*dt);const falling=vy<0;if(!axis('y',vy*dt)){const impact=falling?Math.max(0,Math.floor((vy*vy)/40-3)):0;grounded=falling;vy=0;if(impact)return impact;}else grounded=false;if(camera.position.y< -25){if(survival)return 20;camera.position.set(0,17,10);vy=0;}},canPlaceShape(x,y,z,id){return flying||!blockOverlapsPlayer(id,blocks[id],x,y,z,camera.position)},canPlace(x,y,z){const p=camera.position;return flying||!(Math.abs(p.x-x)<.8&&Math.abs(p.z-z)<.8&&y+.5>p.y-1.62&&y-.5<p.y+.18);}};
}
