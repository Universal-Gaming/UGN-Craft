import {look} from './look.js';
import * as THREE from 'three';
import {itemCanvas} from './items.js';
import {equipmentGeometry,handPose} from './equipment.js';

export function heldView(camera,materials,inv){
 const layer=new THREE.Scene(),lens=new THREE.PerspectiveCamera();
 const group=new THREE.Group();layer.add(group);
 function part(size,color,position){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshBasicMaterial({color}));
  mesh.position.set(...position);group.add(mesh);return mesh;
 }
 part([.22,.22,.65],0xc79b78,[.14,-.13,.18]);
 const sleeve=part([.24,.24,.32],0x51408c,[.14,-.13,.39]);
 const cube=part([.32,.32,.32],0xffffff,[-.02,.03,-.18]);
 const gear=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({vertexColors:true}));
 gear.position.set(-.025,.085,-.145);gear.rotation.set(.15,.5,.14);
 group.add(gear);gear.visible=false;
 let previous=null,last=-2,swing=0,guard=0,aspect=0,pose;
 function update(dt,moving,blocking){
  const item=inv.selectedItem;
  if(item!==previous){
   previous=item;gear.visible=!!item;
   if(item){
    const pixels=itemCanvas(item).getContext('2d').getImageData(0,0,16,16);
    gear.geometry.dispose();
    gear.geometry=equipmentGeometry(pixels);
   }
  }
  if(last!==inv.selected){
   last=inv.selected;cube.visible=last!==null;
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
  swing=Math.max(0,swing-dt*4);
  const side=look.leftHanded?-1:1;
  guard+=((blocking?1:0)-guard)*(1-Math.exp(-dt*18));
  const wave=Math.sin(swing*Math.PI)*(1-guard);
  const scale=pose.scale*(1+guard*.38);
  group.scale.set(side*scale,scale,scale);
  group.rotation.set(-.25-wave*.75,side*(-.4-wave*.22),side*(.15+wave*.25-guard*.28));
  group.position.set(side*(pose.x*(1-guard*.48)-wave*.09*pose.scale),pose.y+guard*.10+Math.sin(performance.now()*.012)*(moving?.018:.004)-wave*.06,-.85);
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
 return {update,draw,hide(){group.visible=false},tint(color){sleeve.material.color.set(color)},swing(){swing=1}};
}
