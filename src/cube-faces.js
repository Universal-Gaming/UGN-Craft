import {CanvasTexture,NearestFilter,NearestMipmapNearestFilter,SRGBColorSpace} from 'three';

// Fold six material groups into one draw without changing triangle order,
// instance IDs or the normals used by mining and placement.
export function faceGeometry(cube,faces){
 const geometry=cube.clone();
 const {uv}=geometry.attributes;
 for(const {start,count,materialIndex} of geometry.groups){
  const cell=faces[materialIndex];
  const vertices=new Set();
  for(let i=start;i<start+count;i++)vertices.add(geometry.index.getX(i));
  for(const i of vertices){
   // Keep the outer half texel inside each material tile. This avoids sampling
   // adjacent atlas cells at grazing angles or after UV interpolation.
   const inset=v=>(.5+15*v)/16;
   uv.setXY(i,((cell%2)+inset(uv.getX(i)))/2,(1-Math.floor(cell/2)+inset(uv.getY(i)))/2);
  }
 }
 geometry.clearGroups();
 return geometry;
}

export function terrainFaces(cube){
 const shapes=new Map(),cache=new WeakMap();
 return materials=>{
  if(cache.has(materials))return cache.get(materials);
  const tiles=[...new Set(materials)];
  if(tiles.length>4||materials.length!==6||tiles.some(t=>t.map?.image?.width!==16||t.map.image.height!==16))return {geometry:cube,material:materials};
  const faces=materials.map(m=>tiles.indexOf(m)),key=faces.join(',');
  if(!shapes.has(key))shapes.set(key,faceGeometry(cube,faces));
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d');
  for(let i=0;i<4;i++)ctx.drawImage((tiles[i]||tiles[0]).map.image,i%2*16,Math.floor(i/2)*16);
  const material=tiles[0].clone(),map=new CanvasTexture(canvas);
  map.colorSpace=SRGBColorSpace;map.magFilter=NearestFilter;map.minFilter=NearestMipmapNearestFilter;
  material.map=map;
  const result={geometry:shapes.get(key),material};
  cache.set(materials,result);
  return result;
 };
}
