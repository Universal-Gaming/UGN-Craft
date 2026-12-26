import * as THREE from 'three';
export const species=[
 {name:'Cow',color:0x79513a,head:0x51372b,scale:1,loot:['Raw Beef','Leather']},
 {name:'Pig',color:0xe994a5,head:0xf3a8b6,scale:.8,loot:['Raw Pork']},
 {name:'Sheep',color:0xe9e5d9,head:0x77716a,scale:.9,loot:['Raw Mutton','White Wool']},
 {name:'Chicken',color:0xf7f1df,head:0xf7f1df,scale:.45,loot:['Raw Chicken','Feather']}
];
export function animals(scene,world,blocks,camera,drop){
 const mobs=[],geo=new THREE.BoxGeometry(1,1,1),materials=new Map();let timer=0;
 function part(group,color,x,y,z,w,h,d){if(!materials.has(color))materials.set(color,new THREE.MeshLambertMaterial({color}));const mesh=new THREE.Mesh(geo,materials.get(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh}
 function ground(x,z){for(let y=55;y>=-8;y--){const id=world.get([Math.round(x),y,Math.round(z)].join(','));if(id===undefined)continue;if(id===8)return null;if(blocks[id]?.shape)continue;return /Grass|Dirt|Sand|Snow/.test(blocks[id]?.name||'')?y+.5:null}return null}
 function spawn(x,z){const y=ground(x,z);if(y===null)return;const spec=species[Math.floor(Math.random()*species.length)],g=new THREE.Group();part(g,spec.color,0,.75,0,.8,.75,1.2);part(g,spec.head,0,1,.75,.58,.6,.55);part(g,spec.name==='Chicken'?0xe8a32e:spec.head,0,.91,1.06,.35,.22,.2);for(const x of [-.18,.18])part(g,0x222222,x,1.12,1.035,.09,.09,.04);const legs=[];for(const x of [-.28,.28])for(const z of [-.4,.4])legs.push(part(g,spec.head,x,.25,z,.19,.5,.19));g.scale.setScalar(spec.scale);g.position.set(x,y,z);scene.add(g);mobs.push({g,spec,legs,hp:spec.name==='Chicken'?4:10,angle:Math.random()*6.28,phase:0,turn:0})}
 function update(dt){timer+=dt;if(timer>1){timer=0;if(mobs.length<16){const a=Math.random()*6.28,r=8+Math.random()*17;spawn(camera.position.x+Math.cos(a)*r,camera.position.z+Math.sin(a)*r)}}for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if(m.g.position.distanceToSquared(camera.position)>65**2){scene.remove(m.g);mobs.splice(i,1);continue}m.turn-=dt;if(m.turn<=0){m.turn=2+Math.random()*4;m.angle+=Math.random()*2-1}const p=m.g.position,x=p.x+Math.sin(m.angle)*dt*.8,z=p.z+Math.cos(m.angle)*dt*.8,y=ground(x,z);if(y!==null&&Math.abs(y-p.y)<=1){p.set(x,y,z);m.g.rotation.y=m.angle;m.phase+=dt*7;m.legs.forEach((leg,j)=>leg.rotation.x=Math.sin(m.phase+j*Math.PI/2)*.35)}else m.angle+=Math.PI*.5}}
 function attack(ray,maxDistance,damage){let best=null,dist=maxDistance;for(const m of mobs){const hit=ray.intersectObject(m.g,true)[0];if(hit&&hit.distance<dist){best=m;dist=hit.distance}}if(!best)return false;best.hp-=damage;if(best.hp<=0){for(const name of best.spec.loot)drop([best.g.position.x,best.g.position.y,best.g.position.z],name,best.spec.color);scene.remove(best.g);mobs.splice(mobs.indexOf(best),1)}else best.angle+=Math.PI;return true}
 return {update,attack}
}
