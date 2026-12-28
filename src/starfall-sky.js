import * as T from 'three';
import {nightSky} from './night-cycle.js';

export function starfallSky(scene,camera,seed){
 const n=144,geo=new T.BufferGeometry(),tri=[];
 const xyz=new T.BufferAttribute(new Float32Array((n+1)*9),3).setUsage(T.DynamicDrawUsage);
 const rgba=new T.BufferAttribute(new Float32Array((n+1)*12),4);
 geo.setAttribute('position',xyz);geo.setAttribute('color',rgba);
 for(let i=0;i<=n;i++){
  const a=i/n*2*Math.PI,j=i*3;
  const intensity=.32+.11*Math.sin(17*a)+.08*Math.sin(31*a)+.09*Math.cos(9*a);
  rgba.setXYZW(j,.1,.85,.92,0);
  rgba.setXYZW(j+1,.08,.86,.72,intensity);
  rgba.setXYZW(j+2,.48,.12,.98,0);
  if(i<n)for(const k of [j,j+1])tri.push(k,k+1,k+3,k+1,k+4,k+3);
 }
 geo.setIndex(tri);
 const opts={transparent:true,depthWrite:false,fog:false,vertexColors:true,blending:T.AdditiveBlending};
 const ribbon=new T.Mesh(geo,new T.MeshBasicMaterial({...opts,side:T.DoubleSide}));
 ribbon.material.forceSinglePass=true;
 const streaks=new T.BufferGeometry();
 const trails=new T.BufferAttribute(new Float32Array(12*6),3).setUsage(T.DynamicDrawUsage);
 const colors=new T.BufferAttribute(new Float32Array(12*8),4).setUsage(T.DynamicDrawUsage);
 streaks.setAttribute('position',trails);streaks.setAttribute('color',colors);
 const stars=new T.LineSegments(streaks,new T.LineBasicMaterial(opts));
 for(const m of [ribbon,stars]){m.frustumCulled=false;m.visible=false;scene.add(m)}
 return (day,immersed=false)=>{
  if(immersed){ribbon.visible=stars.visible=false;return;}
  const {rise,shower,angle}=nightSky(seed,day);
  ribbon.visible=rise>.002;stars.visible=shower>.01;
  if(!ribbon.visible)return;
  const t=day*480;
  ribbon.material.opacity=rise;
  ribbon.position.copy(camera.position);ribbon.scale.setScalar(camera.far*.7);
  for(let i=0;i<=n;i++){
   const a=i/n*2*Math.PI,b=a+angle;
   const x=Math.cos(b),z=Math.sin(b),j=i*3;
   const h=.28+.09*Math.sin(4*a+t*.17)+.05*Math.sin(7*a-t*.09);
   xyz.setXYZ(j,x,h-.05,z);
   xyz.setXYZ(j+1,x,h,z);
   xyz.setXYZ(j+2,x,h+.23+.08*Math.cos(9*a+t*.21),z);
  }
  xyz.needsUpdate=true;
  if(!stars.visible)return;
  stars.position.copy(camera.position);stars.scale.setScalar(camera.far*.64);
  for(let i=0;i<12;i++){
   const u=(t*.42+i*.61)%1,j=i*2;
   const a=angle+i*2.4+Math.floor(t*.42+i*.61)*.65;
   const x=Math.cos(a),z=Math.sin(a),h=.86-u*.68;
   trails.setXYZ(j,x,h,z);
   trails.setXYZ(j+1,x-z*.08,h+.14,z+x*.08);
   colors.setXYZW(j,.77,1,1,shower*Math.sin(u*Math.PI));
   colors.setXYZW(j+1,.42,.4,1,0);
  }
  trails.needsUpdate=colors.needsUpdate=true;
 };
}
