import * as T from 'three';
export function fractureStage(hits,required){
 if(!Number.isFinite(hits)||!Number.isFinite(required)||required<=1||hits<=0||hits>=required)return 0;
 return Math.min(4,Math.max(1,Math.ceil(hits/required*4)));
}
// Deterministic, progressively branching cracks grown out of asymmetric
// centers; each later stage keeps previous lines. All art is original.
export function fracturePaths(stage){
 const lines=[
  [[15,16],[19,10],[17,5],[19,0]],
  [[15,16],[9,13],[5,16],[0,13]],
  [[15,16],[17,21],[12,26],[10,32]],
  [[15,16],[23,19],[26,14],[32,17]],
  [[19,10],[25,7],[29,0]],
  [[9,13],[7,7],[2,3]],
  [[12,26],[6,25],[0,29]],
  [[23,19],[26,25],[32,29]],
  [[17,5],[12,4],[11,0]],
  [[5,16],[4,22],[0,23]],
  [[17,21],[21,26],[19,32]],
  [[26,14],[27,10],[32,7]]
 ];
 return lines.slice(0,[0,3,6,9,12][Math.min(4,Math.max(0,Math.floor(stage)||0))]);
}
function texture(stage){
 const c=document.createElement('canvas');c.width=c.height=32;const ctx=c.getContext('2d');
 function stroke(points,color,offset,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x+offset,y+offset):ctx.moveTo(x+offset,y+offset));ctx.stroke()}
 for(const path of fracturePaths(stage)){stroke(path,'rgba(231,225,245,.6)',1,1);stroke(path,'rgba(27,19,42,.85)',0,stage>2?1.3:1.1)}
 const tex=new T.CanvasTexture(c);tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestMipmapNearestFilter;tex.colorSpace=T.SRGBColorSpace;return tex;
}
export function miningFracture(scene){
 const maps=[null,1,2,3,4].map(n=>n?texture(n):null),mat=new T.MeshBasicMaterial({map:maps[1],transparent:true,depthWrite:false,alphaTest:.05,polygonOffset:true,polygonOffsetFactor:-2});
 const mesh=new T.Mesh(new T.BoxGeometry(1.006,1.006,1.006),mat);mesh.visible=false;mesh.renderOrder=2;scene.add(mesh);
 let stage=0;
 return {hide(){mesh.visible=false},show(pos,hits,required,block){
  const next=fractureStage(hits,required);
  if(!next||!block||block.shape||block.fluid||block.name==='Water'){mesh.visible=false;return}
  if(next!==stage){mat.map=maps[next];stage=next}
  mesh.position.set(...pos);mesh.visible=true;
 }};
}
