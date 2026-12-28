import * as T from 'three';
import {advanceChips,appendChips,debrisLimit,impactChips} from './mining-feedback.js';
// All cosmetic debris shares one mesh/material; no allocations per chip draw
// and no shadows or physics objects. Keep the pool strictly bounded on mobile.
export function miningDebris(scene){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),debrisLimit);
 mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 const transform=new T.Object3D(),color=new T.Color(),chips=[];
 function paint(){
  mesh.count=chips.length;mesh.visible=chips.length>0;
  for(let i=0;i<chips.length;i++){
   const p=chips[i],size=p.size*(1-.65*Math.pow(p.age/p.life,2));
   transform.position.set(...p.position);transform.rotation.set(p.angle,p.angle*.7,p.angle*.48);
   transform.scale.set(size,size*.82,size);transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);
   color.setHex(p.color).multiplyScalar(p.shade);mesh.setColorAt(i,color);
  }
  if(chips.length){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;}
 }
 return {impact(point,normal,block,broken){appendChips(chips,impactChips(point,normal,block,broken));paint()},update(dt){if(!chips.length)return;advanceChips(chips,dt);paint()}};
}
