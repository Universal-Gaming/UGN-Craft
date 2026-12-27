import {vaultFor} from './vaults.js';
import {guardianModel} from './guardian-art.js';
import * as THREE from 'three';
// Original UGN enemy silhouettes: a floating Rift Sentinel, plated Skitter,
// and tall shard-armored Gloom Strider. No borrowed character models.
export function hostiles(scene,world,blocks,camera,drop,damage,frontier=false){
 const mobs=[],geo=new THREE.BoxGeometry(1,1,1),mats=new Map();let timer=0;
 function part(g,c,x,y,z,w,h,d,glow=false){const key=c+':'+glow;if(!mats.has(key))mats.set(key,new THREE.MeshLambertMaterial({color:c,emissive:glow?c:0,emissiveIntensity:glow?.6:0}));const m=new THREE.Mesh(geo,mats.get(key));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m}
 function spawn(m){
 const vault=vaultFor(m);if(vault)return guardianModel(scene,m,vault,part);
 const {x,y,z}=m,type=['Sentinel','Skitter','Strider'].indexOf(m.kind);if(type<0)return;
 const g=new THREE.Group(),legs=[],body=new THREE.Group();g.add(body);
  if(type===0){ // hovering segmented sentinel
   const core=part(body,0x63f2d6,0,1.16,0,.42,.42,.42,true);core.rotation.set(.5,.7,.35);
   for(let j=0;j<4;j++){const t=j*Math.PI/2,p=part(body,0x51416f,Math.cos(t)*.48,1.16,Math.sin(t)*.48,.35,.67,.35);p.rotation.y=t;p.rotation.z=.22;}
   part(body,0xbb99ef,0,1.72,0,.26,.45,.26,true);part(body,0x30284d,0,.55,0,.45,.3,.45);
  }else if(type===1){ // low armored skitter, bright central visor
   part(body,0x543b65,0,.52,0,1,.65,1.35);part(body,0x79528b,0,.91,-.08,.76,.17,1.02);part(body,0x2c283a,0,.52,.78,.65,.36,.42);
   part(body,0xf4af86,0,.56,1.01,.44,.09,.05,true);
   for(const side of [-1,1])for(let j=0;j<3;j++){const l=part(body,0x927299,side*.66,.26,j*.4-.4,.55,.17,.2);l.rotation.z=side*.28;legs.push(l);}
   for(let j=0;j<3;j++)part(body,0xb58edb,0,1.03,j*.34-.4,.12,.22,.17);
  }else{ // a narrow-legged mineral strider
   part(body,0x354c65,0,1.21,0,.47,.64,.45);part(body,0x673d87,0,1.78,0,.52,.48,.47);part(body,0xb7f7f3,0,1.79,.25,.32,.08,.05,true);
   for(const side of [-1,1]){legs.push(part(body,0x524e78,side*.16,.43,0,.16,.86,.19));const arm=part(body,0x8179ae,side*.42,1.12,.06,.18,.58,.22);arm.rotation.z=side*.26;part(body,0x9e98db,side*.31,1.49,.02,.31,.23,.37);}
   part(body,0x8972b9,0,1.15,-.25,.32,.56,.12);
  }
  g.position.set(x,y,z);scene.add(g);return {g,body,legs,type};
 }
 return spawn;
}
