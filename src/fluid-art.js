import * as T from 'three';
const tau=Math.PI*2;
const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
// Periodic, integer-stepped wave bands: an original, continuous tile rather
// than repeating individual block outlines. Uses no outside assets.
export function fluidPixels(kind,size=32){
 const rgba=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const a=x/size*tau,b=y/size*tau;
  const wave=Math.sin(a*2+Math.sin(b*2)*.8)+.58*Math.cos(b*3-a)+.31*Math.sin(a*5+b*4);
  const shimmer=Math.cos(b*4+a*3+Math.sin(a-b)*1.4);
  const band=Math.floor((wave+1.9)*2)/2;
  const bright=shimmer>.82?1:0;
  const colors=kind==='water'?[37+band*8+bright*13,101+band*13+bright*16,148+band*14+bright*18]:
   [157+band*23+bright*11,43+band*33+bright*26,15+band*13+bright*12];
  rgba.set([...colors.map(clamp),255],(y*size+x)*4);
 }
 return rgba;
}
function map(kind){
 const tex=new T.DataTexture(fluidPixels(kind),32,32);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestMipmapNearestFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
export function fluidArt(){
 const waterMap=map('water'),lavaMap=map('lava');
 const water=new T.MeshLambertMaterial({map:waterMap,color:0xe3f9ff,transparent:true,opacity:.78,depthWrite:false,side:T.DoubleSide});
 const lava=new T.MeshLambertMaterial({map:lavaMap,emissiveMap:lavaMap,emissive:0xffce76,emissiveIntensity:.75,side:T.DoubleSide});
 let time=0;
 return {water,lava,update(dt){if(!Number.isFinite(dt)||dt<=0)return;time=(time+Math.min(dt,.1))%2000;waterMap.offset.set(time*.019%1,time*.011%1);lavaMap.offset.set(time*.006%1,time*.009%1);}};
}
