import * as THREE from 'three';
import {stormCapacity,weatherCount} from './weather-front.js';

// One shared pool, one active draw: angled rain streaks or soft regional
// particles. No per-particle meshes, materials, textures or allocations.
export function weatherVisual(scene,camera){
 const group=new THREE.Group();group.name='UGN regional weather';scene.add(group);
 const positions=new Float32Array(stormCapacity*3),streaks=new Float32Array(stormCapacity*6);
 const pointsGeo=new THREE.BufferGeometry(),lineGeo=new THREE.BufferGeometry();
 const pointAttr=new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage);
 const lineAttr=new THREE.BufferAttribute(streaks,3).setUsage(THREE.DynamicDrawUsage);
 pointsGeo.setAttribute('position',pointAttr);lineGeo.setAttribute('position',lineAttr);
 const pointMat=new THREE.PointsMaterial({size:.1,transparent:true,depthWrite:false});
 const lineMat=new THREE.LineBasicMaterial({transparent:true,depthWrite:false});
 const points=new THREE.Points(pointsGeo,pointMat),lines=new THREE.LineSegments(lineGeo,lineMat);
 points.frustumCulled=lines.frustumCulled=false;
 points.visible=lines.visible=false;group.add(points,lines);
 for(let i=0;i<stormCapacity;i++){
  positions[i*3]=(Math.random()-.5)*22;
  positions[i*3+1]=(Math.random()-.5)*13+1;
  positions[i*3+2]=(Math.random()-.5)*22;
 }
 const last=camera.position.clone();
 function wrap(value,span){return value-span*Math.floor(value/span+.5)}
 return function update(dt,quality,storm,covered,immersed){
  const p=camera.position,count=covered||immersed?0:weatherCount(quality,storm.strength);
  group.position.copy(p);
  const dx=p.x-last.x,dy=p.y-last.y,dz=p.z-last.z;last.copy(p);
  const rain=storm.kind==='rain';
  points.visible=count>0&&!rain;lines.visible=count>0&&rain;
  pointsGeo.setDrawRange(0,points.visible?count:0);
  lineGeo.setDrawRange(0,lines.visible?count*2:0);
  // Keep all pool entries in the local weather volume, including inactive
  // entries that will become visible if intensity or quality increases.
  for(let i=0;i<stormCapacity;i++){
   const k=i*3;
   positions[k]=wrap(positions[k]+dt*storm.drift-dx,22);
   positions[k+1]=wrap(positions[k+1]+dt*storm.fall-dy-1,13)+1;
   positions[k+2]=wrap(positions[k+2]+dt*.32-dz,22);
   if(lines.visible&&i<count){
    const v=i*6,x=positions[k],y=positions[k+1],z=positions[k+2];
    streaks[v]=x;streaks[v+1]=y;streaks[v+2]=z;
    streaks[v+3]=x-storm.drift*.06;streaks[v+4]=y-storm.fall*.06;streaks[v+5]=z-.02;
   }
  }
  if(points.visible){
   pointMat.color.setHex(storm.color);pointMat.size=storm.size;
   pointMat.opacity=.28+.48*storm.strength;pointAttr.needsUpdate=true;
  }
  if(lines.visible){
   lineMat.color.setHex(storm.color);lineMat.opacity=.28+.38*storm.strength;lineAttr.needsUpdate=true;
  }
 };
}
