import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {heldView} from './held.js';
import {playerPhysics} from './physics.js';
import {inventory} from './inventory.js';
import {makeMaterials} from './textures.js';
import {installTouch} from './touch.js';
import {blocks,generate,exposed} from './world.js';
export function startGame(){
const scene=new THREE.Scene();scene.background=new THREE.Color(0x91c9f2);scene.fog=new THREE.Fog(0x91c9f2,30,85);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,150);camera.position.set(0,17,10);camera.rotation.x=-0.35;camera.rotation.order='YXZ';scene.add(camera);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x6d624c,2));const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(20,40,10);scene.add(sun);
const world=generate();const geometry=new THREE.BoxGeometry(1,1,1);const slab=new THREE.BoxGeometry(1,.5,1).translate(0,-.25,0);const stair=mergeGeometries([slab,new THREE.BoxGeometry(1,.5,.5).translate(0,.25,-.25)]);const materials=makeMaterials(blocks);let meshes=[];let coords=[];
function rebuild(){for(const m of meshes){scene.remove(m);m.dispose();}meshes=[];coords=[];const batches=new Map();for(const [key,type] of world){const p=key.split(',').map(Number);if(exposed(world,...p)){if(!batches.has(type))batches.set(type,[]);batches.get(type).push(p);}}for(const [id,list] of batches){const shape=blocks[id].shape;const mesh=new THREE.InstancedMesh(shape==='slab'?slab:shape==='stairs'?stair:geometry,materials[id],list.length);const matrix=new THREE.Matrix4();list.forEach((p,i)=>mesh.setMatrixAt(i,matrix.makeTranslation(...p)));mesh.computeBoundingSphere();scene.add(mesh);meshes.push(mesh);coords.push(list);}}
rebuild();const keys=new Set();const inv=inventory(blocks,materials,keys);const physics=playerPhysics(world,camera,keys,inv);const held=heldView(camera,materials,inv);addEventListener('keydown',e=>{if(!inv.opened)keys.add(e.code);});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
renderer.domElement.addEventListener('click',()=>{if(!matchMedia('(pointer: coarse)').matches&&!document.pointerLockElement)renderer.domElement.requestPointerLock?.();});
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){camera.rotation.y-=e.movementX*.002;camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x-e.movementY*.002,-1.55,1.55);}});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());const ray=new THREE.Raycaster();const outline=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.005,1.005,1.005)),new THREE.LineBasicMaterial({color:0x222222}));outline.visible=false;scene.add(outline);
function edit(button){if(inv.opened)return;held.swing();camera.updateMatrixWorld();ray.setFromCamera(new THREE.Vector2(0,0),camera);const hit=ray.intersectObjects(meshes)[0];if(!hit||hit.distance>8)return;const p=coords[meshes.indexOf(hit.object)][hit.instanceId];if(button===0)world.delete(p.join(','));else{if(inv.selected===null)return;const n=hit.face.normal;if(!physics.canPlace(p[0]+n.x,p[1]+n.y,p[2]+n.z))return;world.set([p[0]+n.x,p[1]+n.y,p[2]+n.z].join(','),inv.selected);}rebuild();}
renderer.domElement.addEventListener('mousedown',e=>{if(document.pointerLockElement===renderer.domElement&&[0,2].includes(e.button))edit(e.button);});
installTouch(renderer.domElement,camera,keys,edit);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
let last=performance.now();const direction=new THREE.Vector3();const right=new THREE.Vector3();renderer.setAnimationLoop(now=>{const dt=Math.min((now-last)/1000,.05);last=now;const speed=(inv.opened?0:dt)*(keys.has('ShiftLeft')?12:6);camera.getWorldDirection(direction);direction.y=0;direction.normalize();right.crossVectors(direction,camera.up).normalize();const f=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));const a=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));const norm=Math.max(1,Math.hypot(f,a));physics.step(inv.opened?0:dt,(direction.x*f+right.x*a)*speed/norm,(direction.z*f+right.z*a)*speed/norm);camera.updateMatrixWorld();ray.setFromCamera(new THREE.Vector2(0,0),camera);const hit=inv.opened?null:ray.intersectObjects(meshes)[0];outline.visible=!!hit&&hit.distance<=8;if(outline.visible)outline.position.set(...coords[meshes.indexOf(hit.object)][hit.instanceId]);held.update(dt,!!(f||a));renderer.render(scene,camera);});
}
