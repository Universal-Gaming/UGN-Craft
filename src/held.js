import * as THREE from 'three';
export function heldView(camera,materials,inv){
const group=new THREE.Group();camera.add(group);group.position.set(.55,-.48,-.85);group.rotation.set(-.25,-.4,.15);
const arm=new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.65),new THREE.MeshBasicMaterial({color:0xc79b78,depthTest:false}));arm.position.set(.14,-.13,.18);arm.renderOrder=100;group.add(arm);
const sleeve=new THREE.Mesh(new THREE.BoxGeometry(.24,.24,.32),new THREE.MeshBasicMaterial({color:0x51408c,depthTest:false}));sleeve.position.set(.14,-.13,.39);sleeve.renderOrder=101;group.add(sleeve);
const cube=new THREE.Mesh(new THREE.BoxGeometry(.32,.32,.32),new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false}));cube.position.set(-.02,.03,-.18);cube.renderOrder=102;group.add(cube);
let last=-2,swing=0;function update(dt,moving){if(last!==inv.selected){last=inv.selected;cube.visible=last!==null;if(cube.visible){const old=Array.isArray(cube.material)?cube.material:[cube.material];old.forEach(m=>m.dispose());const src=materials[last];const convert=m=>new THREE.MeshBasicMaterial({map:m.map,alphaTest:m.alphaTest,transparent:m.transparent,opacity:m.opacity,depthTest:false,depthWrite:false});cube.material=Array.isArray(src)?src.map(convert):convert(src);}}swing=Math.max(0,swing-dt*4);const wave=Math.sin(swing*Math.PI);group.rotation.x=-.25-wave*.8;group.position.y=-.48+Math.sin(performance.now()*.012)*(moving?.018:.004)-wave*.12;group.visible=!inv.opened;}
return {update,swing(){swing=1}};
}
