import * as THREE from 'three';
import {makeMaterials} from './textures.js';
import {installTouch} from './touch.js';
import {blocks,generate,exposed} from './world.js';
export function startGame(){
const scene=new THREE.Scene();scene.background=new THREE.Color(0x91c9f2);scene.fog=new THREE.Fog(0x91c9f2,30,85);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,150);camera.position.set(0,17,10);camera.rotation.x=-0.35;camera.rotation.order='YXZ';
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x6d624c,2));const sun=new THREE.DirectionalLight(0xffffff,2);sun.position.set(20,40,10);scene.add(sun);
const world=generate();const geometry=new THREE.BoxGeometry(1,1,1);const materials=makeMaterials(blocks);let meshes=[];let coords=[];
function rebuild(){for(const m of meshes){scene.remove(m);m.dispose();}meshes=[];coords=[];for(let id=0;id<blocks.length;id++){const list=[];for(const [key,type] of world){if(type!==id)continue;const p=key.split(',').map(Number);if(exposed(world,...p))list.push(p);}const mesh=new THREE.InstancedMesh(geometry,materials[id],list.length);const matrix=new THREE.Matrix4();list.forEach((p,i)=>mesh.setMatrixAt(i,matrix.makeTranslation(...p)));mesh.computeBoundingSphere();scene.add(mesh);meshes.push(mesh);coords.push(list);}}
rebuild();let selected=0;const hotbar=document.querySelector('#hotbar');function show(){hotbar.replaceChildren(...blocks.map((b,i)=>{const el=document.createElement('button');el.textContent=b.name;el.style.cssText='padding:8px;color:white;background:'+(i===selected?'#6553bc':'#252844')+';border:1px solid #aaa;border-radius:5px';el.onclick=()=>{selected=i;show()};return el;}));}show();
const keys=new Set();addEventListener('keydown',e=>{keys.add(e.code);if(/^Digit[1-9]$/.test(e.code)){selected=Number(e.code.slice(-1))-1;show();}});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
renderer.domElement.addEventListener('click',()=>{if(!matchMedia('(pointer: coarse)').matches&&!document.pointerLockElement)renderer.domElement.requestPointerLock?.();});
addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){camera.rotation.y-=e.movementX*.002;camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x-e.movementY*.002,-1.55,1.55);}});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());const ray=new THREE.Raycaster();
function edit(button){ray.setFromCamera(new THREE.Vector2(0,0),camera);const hit=ray.intersectObjects(meshes)[0];if(!hit||hit.distance>8)return;const p=coords[meshes.indexOf(hit.object)][hit.instanceId];if(button===0)world.delete(p.join(','));else{const n=hit.face.normal;world.set([p[0]+n.x,p[1]+n.y,p[2]+n.z].join(','),selected);}rebuild();}
renderer.domElement.addEventListener('mousedown',e=>{if(document.pointerLockElement===renderer.domElement&&[0,2].includes(e.button))edit(e.button);});
installTouch(renderer.domElement,camera,keys,edit);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
let last=performance.now();const direction=new THREE.Vector3();const right=new THREE.Vector3();renderer.setAnimationLoop(now=>{const dt=Math.min((now-last)/1000,.05);last=now;const speed=dt*(keys.has('ShiftLeft')?12:6);camera.getWorldDirection(direction);direction.y=0;direction.normalize();right.crossVectors(direction,camera.up).normalize();if(keys.has('KeyW'))camera.position.addScaledVector(direction,speed);if(keys.has('KeyS'))camera.position.addScaledVector(direction,-speed);if(keys.has('KeyD'))camera.position.addScaledVector(right,speed);if(keys.has('KeyA'))camera.position.addScaledVector(right,-speed);if(keys.has('Space'))camera.position.y+=speed;if(keys.has('ControlLeft'))camera.position.y-=speed;renderer.render(scene,camera);});
}
