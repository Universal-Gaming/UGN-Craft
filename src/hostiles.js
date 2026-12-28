import {shardborn} from './hostile-forms.js';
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
 return shardborn(scene,m);
 }
 return spawn;
}
