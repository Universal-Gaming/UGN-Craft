export function playerPhysics(world,camera,keys,inv){
const survival=new URLSearchParams(location.search).get('mode')==='survival';let flying=!survival,vy=0,grounded=false;
const solid=(x,y,z)=>{const id=world.get([x,y,z].join(','));return id!==undefined&&id!==8;};
function overlaps(p){for(let x=Math.floor(p.x-.29+.5);x<=Math.floor(p.x+.29+.5);x++)for(let y=Math.floor(p.y-1.62+.501);y<=Math.floor(p.y+.18+.499);y++)for(let z=Math.floor(p.z-.29+.5);z<=Math.floor(p.z+.29+.5);z++)if(solid(x,y,z))return true;return false;}
const button=document.createElement('button');button.style.cssText='position:fixed;top:12px;right:12px;z-index:6;padding:10px;background:#252844;color:white;border:1px solid #aaa;border-radius:8px';document.body.append(button);
function toggle(){if(inv.opened||survival)return;flying=!flying;vy=0;keys.clear();if(!flying){let tries=0;while(overlaps(camera.position)&&tries++<100)camera.position.y+=.25;}button.textContent=flying?'Mode: Fly':'Mode: Walk';}
button.textContent=survival?'Mode: Survival':'Mode: Fly';button.disabled=survival;button.onclick=toggle;addEventListener('keydown',e=>{if(e.code==='KeyF'&&!e.repeat&&!inv.opened)toggle()});
function axis(name,delta){const n=Math.max(1,Math.ceil(Math.abs(delta)/.08));for(let i=0;i<n;i++){camera.position[name]+=delta/n;if(overlaps(camera.position)){camera.position[name]-=delta/n;return false;}}return true;}
return {step(dt,dx,dz){if(inv.opened)return;if(flying){camera.position.x+=dx;camera.position.z+=dz;if(keys.has('Space'))camera.position.y+=dt*6;if(keys.has('ControlLeft'))camera.position.y-=dt*6;return;}axis('x',dx);axis('z',dz);if(grounded&&keys.has('Space')){vy=7;grounded=false;}vy=Math.max(-22,vy-20*dt);const falling=vy<0;if(!axis('y',vy*dt)){grounded=falling;vy=0;}else grounded=false;if(camera.position.y< -25){camera.position.set(0,17,10);vy=0;}},canPlace(x,y,z){const p=camera.position;return flying||!(Math.abs(p.x-x)<.8&&Math.abs(p.z-z)<.8&&y+.5>p.y-1.62&&y-.5<p.y+.18);}};
}
