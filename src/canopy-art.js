import * as THREE from 'three';
import {canopy} from './canopy.js';

// Use one neutral leaf texture per species, retaining the original alpha holes.
// Inventory and hand materials are separate and stay unchanged.
export function canopyArt(seed,world,edits,blocks,materials){
 const cache=new Map(),tint=new THREE.Color();
 function material(id){
  if(cache.has(id))return cache.get(id);
  const src=materials[id],image=src.map.image;
  const canvas=document.createElement('canvas');
  canvas.width=image.width;canvas.height=image.height;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(image,0,0);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),data=pixels.data;
  const base=new THREE.Color();
  let peak=1;
  for(let i=0;i<data.length;i+=4){
   const intensity=Math.max(data[i],data[i+1],data[i+2]);
   if(intensity>peak){
    peak=intensity;
    base.setRGB(data[i]/255,data[i+1]/255,data[i+2]/255,THREE.SRGBColorSpace);
   }
  }
  for(let i=0;i<data.length;i+=4){
   const v=Math.max(data[i],data[i+1],data[i+2])*255/peak;
   data[i]=data[i+1]=data[i+2]=v;
  }
  ctx.putImageData(pixels,0,0);
  const copy=src.clone();
  copy.map=new THREE.CanvasTexture(canvas);
  copy.map.colorSpace=src.map.colorSpace;
  copy.map.magFilter=src.map.magFilter;copy.map.minFilter=src.map.minFilter;
  const entry={material:copy,base};
  cache.set(id,entry);return entry;
 }
 return (mesh,id,list)=>{
  if(!/Leaves$/.test(blocks[id].name)||blocks[id].name==='Cherry Leaves')return;
  const entry=material(id);
  mesh.material=entry.material;
  for(let i=0;i<list.length;i++){
   const [x,y,z]=list[i];
   if(edits.has(x+','+y+','+z))tint.copy(entry.base);
   else{
    const {color,light}=canopy(seed,x,y,z,!world.has(x+','+(y+1)+','+z));
    tint.setHex(color).multiplyScalar(light);
   }
   mesh.setColorAt(i,tint);
  }
 };
}
