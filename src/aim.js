import {useLabel,primaryLabel} from './touch-use.js';
import * as THREE from 'three';
import {arrowGeometry} from './arrow-art.js';
import {rangedDelay} from './ranged.js';

// A short visual streak only. Existing interaction rules still decide damage.
export function aimFeedback(scene,inv,survival){
 const material=new THREE.MeshBasicMaterial({vertexColors:true});
 const bolt=new THREE.Mesh(arrowGeometry(),material);
 scene.add(bolt);bolt.visible=false;
 const start=new THREE.Vector3(),end=new THREE.Vector3();
 const status=document.createElement('div');
 status.id='ugn-quiver';status.hidden=true;
 document.body.append(status);
 const place=document.querySelector('.ugn-touch-actions button:last-child'),mine=document.querySelector('.ugn-touch-actions button:nth-child(3)');
 const cross=document.querySelector('#cross');
 let confirmed=0;
 let elapsed=1,duration=0,lastLabel='Place',lastPrimary='Mine';
 function fire(camera,distance,delay){
  start.set(.22,-.17,-.38).applyMatrix4(camera.matrixWorld);
  end.set(0,0,-distance).applyMatrix4(camera.matrixWorld);
  bolt.position.copy(start);
  bolt.lookAt(end);
  elapsed=0;duration=delay/1000;
 }
 function update(dt,busy,reeling=false,target=null){
  elapsed+=dt;confirmed=Math.max(0,confirmed-dt);
  cross?.classList.toggle('ugn-hit-confirmed',!busy&&confirmed>0);
  bolt.visible=!busy&&elapsed<.14;
  if(bolt.visible)bolt.position.lerpVectors(start,end,elapsed/.14);
  const item=inv.selectedItem,armed=rangedDelay(item?.name)>0;
  const label=useLabel(item,survival,reeling,busy?null:target),primary=primaryLabel(busy?null:target);
  if(mine&&primary!==lastPrimary){mine.textContent=primary;lastPrimary=primary}
  if(place&&label!==lastLabel){place.textContent=label;lastLabel=label}
  status.hidden=!armed||busy;
  if(status.hidden)return;
  const n=inv.stock.get('Arrow')||0;
  const text=survival&&!n?'No arrows':(survival?n+' left · ':'')+(elapsed<duration?'Reloading':'Ready');
  if(status.textContent!==text)status.textContent=text;
 }
 return {fire,update,confirm(){confirmed=.45;cross?.classList.add('ugn-hit-confirmed')}};
}
