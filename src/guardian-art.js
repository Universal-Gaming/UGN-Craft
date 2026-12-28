import {tells} from './threat.js';
import * as THREE from 'three';
import {forgedGuardian} from './guardian-forms.js';
export function guardianModel(scene,m,v){
 const visual=forgedGuardian(m),{g}=visual,bright=v.color;
 const warning=new THREE.Group();warning.visible=false;g.add(warning);
 for(const [name,{range,cos}] of Object.entries(tells)){
  const arc=2*Math.acos(cos);
  for(const fill of [true,false]){
   const ring=new THREE.RingGeometry(fill?0:range-.13,range,48,1,Math.PI*1.5-arc/2,arc);
   const shape=new THREE.Mesh(ring,new THREE.MeshBasicMaterial({color:fill?0xff583b:bright,side:THREE.DoubleSide,transparent:true,depthWrite:false}));
   shape.userData.fill=fill;
   shape.renderOrder=fill?1:2;
   shape.name=name;shape.rotation.x=-Math.PI/2;shape.position.y=.045;warning.add(shape);
  }
 }
 scene.add(g);
 return {...visual,warning,dispose(){for(const r of warning.children){r.geometry.dispose();r.material.dispose()}}};
}
