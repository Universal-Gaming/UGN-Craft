import {Color} from 'three';
import {climateMap} from './climate.js';
import {roofExposure,caveTarget,caveBlend} from './cave-light.js';
// No added lights, shadow maps or render passes. Reuse current ambient,
// directional light and fog, and blend to their normal values outdoors.
export function caveView(scene,world,blocks,camera,seed){
 const rockFog=new Color(0x172032),rockFill=new Color(0x9dabc5),rockGround=new Color(0x7e6e83);
 const sample=climateMap(seed);let shade=0,target={shade:0,underground:false,depth:0},timer=0,initialized=false,previous='';
 function update(dt,quality,ambient,sun,medium,visibility){
  const p=camera.position;
  const key=[Math.round(p.x),Math.round(p.y),Math.round(p.z)].join(',');
  timer-=dt;
  if(timer<=0||key!==previous){
   previous=key;timer=.25;
   target=caveTarget(roofExposure(world,blocks,p),sample(Math.round(p.x),Math.round(p.z)).h-p.y);
  }
  shade=initialized?caveBlend(shade,target.shade,dt):target.shade;initialized=true;
  // The existing visibility accessibility setting adds a little cave ambient,
  // while held and placed lanterns remain the best way to see nearby blocks.
  const accessible=.18+.14*Math.max(0,Math.min(100,visibility??35))/100;
  ambient.intensity=ambient.intensity*(1-shade)+accessible*shade;
  ambient.color.lerp(rockFill,shade*.47);ambient.groundColor.lerp(rockGround,shade*.50);
  sun.intensity*=1-.97*shade;
  if(!medium){
   scene.background.lerp(rockFog,shade*.9);
   scene.fog.color.copy(scene.background);
   scene.fog.near+=(Math.min(scene.fog.near,5)-scene.fog.near)*shade;
   scene.fog.far+=([22,30,40][quality]-scene.fog.far)*shade;
  }
  return {shade,underground:target.underground,depth:target.depth};
 }
 return update;
}
