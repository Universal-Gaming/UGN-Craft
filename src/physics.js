import {look} from './look.js';
import {safeAxis,canVaultStep} from './footing.js';
import {blockOverlapsPlayer,playerOverlaps,playerSupported,halfStep,EYE,standingSurface} from './player-collision.js';
import {fluidAtPoint} from './fluid-surface.js';
// Swim up to breathe when idle, or intentionally descend with Edge.
export function swimVelocity(keys,headWet){return keys.has('Space')?3:keys.has('ControlLeft')?-3:headWet ? .75 : 0;}
// Swim with the lower body in water. At a shoreline, jump can mantle a
// single low bank if the complete vertical and horizontal sweep is clear.
export const swimmingAt=(world,blocks,p)=>fluidAtPoint(world,blocks,p,-EYE+.05)==='water'||fluidAtPoint(world,blocks,p,-1)==='water';
export function waterExitStep(world,blocks,current,next){
 const feet=current.y-EYE;
 const top=standingSurface(world,blocks,next,feet+.001,feet+1.25);
 if(top===null)return null;
 const raised={...current,y:top+EYE},landing={...next,y:raised.y};
 if(swimmingAt(world,blocks,landing))return null;
 for(let y=current.y+.065;y<raised.y;y+=.065)if(playerOverlaps(world,blocks,{...current,y}))return null;
 if(playerOverlaps(world,blocks,raised)||playerOverlaps(world,blocks,landing))return null;
 for(const dx of [-.25,.25])for(const dz of [-.25,.25]){
  const id=world.get([Math.round(landing.x+dx),Math.round(top-.01),Math.round(landing.z+dz)].join(','));
  if(/Lava|Cactus|Magma|Fire/.test(blocks[id]?.name??''))return null;
 }
 return raised.y;
}
export function playerPhysics(world,camera,keys,inv,blocks=[]){
const survival=new URLSearchParams(location.search).get('mode')==='survival';let flying=!survival,vy=0,grounded=false;
const solid=(x,y,z)=>{const id=world.get([x,y,z].join(','));return id!==undefined&&id!==8&&!blocks[id]?.fluid&&!['button','plate'].includes(blocks[id]?.shape)&&!['Ladder','Scaffolding'].includes(blocks[id]?.name)&&!blocks[id]?.open&&blocks[id]?.shape!=='plant';};
const overlaps=p=>playerOverlaps(world,blocks,p);
const support=p=>playerSupported(world,blocks,p,.12,.24);
const button=document.createElement('button');button.id='ugn-mode-toggle';button.style.cssText='position:fixed;top:12px;right:12px;z-index:6;padding:10px;background:#252844;color:white;border:1px solid #aaa;border-radius:8px';document.body.append(button);
function toggle(){if(inv.opened||survival)return;flying=!flying;vy=0;keys.clear();if(!flying){let tries=0;while(overlaps(camera.position)&&tries++<100)camera.position.y+=.25;}button.textContent=flying?'Mode: Fly':'Mode: Walk';}
button.textContent=survival?'Mode: Survival':'Mode: Fly';button.disabled=survival;button.onclick=toggle;addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&!inv.opened)toggle()});
function axis(name,delta,stepUp=false,swimStep=false){
 const n=Math.max(1,Math.ceil(Math.abs(delta)/.08));
 for(let i=0;i<n;i++){
  const before=camera.position[name],current={x:camera.position.x,y:camera.position.y,z:camera.position.z};
  camera.position[name]+=delta/n;
  if(overlaps(camera.position)){
   const y=swimStep?waterExitStep(world,blocks,current,camera.position):stepUp?halfStep(world,blocks,current,camera.position):null;
   if(y!==null){camera.position.y=y;continue}
   camera.position[name]=before;return false;
  }
 }
 return true;
}
return {reset(){vy=0;grounded=false},step(dt,dx,dz){if(inv.opened||dt<=0)return;if(flying){camera.position.x+=dx;camera.position.z+=dz;if(keys.has('Space'))camera.position.y+=dt*6;if(keys.has('ControlLeft'))camera.position.y-=dt*6;return;}const climb=[-.3,-1.3].some(offset=>['Ladder','Scaffolding'].includes(blocks[world.get([Math.round(camera.position.x),Math.round(camera.position.y+offset),Math.round(camera.position.z)].join(','))]?.name));
if(climb){axis('x',dx);axis('z',dz);vy=keys.has('Space')?4:keys.has('ControlLeft')?-4:-.6;axis('y',vy*dt);grounded=false;return;}
const wet=survival&&swimmingAt(world,blocks,camera.position);if(wet){
 const jumping=keys.has('Space')&&!keys.has('ControlLeft');
 // Move up before testing shoreline clearance. Preserve upward momentum
 // when leaving the fluid, rather than reapplying buoyancy to the dry bank.
 vy=swimVelocity(keys,fluidAtPoint(world,blocks,camera.position)==='water');
 axis('y',vy*dt);
 axis('x',dx*.55,false,jumping);axis('z',dz*.55,false,jumping);
 grounded=!swimmingAt(world,blocks,camera.position)&&support(camera.position);
 if(grounded)vy=0;
 return;
}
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
