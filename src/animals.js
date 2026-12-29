import {pastureModel} from './animal-forms.js';
import {homesteadModel} from './homestead-models.js';
import {wildModel} from './wild-models.js';
import * as THREE from 'three';
export const species=[
 {name:'Cow',color:0x79513a,head:0x51372b,scale:1,loot:['Raw Beef','Leather']},
 {name:'Pig',color:0xe994a5,head:0xf3a8b6,scale:.8,loot:['Raw Pork']},
 {name:'Sheep',color:0xe9e5d9,head:0x77716a,scale:.9,loot:['Raw Mutton','White Wool']},
 {name:'Chicken',color:0xf7f1df,head:0xf7f1df,scale:.45,loot:['Raw Chicken','Feather']}
];
export function animals(scene,world,blocks,camera,drop,frontier=false,seed=null){
 const geo=new THREE.BoxGeometry(1,1,1),materials=new Map();
 function part(group,color,x,y,z,w,h,d){if(!materials.has(color))materials.set(color,new THREE.MeshLambertMaterial({color}));const mesh=new THREE.Mesh(geo,materials.get(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh}
 function spawn(m){return homesteadModel(scene,m)||pastureModel(scene,m)||wildModel(scene,m,part)}
 return spawn;
}
