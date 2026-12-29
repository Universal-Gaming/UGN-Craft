import {wilds,wildRegion,riftRegions,crownRegions} from './wilds.js';
import * as THREE from 'three';
import {climateMap} from './climate.js';
import {frontierRegion} from './frontier.js';
import {weatherFront,weatherSheltered} from './weather-front.js';
import {weatherVisual} from './weather-visual.js';
// Sky tint, particle color, vertical velocity, lateral drift.
const themes={
 taiga:[0xc8ddff,0xf6ffff,-1.3,.5],desert:[0xffc789,0xffdc95,-.08,1.8],
 jungle:[0x81dbce,0xc5eb7e,.25,.4],savanna:[0xffda91,0xfcd26d,.08,.8],
 'dark forest':[0x618d9a,0xa1ffba,.13,.2],'cherry grove':[0xf3c1dd,0xffaacc,-.58,.6],
 forest:[0x96d4c1,0xd7ff88,.1,.4],plains:[0x9fd9ff,0xfff5c7,.1,.65],
 coast:[0x81e0ef,0xe4ffff,.04,.85],
 'Aurora Highlands':[0xbdb4ff,0xd7baff,.34,.24],'Jade Basin':[0x74d8be,0x98ffce,.2,.3],
 'Ember Reach':[0xffaa77,0xffad50,.53,.78],Glasswake:[0xb9ddff,0xf1ffff,-1.18,.62]
};
for(const w of [...wilds,...riftRegions,...crownRegions])themes[w.name]=[w.sky,w.bloom,w.name==='Mooncap Hollow'?.44:-.32,.56];
export function atmosphere(scene,camera,seed,frontier,wild=false,blocks=[],riftlands=false){
 const sample=climateMap(seed),tint=new THREE.Color(),target=new THREE.Color(),weatherTint=new THREE.Color();
 const weather=weatherVisual(scene,camera);
 const geo=new THREE.BufferGeometry(),data=new Float32Array(3*140);
 const coords=new THREE.BufferAttribute(data,3);geo.setAttribute('position',coords);
 const mat=new THREE.PointsMaterial({size:.055,transparent:true,depthWrite:false});
 const dust=new THREE.Points(geo,mat);dust.frustumCulled=false;scene.add(dust);
 const p=camera.position;
 for(let i=0;i<data.length;i+=3)coords.setXYZ(i/3,p.x+Math.random()*20-10,p.y+Math.random()*10-4,p.z+Math.random()*20-10);
 let x,y,z,name,theme,clock=0,exposed=false;
 return function update(dt,daylight,quality,world,immersed=false,day=0){
  const a=Math.round(p.x),b=Math.round(p.z),height=Math.floor(p.y+.5);
  if(a!==x||b!==z||height!==y||clock<=0){
   x=a;y=height;z=b;clock=.4;
   const c=sample(a,b);
   name=wild?wildRegion(seed,a,b,riftlands).name:frontier?frontierRegion(seed,a,b).name:c.h<=3?'coast':c.biome;
   theme=themes[name];target.setHex(theme[0]);mat.color.setHex(theme[1]);
   exposed=!weatherSheltered(world,blocks,p,c.h);
  }
  clock-=dt;tint.lerp(target,1-Math.exp(-dt*1.4));
  scene.background.lerp(tint,.28*daylight);
  const storm=weatherFront(seed,p.x,p.z,day,name);
  weatherTint.setHex(storm.sky);
  if(!immersed)scene.background.lerp(weatherTint,.32*storm.strength*daylight);
  weather(dt,quality,storm,!exposed,immersed);
  dust.visible=exposed&&!immersed;mat.opacity=(.24+.48*daylight)*(1-.5*storm.strength);
  const count=quality===0?42:quality===1?88:140;geo.setDrawRange(0,count);
  if(exposed)for(let i=0;i<count*3;i+=3){
   data[i]+=dt*theme[3];data[i+1]+=dt*theme[2];data[i+2]+=dt*.12;
   for(let j=0;j<3;j++){
    const middle=j===0?p.x:j===1?p.y+1:p.z,size=j===1?10:20;
    data[i+j]-=size*Math.round((data[i+j]-middle)/size);
   }
  }
  coords.needsUpdate=true;
  return {region:name[0].toUpperCase()+name.slice(1),condition:immersed?'Submerged':storm.label+(!exposed&&storm.strength>=.025?' · Sheltered':'')};
 };
}
