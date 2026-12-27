import {tells} from './threat.js';
import * as THREE from 'three';
import {vaults} from './vaults.js';
export function guardianModel(scene,m,v,part){
 const g=new THREE.Group(),body=new THREE.Group(),legs=[],arms=[],tier=vaults.indexOf(v);
 g.add(body);g.position.set(m.x,m.y,m.z);
 const dark=0x242338,metal=[0x397880,0x683f44,0x513777][tier],bright=v.color;
 const box=(...args)=>part(body,...args);
 box(dark,0,1.34,0,1.1,1.1,.78);
 box(metal,0,1.62,0,1.3,.57,.83);
 box(bright,0,1.48,.45,.33,.33,.12,true).rotation.z=Math.PI/4;
 box(dark,0,2.12,0,.74,.6,.67);
 box(bright,0,2.13,.35,.55,.1,.05,true);
 for(const s of [-1,1]){
  legs.push(box(metal,s*.32,.48,0,.37,.96,.51));
  arms.push(box(dark,s*.89,1.26,0,.37,1,.48));
  box(metal,s*.87,1.8,0,.64,.49,.77);
  box(bright,s*.89,1.04,.26,.29,.12,.06,true);
  if(tier===0){
   box(bright,s*.33,2.54,0,.12,.65,.14,true).rotation.z=-s*.47;
   box(metal,s*.99,1.12,.35,.45,1.02,.19).rotation.z=s*.22;
  }else if(tier===1){
   for(let j=0;j<3;j++)box(j===1?bright:metal,s*(.63+.21*j),2.04,-.1,.18,.52+j*.2,.23,j===1).rotation.z=-s*.47;
   box(0x40343c,s*.91,.88,0,.73,.6,.72);
  }else{
   for(let j=0;j<4;j++)box(j%2?bright:metal,s*(.78+j*.24),1.46+j*.18,-.45,.18,1.5-j*.22,.23,j%2===1).rotation.z=-s*.58;
  }
 }
 if(tier===2)for(let i=-2;i<=2;i++)box(bright,i*.23,2.74-.08*Math.abs(i),0,.13,.32,.14,true);
 const warning=new THREE.Group();g.add(warning);
 for(const [name,{range,cos}] of Object.entries(tells)){
  const arc=2*Math.acos(cos);
  for(const fill of [true,false]){
   const ring=new THREE.RingGeometry(fill?0:range-.13,range,48,1,Math.PI*1.5-arc/2,arc);
   const shape=new THREE.Mesh(ring,new THREE.MeshBasicMaterial({color:fill?0xff583b:bright,side:THREE.DoubleSide,transparent:true,depthWrite:false}));
   shape.userData.fill=fill;
   shape.renderOrder=fill?1:2;
   shape.name=name;shape.rotation.x=-Math.PI/2;shape.position.y=.045;warning.add(shape);
  }
 }
 scene.add(g);
 return {g,body,legs,arms,warning,type:3,dispose(){for(const r of warning.children){r.geometry.dispose();r.material.dispose()}}};
}
