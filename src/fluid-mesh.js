import * as T from 'three';
import {fluidFaces} from './fluid-surface.js';
function corners(face,lo,hi){
 const a=-.5,b=.5;
 switch(face){
  case 'top':return [[a,hi,b],[b,hi,b],[b,hi,a],[a,hi,a]];
  case 'bottom':return [[a,lo,a],[b,lo,a],[b,lo,b],[a,lo,b]];
  case 'east':return [[b,lo,b],[b,lo,a],[b,hi,a],[b,hi,b]];
  case 'west':return [[a,lo,a],[a,lo,b],[a,hi,b],[a,hi,a]];
  case 'south':return [[a,lo,b],[b,lo,b],[b,hi,b],[a,hi,b]];
  case 'north':return [[b,lo,a],[a,lo,a],[a,hi,a],[b,hi,a]];
 }
}
const normals={top:[0,1,0],bottom:[0,-1,0],east:[1,0,0],west:[-1,0,0],south:[0,0,1],north:[0,0,-1]};
export function buildFluidMesh(world,blocks,list,material){
 const positions=[],normal=[],uv=[],indices=[],pick=[];
 for(let cell=0;cell<list.length;cell++){
  const [x,y,z]=list[cell];
  for(const {face,low,high} of fluidFaces(world,blocks,x,y,z)){
   const i=positions.length/3,n=normals[face];
   for(const [a,b,c] of corners(face,low,high)){
    positions.push(x+a,y+b,z+c);normal.push(...n);
    // World-space UVs make adjacent cells and adjacent chunks continuous.
    if(n[1])uv.push((x+a)/4,(z+c)/4);
    else uv.push((n[0]?z+c:x+a)/4,(y+b)/4);
   }
   indices.push(i,i+1,i+2,i,i+2,i+3);pick.push(cell,cell);
  }
 }
 if(!indices.length)return null;
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
 geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,material);
 mesh.boundingSphere=geo.boundingSphere;mesh.receiveShadow=true;
 // Preserve the existing block picking contract for the mining/placement code.
 mesh.raycast=function(ray,intersections){
  const start=intersections.length;
  T.Mesh.prototype.raycast.call(this,ray,intersections);
  for(let i=start;i<intersections.length;i++)intersections[i].instanceId=pick[intersections[i].faceIndex];
 };
 mesh.dispose=()=>geo.dispose();
 return mesh;
}
