import {gestureStyle,gesturePose} from './tool-motion.js';
import {heldTool} from './held-tool.js';
import {look} from './look.js';
import * as THREE from 'three';
import {itemCanvas} from './items.js';
import {equipmentGeometry,handPose} from './equipment.js';

export function heldView(camera,materials,inv,furniture=()=>null,blocks=[]){
 const layer=new THREE.Scene(),lens=new THREE.PerspectiveCamera();
 const group=new THREE.Group();layer.add(group);layer.add(new THREE.HemisphereLight(0xd8eeff,0x6f678e,1.8));const keyLight=new THREE.DirectionalLight(0xffecd9,1.25);keyLight.position.set(-2,4,3);layer.add(keyLight);
 function part(size,color,position){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshLambertMaterial({color}));
  mesh.position.set(...position);group.add(mesh);return mesh;
 }
 part([.22,.22,.38],0xc79b78,[.14,-.13,.045]);
 part([.23,.235,.085],0x37415d,[.14,-.13,.215]);
 part([.11,.025,.072],0x8edace,[.14,-.003,.215]);
 const sleeve=part([.24,.24,1],0x51408c,[0,0,0]);
 layer.add(sleeve);
 const wrist=new THREE.Vector3(),elbow=new THREE.Vector3();
 const cube=part([.32,.32,.32],0xffffff,[-.02,.03,-.18]);
 const propMesh=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial());propMesh.position.copy(cube.position);propMesh.scale.setScalar(.35);propMesh.visible=false;group.add(propMesh);
 const gear=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial({vertexColors:true}));
 gear.position.set(-.025,.085,-.145);gear.rotation.set(.15,.5,.14);
 group.add(gear);gear.visible=false;
 let previous=null,last=-2,gesture=null,elapsed=0,guard=0,aspect=0,pose;
 function update(dt,moving,blocking){
  const item=inv.selectedItem;
  if(item!==previous){
   previous=item;gear.visible=!!item;
   if(item){
    const tool=heldTool(item);
    gear.geometry.dispose();
    gear.geometry=tool??equipmentGeometry(itemCanvas(item).getContext('2d').getImageData(0,0,16,16));
    gear.scale.setScalar(tool?1:.72);
    gear.position.set(tool?-.025:.025,tool ? .085 : .01,-.145);
   }
  }
  if(last!==inv.selected){
   last=inv.selected;const prop=last===null?null:furniture(blocks[last]?.name);propMesh.visible=!!prop;cube.visible=last!==null&&!prop;
   if(prop){propMesh.geometry=prop.geometry;propMesh.material=prop.material;}
   if(cube.visible){
    const old=Array.isArray(cube.material)?cube.material:[cube.material];
    old.forEach(m=>m.dispose());
    const src=materials[last];
    const convert=m=>new THREE.MeshBasicMaterial({map:m.map,alphaTest:m.alphaTest,transparent:m.transparent,opacity:m.opacity});
    cube.material=Array.isArray(src)?src.map(convert):convert(src);
   }
  }
  if(aspect!==camera.aspect){
   aspect=camera.aspect;pose=handPose(aspect);

   lens.aspect=aspect;lens.fov=camera.fov;lens.updateProjectionMatrix();
  }
  if(gesture){elapsed+=dt;if(elapsed>=gesture.duration)gesture=null;}
  const motion=gesture?gesturePose(gesture,elapsed):gesturePose(gestureStyle(null),0);
  const side=look.leftHanded?-1:1;
  guard+=((blocking?1:0)-guard)*(1-Math.exp(-dt*18));
  const free=1-guard;
  const scale=pose.scale*(1+guard*.38);
  group.scale.set(side*scale,scale,scale);
  group.rotation.set(-.25-motion.pitch*free,side*(-.4-motion.yaw*free),side*(.15+motion.roll*free-guard*.28));
  group.position.set(side*(pose.x*(1-guard*.48)-motion.reach*free*pose.scale),pose.y+guard*.10+Math.sin(performance.now()*.012)*(moving?.018:.004)-motion.drop*free,-.85-motion.reach*.20*free);
  // Keep the elbow below the viewport, including full swing on narrow screens.
  wrist.set(.14,-.13,.17).multiply(group.scale).applyQuaternion(group.quaternion).add(group.position);
  elbow.set(side*.53*pose.scale,-.9,-.33);
  sleeve.position.lerpVectors(wrist,elbow,.5);
  sleeve.scale.set(scale,scale,wrist.distanceTo(elbow));
  sleeve.lookAt(wrist);
  group.visible=!inv.opened;
 }
 function draw(renderer){
  if(!group.visible)return;
  const clear=renderer.autoClear;
  try{
   renderer.autoClear=false;renderer.clearDepth();
   renderer.render(layer,lens);
  }finally{renderer.autoClear=clear}
 }
 return {update,draw,hide(){group.visible=false},tint(color){sleeve.material.color.set(color)},swing(action){gesture=gestureStyle(inv.selectedItem?.kind,action);elapsed=0}};
}
