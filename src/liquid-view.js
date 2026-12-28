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
