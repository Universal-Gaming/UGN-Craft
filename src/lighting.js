import * as THREE from 'three';
export function lighting(scene,world,blocks,camera){
const emitters=new Map();const luminous=/^(Torch|Soul Torch|Redstone Torch|Lantern|Soul Lantern|Glowstone|Sea Lantern|Shroomlight|Froglight.*|Magma Block)$/;
function changed(key,id){emitters.delete(key);if(id!=null&&(blocks[id]?.light||luminous.test(blocks[id]?.name||''))){const p=key.split(',').map(Number);emitters.set(key,{p:new THREE.Vector3(...p),color:blocks[id].light||(/Soul|Sea/.test(blocks[id].name)?0x75cfff:/Redstone/.test(blocks[id].name)?0xff4d32:0xffbd70)});}}
for(const [key,id] of world)if((blocks[id]?.light||luminous.test(blocks[id]?.name||'')))changed(key,id);
const lights=Array.from({length:6},()=>{const l=new THREE.PointLight(0xffbd70,0,11,2);scene.add(l);return l;});
const sun=new THREE.Mesh(new THREE.BoxGeometry(5,5,.1),new THREE.MeshBasicMaterial({color:0xfff1bc,fog:false}));const moon=new THREE.Mesh(new THREE.BoxGeometry(3.5,3.5,.1),new THREE.MeshBasicMaterial({color:0xdce7ff,fog:false}));scene.add(sun,moon);
let timer=1;
return {changed,update(dt,day){const a=day*Math.PI*2;sun.position.copy(camera.position).add(new THREE.Vector3(Math.cos(a)*65,Math.sin(a)*65,-22));moon.position.copy(camera.position).add(new THREE.Vector3(-Math.cos(a)*65,-Math.sin(a)*65,22));sun.quaternion.copy(camera.quaternion);moon.quaternion.copy(camera.quaternion);sun.visible=Math.sin(a)>-.06;moon.visible=Math.sin(a)<.06;timer+=dt;if(timer<.25)return;timer=0;const nearby=[...emitters.values()].map(e=>({e,d:e.p.distanceToSquared(camera.position)})).filter(v=>v.d<225).sort((a,b)=>a.d-b.d);lights.forEach((l,i)=>{const e=nearby[i]?.e;l.intensity=e?15:0;if(e){l.position.copy(e.p);l.position.y+=.2;l.color.setHex(e.color);}});}};
}
