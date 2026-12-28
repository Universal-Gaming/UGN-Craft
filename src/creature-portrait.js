import * as T from 'three';
import {animals} from './animals.js';
import {hostiles} from './hostiles.js';

// Render the canonical voxel mesh into a small, cached 2D orthographic
// portrait. No extra WebGL context, image download or copied character art.
const view=new T.Vector3(2.8,1.8,3.5).normalize();
const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),view).normalize();
const up=new T.Vector3().crossVectors(view,right).normalize();
const light=new T.Vector3(-.3,.8,.6).normalize();
const project=p=>[p.dot(right),p.dot(up),p.dot(view)];
function triangles(model){
 model.g.updateMatrixWorld(true);
 const faces=[];
 model.g.traverseVisible(mesh=>{
  if(!mesh.isMesh||!mesh.geometry?.attributes.position)return;
  const g=mesh.geometry,a=g.attributes.position,idx=g.index,colors=g.attributes.color,mat=mesh.material;
  const count=idx?.count??a.count;
  for(let i=0;i+2<count;i+=3){
   const ns=[0,1,2].map(j=>idx?idx.getX(i+j):i+j);
   const pts=ns.map(n=>new T.Vector3().fromBufferAttribute(a,n).applyMatrix4(mesh.matrixWorld));
   const normal=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize();
   if(normal.dot(view)<=1e-5)continue;
   const col=colors?new T.Color().setRGB(colors.getX(ns[0]),colors.getY(ns[0]),colors.getZ(ns[0])):mat.color.clone();
   const shade=mat.isMeshBasicMaterial||mat.emissiveIntensity>.1&&mat.emissive?.getHex()!==0?1:.68+.32*Math.max(0,normal.dot(light));
   col.multiplyScalar(shade);
   const p=pts.map(project);faces.push({points:p,depth:p.reduce((n,v)=>n+v[2],0)/3,color:'#'+col.getHexString()});
  }
 });
 return faces.sort((a,b)=>a.depth-b.depth);
}
export function portraitFaces(kind){
 const scene=new T.Group(),m={kind,x:0,y:0,z:0,yaw:0,baby:false};
 const v=animals(scene)(m)||hostiles(scene)(m);
 if(!v)return [];
 if(v.warning)v.warning.visible=false;
 const faces=triangles(v);v.dispose?.();
 // The temporary factories own their fallback cuboid and materials. The
 // rigged model geometry is intentionally shared with the actual game.
 if(!v.preRigged){const geos=new Set(),mats=new Set();v.g.traverseVisible(o=>{if(o.isMesh){geos.add(o.geometry);mats.add(o.material)}});for(const g of geos)g.dispose();for(const mat of mats)mat.dispose()}
 return faces;
}
export function portraitFactory(){
 const cache=new Map();
 return kind=>{
  if(cache.has(kind))return cache.get(kind);
  const faces=portraitFaces(kind);if(!faces.length)return null;
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const f of faces)for(const [x,y] of f.points){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d'),s=78/Math.max(maxX-minX,maxY-minY),cx=(minX+maxX)/2,cy=(minY+maxY)/2;
  for(const f of faces){ctx.beginPath();f.points.forEach(([x,y],i)=>{const px=48+(x-cx)*s,py=48-(y-cy)*s;i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.closePath();ctx.fillStyle=ctx.strokeStyle=f.color;ctx.lineWidth=.45;ctx.fill();ctx.stroke()}
  const url=canvas.toDataURL();cache.set(kind,url);return url;
 };
}
