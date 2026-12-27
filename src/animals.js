import {wildModel} from './wild-models.js';
import * as THREE from 'three';
export const species=[
 {name:'Cow',color:0x79513a,head:0x51372b,scale:1,loot:['Raw Beef','Leather']},
 {name:'Pig',color:0xe994a5,head:0xf3a8b6,scale:.8,loot:['Raw Pork']},
 {name:'Sheep',color:0xe9e5d9,head:0x77716a,scale:.9,loot:['Raw Mutton','White Wool']},
 {name:'Chicken',color:0xf7f1df,head:0xf7f1df,scale:.45,loot:['Raw Chicken','Feather']}
];
const frontierSpecies=[{name:'Glintback',color:0x497c86,head:0x295963,scale:1.05,loot:['Glint Scale']},{name:'Bristlewing',color:0x9872be,head:0x473d74,scale:.82,loot:['Bristle Plume']}];
export function animals(scene,world,blocks,camera,drop,frontier=false,seed=null){
 const roster=frontier?[...species,...frontierSpecies,...frontierSpecies]:species;
 const mobs=[],geo=new THREE.BoxGeometry(1,1,1),materials=new Map();let timer=0;
 function part(group,color,x,y,z,w,h,d){if(!materials.has(color))materials.set(color,new THREE.MeshLambertMaterial({color}));const mesh=new THREE.Mesh(geo,materials.get(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh}
 function spawn(m){const {x,y,z,baby}=m,spec=roster.find(v=>v.name===m.kind);if(!spec)return wildModel(scene,m,part);const g=new THREE.Group();part(g,spec.color,0,.75,0,.8,.75,1.2);part(g,spec.head,0,1,.75,.58,.6,.55);part(g,spec.name==='Chicken'?0xe8a32e:spec.head,0,.91,1.06,.35,.22,.2);for(const x of [-.18,.18])part(g,0x222222,x,1.12,1.035,.09,.09,.04);const legs=[];if(spec.name==='Chicken'){for(const x of [-.22,.22]){legs.push(part(g,0xd49a32,x,.25,0,.12,.5,.12));part(g,0xd49a32,x,.05,.12,.19,.1,.32);part(g,0xe1dac8,x*2,.75,0,.15,.48,.75);}part(g,0xc33d30,0,1.36,.75,.14,.2,.35);part(g,0xc33d30,0,.75,1.02,.14,.24,.12);}else{for(const x of [-.28,.28])for(const z of [-.4,.4]){legs.push(part(g,spec.head,x,.25,z,.19,.5,.19));part(g,0x40352e,x,.06,z,.21,.12,.21);}for(const x of [-.37,.37])part(g,spec.head,x,1.23,.72,.23,.18,.24);if(spec.name==='Cow'){for(const x of [-.24,.24])part(g,0xe6d6ae,x,1.39,.68,.13,.24,.15);part(g,0xd5b6a2,0,.88,1.06,.43,.24,.18);for(const x of [-.41,.41]){part(g,0xf0e7d6,x,.84,-.23,.04,.38,.42);part(g,0xf0e7d6,x,.65,.32,.04,.26,.28);}}if(spec.name==='Pig'){part(g,0xf8b8bd,0,.92,1.08,.4,.26,.19);for(const x of [-.1,.1])part(g,0x9e5361,x,.93,1.19,.06,.07,.025);part(g,0xe994a5,0,.85,-.69,.12,.12,.25);}if(spec.name==='Sheep'){for(const x of [-.4,.4])for(const z of [-.35,.15])part(g,0xf5f0e5,x,.86,z,.14,.65,.43);part(g,0xf5f0e5,0,1.32,.68,.58,.23,.48);}}if(spec.name==='Glintback'){for(let i=0;i<4;i++){const fin=part(g,0x8ce6dd,0,1.2+i%2*.1,-.4+i*.23,.16,.4,.18);fin.rotation.z=.25;}for(const side of [-1,1]){part(g,0xb7dced,side*.4,.9,.05,.12,.3,.65);part(g,0x95eee9,side*.22,1.4,.8,.12,.35,.15);}}if(spec.name==='Bristlewing'){for(const side of [-1,1]){const wing=part(g,0xc898e9,side*.51,.8,0,.35,.25,.82);wing.rotation.z=side*.27;part(g,0x5c4c95,side*.69,.72,-.2,.19,.14,.66);}for(let i=0;i<3;i++)part(g,0xe5b7f9,0,1.05+i*.11,-.56-i*.11,.16,.15,.4);}g.scale.setScalar(spec.scale*(baby?.5:1));g.position.set(x,y,z);scene.add(g);return {g,legs};}
 return spawn;
}
