import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// An original UGN silver-tipped field arrow. Its point is at local z=0,
// facing +Z, so the flight endpoint matches the actual picked surface.
export function arrowGeometry(){
 const sections=[
  [.043,.043,.48,0,0,-.31,0xa8794b],
  [.079,.079,.045,0,0,-.11,0x6e809a],
  [.055,.055,.075,0,0,-.041,0xcad9e5],
  [.012,.13,.13,0,0,-.49,0x8ce7da],
  [.13,.012,.13,0,0,-.49,0x8ce7da],
  [.054,.054,.037,0,0,-.57,0x756394],
 ];
 const geoms=sections.map(([w,h,d,x,y,z,c])=>{
  const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);
  const color=new T.Color(c),array=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<array.length;i+=3)array.set([color.r,color.g,color.b],i);
  g.setAttribute('color',new T.BufferAttribute(array,3));g.clearGroups();return g;
 });
 const g=mergeGeometries(geoms,false);for(const part of geoms)part.dispose();g.computeBoundingSphere();return g;
}
