import {advancedEnabled} from './construction-protocol.js';
import {facingNames,nextFacing,placementFacing,placementBlockId} from './build-direction.js';
export function mountDirectionControl({blocks,inv,camera,profile,blocked}){
 const ids=new Map(blocks.map((b,i)=>[b.name,i]));
 let lock=null;
 const button=document.createElement('button');
 button.id='ugn-orient';button.type='button';button.hidden=true;
 button.title='Rotate placement (R); cycle back to Auto to follow your view';
 document.body.append(button);
 function update(){
  const turn=placementFacing(blocks[inv.selected],camera.rotation.y,lock,!advancedEnabled(profile));
  button.hidden=turn===null||blocked();
  if(turn===null)return;
  const name=facingNames[turn],mode=lock===null?'Auto':'Locked';
  const label=lock===null?'Auto · '+name[0]:name+' ↻';
  if(button.textContent!==label)button.textContent=label;
  const aria='Placement direction: '+mode+' '+name+'; rotate (R)';
  if(button.getAttribute('aria-label')!==aria)button.setAttribute('aria-label',aria);
 }
 function rotate(){
  if(blocked()||placementFacing(blocks[inv.selected],camera.rotation.y,lock,!advancedEnabled(profile))===null)return;
  lock=nextFacing(lock);update();
 }
 button.onclick=rotate;
 addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'')){rotate();}});
 return {update,resolve:selected=>placementBlockId(blocks,selected,camera.rotation.y,lock,!advancedEnabled(profile),ids)};
}
