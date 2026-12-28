import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Compile immutable, colored cuboids once per species, not once per mob.
// A moving bone has at most one lit mesh and one emissive mesh. Every mob
// gets independent transforms, while geometry/material buffers are shared.
const lit=new T.MeshLambertMaterial({vertexColors:true});
const luminous=new T.MeshBasicMaterial({vertexColors:true});
const color=new T.Color(), rotation=new T.Matrix4();

export function bone(name,pivot,parts,parent='body'){return {name,pivot,parts,parent}}
export function piece(color,x,y,z,w,h,d,rx=0,ry=0,rz=0,glow=false){
 return {color,position:[x,y,z],size:[w,h,d],rotation:[rx,ry,rz],glow};
}
function compile(parts,glow){
 const pieces=[];
 for(const p of parts){
  if(!!p.glow!==glow)continue;
  const shape=new T.BoxGeometry(...p.size);
  rotation.makeRotationFromEuler(new T.Euler(...p.rotation));
  shape.applyMatrix4(rotation);shape.translate(...p.position);
  color.setHex(p.color);
  const colors=new Float32Array(shape.attributes.position.count*3);
  const normals=shape.attributes.normal;
  for(let i=0;i<normals.count;i++){
   const n=glow?1:Math.max(.80,Math.min(1.08,.94+normals.getY(i)*.10+normals.getZ(i)*.035));
   colors.set([color.r*n,color.g*n,color.b*n],3*i);
  }
  shape.setAttribute('color',new T.BufferAttribute(colors,3));shape.clearGroups();
  pieces.push(shape);
 }
 if(!pieces.length)return null;
 const merged=mergeGeometries(pieces,false);
 for(const geo of pieces)geo.dispose();
 if(!merged)throw Error('Creature bone geometry incompatible');
 merged.computeBoundingBox();merged.computeBoundingSphere();return merged;
}
export function compileCreature(definition){
 return {definition,buffers:definition.bones.map(b=>({bone:b,lit:compile(b.parts,false),glow:compile(b.parts,true)}))};
}
export function instantiateCreature(compiled,m){
 const g=new T.Group(),body=new T.Group();g.add(body);
 const joints=new Map([['body',body]]);
 for(const b of compiled.buffers){
  const {bone:bdef}=b;
  const group=bdef.name==='body'?body:new T.Group();
  if(bdef.name!=='body'){
   group.position.set(...bdef.pivot);const parent=joints.get(bdef.parent);
   if(!parent)throw Error('Creature parent missing: '+bdef.parent);
   parent.add(group);joints.set(bdef.name,group);
  }
  if(b.lit)group.add(new T.Mesh(b.lit,lit));
  if(b.glow)group.add(new T.Mesh(b.glow,luminous));
 }
 const {definition:def}=compiled,scale=def.scale??1;
 g.position.set(m.x,m.y,m.z);g.scale.setScalar(scale*(m.baby?.5:1));g.rotation.y=m.yaw;
 const collect=prefix=>[...joints].filter(([name])=>name.startsWith(prefix)).map(([,obj])=>obj);
 return {g,body,type:def.type,preRigged:true,hips:collect('hip-'),arms:collect('arm-'),wings:collect('wing-'),tails:collect('tail-'),head:joints.get('head'),signal:joints.get('signal')};
}
