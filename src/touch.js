import {joystick} from './touch-motion.js';
import {repeatGuard} from './touch-use.js';
import {turn,look as preferences} from './look.js';
import {applyTouchLayout} from './touch-layout.js';
export function installTouch(canvas,camera,keys,edit,inv){
if(!matchMedia('(pointer: coarse)').matches && !navigator.maxTouchPoints && !/Android|iPhone|iPad/i.test(navigator.userAgent) && !new URLSearchParams(location.search).has('touch'))return;
canvas.style.touchAction='none';
const fit=()=>applyTouchLayout(document.body,preferences,innerWidth,innerHeight);fit();addEventListener('resize',fit);
const hud=document.querySelector('#hud');const sdkStatus=hud.querySelector('#status');sdkStatus.style.cssText='display:block;font-size:10px;line-height:1.25;overflow-wrap:anywhere;margin-top:4px';hud.querySelectorAll('p')[1].textContent='Drag to look • Joystick to move';
const bar=document.querySelector('#hotbar');bar.style.pointerEvents='auto';bar.style.bottom='calc(8px + env(safe-area-inset-bottom))';bar.style.padding='5px';bar.style.display='flex';bar.style.gap='3px';bar.style.maxWidth='calc(98vw - env(safe-area-inset-left) - env(safe-area-inset-right))';bar.style.boxSizing='border-box';bar.style.overflowX='auto';
const pad=document.createElement('div');pad.className='ugn-touch-pad';pad.style.cssText='position:fixed;left:calc(18px + env(safe-area-inset-left));bottom:calc(var(--ugn-touch-bottom,85px) + env(safe-area-inset-bottom));width:var(--ugn-touch-pad,112px);height:var(--ugn-touch-pad,112px);border:2px solid #ffffff88;border-radius:50%;background:#15132d77;touch-action:none;z-index:5';
const knob=document.createElement('div');knob.style.cssText='position:absolute;left:50%;top:50%;width:var(--ugn-touch-knob,40px);height:var(--ugn-touch-knob,40px);transform:translate(-50%,-50%);background:#b8b5efaa;border-radius:50%;pointer-events:none';pad.append(knob);document.body.append(pad);
let pid=null,analog=joystick(0,0,1);
function reset(){
 const prior=pid;if(prior===null&&!analog.forward&&!analog.strafe)return;pid=null;analog=joystick(0,0,1);
 if(prior!==null&&pad.hasPointerCapture(prior))pad.releasePointerCapture(prior);
 pad.classList.remove('sprinting');knob.style.background='#b8b5efaa';knob.style.transform='translate(-50%,-50%)';
}
function move(e){
 const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 analog=joystick(x,y,r.width*38/116,analog.sprint);if(!preferences.autoSprint)analog.sprint=false;pad.classList.toggle('sprinting',analog.sprint);
 knob.style.background=analog.sprint?'#81f3df':'#b8b5efaa';
 knob.style.transform='translate(-50%,-50%) translate('+analog.knobX+'px,'+analog.knobY+'px)';
}
pad.setAttribute('aria-label','Move joystick');pad.setAttribute('role','group');
pad.onpointerdown=e=>{if(pid!==null)return;pid=e.pointerId;pad.setPointerCapture(pid);move(e)};
pad.onpointermove=e=>{if(e.pointerId===pid)move(e)};
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===pid)reset()};
addEventListener('blur',reset);addEventListener('resize',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
let look=null,lx=0,ly=0;canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||look!==null)return;look=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(look);});canvas.addEventListener('pointermove',e=>{if(e.pointerId!==look)return;turn(camera.rotation,e.clientX-lx,e.clientY-ly,'touch');lx=e.clientX;ly=e.clientY;});for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerId===look)look=null;});
let swimming=false,skiffing=false,climbing=false;const syncVertical=[];
const actions=document.createElement('div');actions.className='ugn-touch-actions';actions.style.cssText='position:fixed;right:calc(12px + env(safe-area-inset-right));bottom:calc(var(--ugn-touch-bottom,85px) + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(2,var(--ugn-touch-button,64px));gap:var(--ugn-touch-gap,8px);z-index:5';document.body.append(actions);
for(const [label,key,action] of [['Up','Space'],['Down','ControlLeft'],['Mine',null,()=>edit(0)],['Place',null,()=>edit(2)]]){const b=document.createElement('button');b.textContent=label;b.style.cssText='height:var(--ugn-touch-height,54px);color:white;background:#252844cc;border:1px solid #aaa;border-radius:12px;touch-action:none';actions.append(b);if(key==='Space'){const mode=document.querySelector('#ugn-mode-toggle');if(mode){const sync=()=>{b.style.visibility=skiffing?'hidden':'';b.disabled=skiffing;b.textContent=climbing?'Climb ↑':swimming?'Swim up':mode.textContent.includes('Walk')||mode.textContent.includes('Survival')?'Jump':'Up';b.setAttribute('aria-label',climbing?'Climb up':b.textContent);};syncVertical.push(sync);new MutationObserver(sync).observe(mode,{childList:true,characterData:true,subtree:true});sync();}}if(key==='ControlLeft'){
 const mode=document.querySelector('#ugn-mode-toggle');
 const sync=()=>{b.style.visibility=skiffing?'hidden':'';b.disabled=skiffing;b.textContent=swimming?'Dive':mode?.textContent.includes('Fly')?'Down':'Edge';b.setAttribute('aria-label',b.textContent==='Edge'?'Edge guard or descend':b.textContent)};
 syncVertical.push(sync);if(mode)new MutationObserver(sync).observe(mode,{childList:true,characterData:true,subtree:true});
 sync();
}
let repeatStart=null,repeatInterval=null,activePointer=null,pendingOpen=false;
function stop(){
 clearTimeout(repeatStart);clearInterval(repeatInterval);
 repeatStart=repeatInterval=null;activePointer=null;
 if(key)keys.delete(key);
}
b.onpointerdown=e=>{
 if(activePointer!==null)return;
 e.preventDefault();activePointer=e.pointerId;b.setPointerCapture(e.pointerId);
 if(key){keys.add(key);return}
 const actionLabel=b.textContent;
 // Open dialogs on the completed click, not on pointerdown. Otherwise the
 // release can be retargeted to a destructive button in the new modal.
 pendingOpen=label==='Place'&&actionLabel==='Open';
 if(pendingOpen)return;
 const canRepeat=repeatGuard(inv,label==='Place',actionLabel);
 const repeatPlacement=label==='Place'&&actionLabel==='Place'&&inv.selected!==null;
 const result=action();
 if(!canRepeat||activePointer===null||repeatPlacement&&result!==true)return;
 repeatStart=setTimeout(()=>{
  if(activePointer===null)return;
  repeatInterval=setInterval(()=>{
   if(!canRepeat()||b.textContent!==actionLabel||inv.opened||document.querySelector('dialog[open]')){stop();return}
   if(repeatPlacement){if(edit(2,false,true)!==true)stop();}
   else action();
  },180);
 },350);
};
b.onpointerup=e=>{if(e.pointerId===activePointer)stop()};
b.onpointercancel=b.onlostpointercapture=e=>{
 if(e.pointerId===activePointer){pendingOpen=false;stop()}
};
b.onclick=e=>{
 const open=pendingOpen||e.detail===0;
 pendingOpen=false;
 if(open&&label==='Place'&&b.textContent==='Open')action();
};
addEventListener('blur',()=>{pendingOpen=false;stop()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pendingOpen=false;stop()}});
}
return {get motion(){return analog},reset,updateMedium(wet,mounted=false,grip=false){if(swimming===wet&&skiffing===mounted&&climbing===grip)return;swimming=wet;skiffing=mounted;climbing=grip;for(const sync of syncVertical)sync()}};
}
