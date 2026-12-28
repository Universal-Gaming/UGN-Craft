// Plant movement is cosmetic. Keep the root rigid, limit the tip
// displacement, and share two uniforms across all instanced plant batches.
export const WIND_PERIOD=Math.PI*20;
export function windState(){
 let time=0;
 return {advance(dt,enabled,quality){
  if(Number.isFinite(dt)&&dt>0)time=(time+Math.min(dt,.1))%WIND_PERIOD;
  return {time,strength:enabled?quality===0?.55:1:0};
 }};
}
export function windShift(x,z,height,time,strength=1){
 const rise=Math.max(0,Math.min(1,height+.5));
 const bend=.065*rise*rise*strength*(.68*Math.sin(time*1.6+x*.36+z*.21)+.32*Math.sin(time*.8+x*.13-z*.29));
 return [bend*.8660254,bend*.5];
}
export function trailwinds(){
 const state=windState(),time={value:0},strength={value:0},patched=new WeakSet();
 function patch(material){
  if(!material?.isMeshLambertMaterial||patched.has(material))return;patched.add(material);
  const previous=material.onBeforeCompile.bind(material),key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
   previous(shader,renderer);
   shader.uniforms.ugnWindTime=time;shader.uniforms.ugnWindStrength=strength;
   // Insert BEFORE the previous sky-position transform in begin_vertex.
   // Instanced plants sway; the held and dropped versions stay rigid.
   shader.vertexShader='uniform float ugnWindTime, ugnWindStrength;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    #ifdef USE_INSTANCING
     vec2 cell = instanceMatrix[3].xz;
     float rise = clamp(position.y + 0.5, 0.0, 1.0);
     float bend = 0.065 * rise * rise * ugnWindStrength * (0.68 * sin(ugnWindTime * 1.6 + cell.x * 0.36 + cell.y * 0.21) + 0.32 * sin(ugnWindTime * 0.8 + cell.x * 0.13 - cell.y * 0.29));
     vec2 axis = vec2(0.8660254,0.5);
     transformed.x += bend * dot(instanceMatrix[0].xz, axis);
     transformed.z += bend * dot(instanceMatrix[2].xz, axis);
    #endif`);
  };
  material.customProgramCacheKey=()=>key+'|ugn-trailwinds-v1';material.needsUpdate=true;
 }
 return {patch,update(dt,enabled,quality){const next=state.advance(dt,enabled,quality);time.value=next.time;strength.value=next.strength;return next}};
}
