import {lightVisible} from './cave-light.js';
import * as THREE from 'three';

const luminous=/^(Torch|Soul Torch|Redstone Torch|Lantern|Soul Lantern|Glowstone|Sea Lantern|Shroomlight|Froglight.*|Magma Block)$/;
function colorOf(block){
 if(block?.light)return block.light;
 if(!luminous.test(block?.name))return null;
 return /Soul|Sea/.test(block.name)?0x75cfff:/Redstone/.test(block.name)?0xff4d32:0xffbd70;
}

export function lighting(scene,world,blocks,camera){
 const emitters=new Map();
 let timer=0,dirty=true,previous=null;
 function changed(key,id){
  if(emitters.delete(key))dirty=true;
  const color=colorOf(blocks[id]);
  if(color==null)return;
  emitters.set(key,{p:new THREE.Vector3(...key.split(',').map(Number)),color});
  dirty=true;
 }
 for(const [key,id] of world)changed(key,id);
 // Reuse the last terrain light for the held block. A constant light count
 // avoids recompiling materials when switching hotbar slots.
 const lights=Array.from({length:6},()=>{
  const light=new THREE.PointLight(0xffbd70,0,11,2);
  scene.add(light);
  return light;
 });
 const hand=lights.at(-1);
 function update(dt,selected){
  const color=colorOf(blocks[selected]);
  if(color!=null){
   hand.position.copy(camera.position);
   hand.position.y-=.25;
   hand.color.setHex(color);
   hand.intensity=10;
  }
  timer+=dt;
  if(!dirty&&timer<.25&&previous===color)return;
  previous=color;timer=0;dirty=false;
  const nearby=[];
  for(const e of emitters.values()){
   const d=e.p.distanceToSquared(camera.position);
   if(d<225)nearby.push({e,d});
  }
  nearby.sort((a,b)=>a.d-b.d);
  const count=color==null?lights.length:lights.length-1;
  const visible=[];
  for(const {e} of nearby.slice(0,24)){if(lightVisible(world,blocks,camera.position,e.p))visible.push(e);if(visible.length>=count)break;}
  for(let i=0;i<count;i++){
   const light=lights[i],e=visible[i];
   light.intensity=e?15:0;
   if(e){
    light.position.copy(e.p);light.position.y+=.2;
    light.color.setHex(e.color);
   }
  }
 }
 return {changed,update};
}
