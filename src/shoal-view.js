import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {fluidAtPoint} from './fluid-surface.js';
import {shoalLimits,shoalCandidates,swimFish,keepShoal} from './tidewatch.js';

// Original compact voxel fish: two-tone body, eyes, angular dorsal fin and
// split tail. One shared geometry/material and one instanced draw call.
export function shoalGeometry(){
 const parts=[];
 function part(x,y,z,w,h,d,color,angle=0){
  const g=new T.BoxGeometry(w,h,d);if(angle)g.rotateX(angle);g.translate(x,y,z);
  const c=new T.Color(color),colors=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<colors.length;i+=3){colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b}
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g);
 }
 part(0,0,0,.105,.125,.29,0xb8cbd0);
 part(0,.06,-.025,.1,.055,.23,0x658a93);
 part(0,-.055,.025,.08,.025,.22,0xf3e7cf);
 part(0,0,-.18,.045,.065,.09,0x729eaa);
 part(0,.043,-.22,.035,.10,.08,0x9abec9,-.45);
 part(0,-.043,-.22,.035,.10,.08,0x9abec9,.45);
 part(0,.087,-.035,.034,.045,.12,0x7c919e);
 for(const x of [-.056,.056])part(x,.015,.10,.012,.035,.035,0x243844);
 const geometry=mergeGeometries(parts);parts.forEach(g=>g.dispose());return geometry;
}
export function shoalView(scene,world,blocks,camera,random=Math.random){
 const mesh=new T.InstancedMesh(shoalGeometry(),new T.MeshLambertMaterial({vertexColors:true}),shoalLimits.at(-1));
 mesh.name='UGN ambient shoal';mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;scene.add(mesh);
 const fish=[],pose=new T.Object3D(),tint=new T.Color(),tints=[0xcde7ef,0xa8dbd3,0xf1c99b];let scan=1;
 const read=(x,y,z)=>blocks[world.get([x,y,z].join(','))]?.name;
 const at=p=>fluidAtPoint(world,blocks,p)==='water';
 function update(dt,quality,paused=false){
  if(paused)return;
  const cap=shoalLimits[quality]??shoalLimits[0];scan+=dt;
  for(let i=fish.length-1;i>=0;i--)if(!keepShoal(fish[i],camera.position,at))fish.splice(i,1);
  if(fish.length>cap)fish.length=cap;
  if(scan>=.7){
   scan=0;
   for(const p of shoalCandidates(read,at,camera.position,cap-fish.length,fish)){
    fish.push({...p,yaw:random()*Math.PI*2,speed:.48+random()*.35,turn:random()<.5?-1:1,tint:tints[Math.floor(random()*tints.length)],phase:0});
   }
  }
  for(let i=0;i<fish.length;i++){
   const f=fish[i];f.phase+=dt;swimFish(f,dt,at);
   pose.position.set(f.x,f.y,f.z);pose.rotation.set(0,f.yaw+.15*Math.sin(f.phase*9),.035*Math.sin(f.phase*5));pose.updateMatrix();
   mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,tint.set(f.tint));
  }
  mesh.count=fish.length;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
 return {update,get count(){return fish.length}};
}
