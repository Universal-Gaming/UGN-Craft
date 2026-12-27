import * as THREE from 'three';
import {footprint} from './shadow-footprint.js';
import {vaultFor} from './vaults.js';

export function contactShadows(scene,world,blocks,camera){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d');
 const gradient=ctx.createRadialGradient(32,32,0,32,32,32);
 gradient.addColorStop(0,'#10122eef');gradient.addColorStop(.45,'#10122eaa');gradient.addColorStop(1,'#10122e00');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
 const material=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false,vertexColors:true});
 const geometry=new THREE.BufferGeometry(),size=48*9*4,indices=[];
 for(let i=0;i<size;i+=4)indices.push(i,i+1,i+2,i+2,i+1,i+3);
 geometry.setIndex(indices);
 function attribute(name,n){
  const attr=new THREE.BufferAttribute(new Float32Array(size*n),n).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute(name,attr);return attr;
 }
 const pos=attribute('position',3),uv=attribute('uv',2),color=attribute('color',4);
 const mesh=new THREE.Mesh(geometry,material);mesh.frustumCulled=false;
 scene.add(mesh);
 let count=0;
 function emit(a,b,c,d,y,u,v,s,t,alpha){
  if(count>=size)return;
  pos.setXYZ(count,a,y,c);pos.setXYZ(count+1,a,y,d);
  pos.setXYZ(count+2,b,y,c);pos.setXYZ(count+3,b,y,d);
  uv.setXY(count,u,s);uv.setXY(count+1,u,t);uv.setXY(count+2,v,s);uv.setXY(count+3,v,t);
  for(let i=0;i<4;i++)color.setXYZW(count++,1,1,1,alpha);
 }
 return (visuals,light)=>{
  count=0;
  for(const {g,m} of visuals.values()){
   if(g.position.distanceToSquared(camera.position)>24*24)continue;
   footprint(g.position,vaultFor(m)?.85:Math.min(.75,.58*g.scale.x),world,blocks,emit);
  }
  mesh.visible=count>0;
  if(!count)return;
  material.opacity=.22+.32*light;
  geometry.setDrawRange(0,count*1.5);
  for(const attr of [pos,uv,color]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true;
  }
 };
}
