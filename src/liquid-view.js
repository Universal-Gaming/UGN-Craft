import {Color} from 'three';
// Restore the exact normal quality fog on exiting a liquid. This adds no
// render passes, geometry, texture fetches or save-affecting state.
export function immersionView(scene){
 const waterDay=new Color(0x3b8296),waterNight=new Color(0x203e55),lavaDay=new Color(0xca6128),lavaNight=new Color(0x873c26);
 return (kind,quality,daylight)=>{
  if(kind==='water'||kind==='lava'){
   const water=kind==='water';scene.background.copy(water?waterNight:lavaNight).lerp(water?waterDay:lavaDay,daylight);
   scene.fog.near=water ? .8 : .1;scene.fog.far=water?[14,19,25][quality]:3.2;
  }else{
   scene.fog.near=[18,30,45][quality];scene.fog.far=[42,48,64][quality];
  }
  scene.fog.color.copy(scene.background);
 };
}
const waterLight=new Color(0x75c8d9),waterGround=new Color(0x609ead),lavaLight=new Color(0xffaa69),lavaGround=new Color(0xa64024);
// Color nearby geometry too; distance fog alone cannot tint a wall at arm's length.
// Called after normal lighting each frame, so leaving water restores daylight.
export function immersionLights(kind,ambient,sun){
 if(!kind)return;
 const water=kind==='water';ambient.color.lerp(water?waterLight:lavaLight,.52);
 ambient.groundColor.lerp(water?waterGround:lavaGround,.55);ambient.intensity*=water ? .85 : .72;
 sun.color.lerp(water?waterLight:lavaLight,.45);sun.intensity*=water ? .65 : .35;
}
