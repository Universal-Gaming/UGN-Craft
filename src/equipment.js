import * as THREE from 'three';

// Extrude only the exposed faces of the game's own pixel artwork.
// One indexed geometry per equipped item. Omit internal edges and clear pixels.
export function equipmentGeometry({data,width,height}){
 const vertices=[],colors=[],indices=[];
 const filled=(x,y)=>x>=0&&x<width&&y>=0&&y<height&&data[4*(y*width+x)+3]>127;
 const tint=new THREE.Color();
 const unit=.58/Math.max(width,height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(!filled(x,y))continue;
  const i=(y*width+x)*4;
  tint.setRGB(data[i]/255,data[i+1]/255,data[i+2]/255,THREE.SRGBColorSpace);
  const a=(x-width/2)*unit,b=a+unit,t=(height/2-y)*unit,d=t-unit,z=unit*.8;
  const corners=[[a,d,z],[b,d,z],[b,t,z],[a,t,z],[a,d,-z],[b,d,-z],[b,t,-z],[a,t,-z]];
  function face(light,...four){
   const start=vertices.length/3;
   for(const id of four){
    vertices.push(...corners[id]);colors.push(tint.r*light,tint.g*light,tint.b*light);
   }
   indices.push(start,start+1,start+2,start,start+2,start+3);
  }
  face(1,0,1,2,3);face(.84,5,4,7,6);
  if(!filled(x-1,y))face(.62,4,0,3,7);
  if(!filled(x+1,y))face(.72,1,5,6,2);
  if(!filled(x,y-1))face(1.08,3,2,6,7);
  if(!filled(x,y+1))face(.48,4,5,1,0);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 return geometry;
}
export function handPose(aspect){
 const scale=Math.min(1,Math.max(.34,aspect*.98));
 return {scale,x:Math.min(.55,aspect*.405),y:-.225-.23*scale};
}
