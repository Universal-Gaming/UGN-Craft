import {provisionArt} from './provision-art.js';
import {displayName} from './content-names.js';
import {items,itemCanvas} from './items.js';
import {pickupFeed} from './pickup-feed.js';
import * as THREE from 'three';

export function createDrops(scene,camera,blocks,collect,blockMaterials=[],furniture=()=>null,flora=()=>null){
 const notice=document.createElement('div');notice.id='ugn-pickup-feed';notice.hidden=true;notice.setAttribute('role','status');document.body.append(notice);
 const feed=pickupFeed(),drops=[],arrivals=[],geometry=new THREE.BoxGeometry(.24,.24,.24),materials=new Map(),itemByName=new Map(items.map(item=>[item.name,item])),blockByName=new Map(blocks.map((block,id)=>[block.name,id]));
 const feet=new THREE.Vector3();
 function paint(){
  const rows=feed.entries();notice.hidden=!rows.length;
  notice.replaceChildren(...rows.map(({name,count})=>{const row=document.createElement('span');row.textContent='+'+count+' '+displayName(name);return row}));
 }
 function object(name,color){
  const blockId=blockByName.get(name),provision=provisionArt(name),prop=furniture(name)??(blockId===undefined?null:flora(blockId))??provision;if(prop){const model=new THREE.Mesh(prop.geometry,prop.material);model.scale.setScalar(provision ? .72 : .27);return model;}
  const item=itemByName.get(name);let material=materials.get(name);
  if(!material){
   if(item){const map=new THREE.CanvasTexture(itemCanvas(item));map.colorSpace=THREE.SRGBColorSpace;map.magFilter=THREE.NearestFilter;map.minFilter=THREE.NearestFilter;
    material=new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,alphaTest:.12});
   }else{
    const original=blockMaterials[blockByName.get(name)];
    material=(Array.isArray(original)?original[0]:original)??new THREE.MeshLambertMaterial({color:color??0xffffff});
   }
   materials.set(name,material);
  }
  if(item){const sprite=new THREE.Sprite(material);sprite.scale.set(.44,.44,1);return sprite}
  return new THREE.Mesh(geometry,material);
 }
 function spawn(pos,name,color){
  if(!name)return;const mesh=object(name,color);mesh.position.set(pos[0],pos[1]+.2,pos[2]);scene.add(mesh);drops.push({mesh,name,age:0,y:mesh.position.y});
  // Keep the established safety cap and collection behavior unchanged.
  if(drops.length>128){const old=drops.shift();scene.remove(old.mesh);if(collect(old.name)){feed.record(old.name);paint()}}
 }
 function arrive(mesh){
  arrivals.push({mesh,start:mesh.position.clone(),scale:mesh.scale.clone(),time:0});
  if(arrivals.length>32)scene.remove(arrivals.shift().mesh);
 }
 function update(dt){
  if(!Number.isFinite(dt)||dt<=0)return;
  let changed=feed.advance(dt);feet.copy(camera.position);feet.y-=1;
  for(let i=drops.length-1;i>=0;i--){
   const d=drops[i];d.age+=dt;
   if(d.mesh.isMesh)d.mesh.rotation.y+=dt*2;
   d.mesh.position.y=d.y+Math.sin(d.age*3)*.12;
   if(d.age>.35&&d.mesh.position.distanceToSquared(feet)<6.25){
    if(!collect(d.name))continue;
    // Collection commits exactly once before the purely visual flight.
    drops.splice(i,1);feed.record(d.name);changed=true;arrive(d.mesh);
   }else if(d.age>300){scene.remove(d.mesh);drops.splice(i,1);}
  }
  for(let i=arrivals.length-1;i>=0;i--){
   const a=arrivals[i];a.time+=dt;const t=Math.min(1,a.time/.22);
   a.mesh.position.lerpVectors(a.start,feet,t*t);a.mesh.scale.copy(a.scale).multiplyScalar(Math.max(.1,1-t));
   if(t===1){scene.remove(a.mesh);arrivals.splice(i,1)}
  }
  if(changed)paint();
 }
 return {spawn,update};
}
