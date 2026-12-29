import * as T from 'three';
import {lampParts} from './lamp-forms.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const part=(x,y,z,w,h,d,color)=>({x,y,z,w,h,d,color});
const legs=(y,h,c)=>[-.36,.36].flatMap(x=>[-.36,.36].map(z=>part(x,y,z,.16,h,.16,c)));
const timber=0x775137,frame=0x303f57,trim=0x75c8ca,copper=0xb78952;
export const furnitureParts={
 // Keep the established negative-Z ladder placement plane. Timber rails,
 // inset rungs and turquoise lashings give the original item a readable shape.
 'Ladder':[
  ...[-.34,.34].map(x=>part(x,0,-.43,.09,1,.09,timber)),
  ...[-.33,0,.33].map(y=>part(0,y,-.43,.72,.075,.11,0xbe925b)),
  ...[-.33,0,.33].flatMap(y=>[-.34,.34].map(x=>part(x,y,-.368,.112,.035,.032,trim)))
 ],
 // Open-sided climbing frame, not a solid platform: the pass-through
 // gameplay collision of existing scaffolding remains unchanged.
 'Scaffolding':[
  ...[-.40,.40].flatMap(x=>[-.40,.40].map(z=>part(x,0,z,.10,1,.10,0xa17b49))),
  ...[-.38,0,.38].flatMap(y=>[-.40,.40].flatMap(s=>[
   part(0,y,s,.88,.065,.075,0xc2a36b),part(s,y,0,.075,.065,.88,0xc2a36b)
  ])),
  ...[-.40,.40].flatMap(x=>[-.40,.40].map(z=>part(x,.34,z,.13,.085,.13,trim)))
 ],
 'Red Bed':[
  ...legs(-.40,.2,frame),part(0,-.29,0,.9,.13,.94,frame),
  part(0,-.17,0,.86,.12,.88,0xb88778),part(0,-.075,.12,.86,.13,.62,0xa53f5b),
  part(0,-.025,-.31,.62,.11,.23,0xe6d5b6),
  ...[-.25,.06,.29].map(z=>part(0,-.004,z,.83,.024,.035,0xc16d81)),
  part(0,-.005,.43,.84,.025,.035,0x684069),
  ...[-.43,.43].map(x=>part(x,-.24,0,.045,.09,.9,trim))
 ],
 'Chest':[
  part(0,-.12,0,.94,.67,.94,timber),part(0,.29,0,.94,.15,.94,0x835d42),
  part(0,.208,0,.95,.038,.95,frame),part(0,-.458,0,.95,.08,.95,frame),
  ...[-.34,.34].flatMap(x=>[part(x,-.12,.477,.10,.66,.032,frame),part(x,.36,0,.10,.035,.94,frame)]),
  part(0,.045,.491,.21,.24,.018,copper),part(0,.05,.502,.085,.12,.016,0x243449),
  part(0,.12,.513,.19,.044,.025,trim),part(0,-.01,.513,.19,.044,.025,trim)
 ],
 'Crafting Table':[
  ...legs(-.12,.76,timber),part(0,-.30,0,.82,.12,.82,frame),part(0,-.045,0,.72,.41,.69,timber),part(0,-.03,.356,.54,.26,.026,0x94694a),part(0,-.025,.378,.13,.04,.023,trim),part(0,.29,0,.94,.22,.94,timber),
  part(0,.415,0,.94,.06,.94,0xb18a5e),part(0,.45,0,.63,.025,.63,0x36535d),
  ...[-.23,0,.23].map(x=>part(x,.466,.0,.018,.012,.57,trim)),
  ...[-.23,.23].map(z=>part(0,.466,z,.57,.012,.018,trim)),part(.35,.466,-.34,.14,.014,.14,copper),
  part(0,.15,.47,.70,.075,.032,frame),part(-.20,.11,.49,.10,.10,.018,trim),part(.20,.11,.49,.10,.10,.018,trim)
 ],
 'Furnace':[
  part(0,-.06,0,.96,.88,.94,0x515769),part(0,.43,0,.96,.12,.96,frame),
  part(0,-.455,0,.97,.07,.97,0x353b4a),part(0,.07,.477,.57,.48,.04,0x323b4b),
  part(0,.07,.502,.40,.31,.014,0x141e30),
  part(0,.31,.51,.59,.05,.025,0x999eab),part(0,-.17,.51,.59,.05,.025,0x999eab),
  ...[-.285,.285].map(x=>part(x,.07,.51,.045,.46,.025,0x999eab)),
  part(0,-.29,.49,.52,.12,.028,0x293547),...[-.17,0,.17].map(x=>part(x,-.29,.51,.07,.05,.02,copper)),
  part(0,.495,0,.43,.012,.43,0x262f40)
 ]
};
const propParts={...furnitureParts,...lampParts};
export function furnitureArt(){
 const material=new T.MeshLambertMaterial({vertexColors:true});
 const glowMaterial=new T.MeshLambertMaterial({vertexColors:true});
 glowMaterial.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 coreGlow; varying vec3 vCoreGlow;\n'+shader.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nvCoreGlow = coreGlow;');
  shader.fragmentShader='varying vec3 vCoreGlow;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += vCoreGlow;');
 };
 glowMaterial.customProgramCacheKey=()=> 'ugn-core-glow-v1';
 const models=new Map();
 return name=>{
  if(!Object.hasOwn(propParts,name))return null;
  if(!models.has(name)){
   const lamp=Object.hasOwn(lampParts,name);
   const parts=propParts[name].map(p=>{
    const g=new T.BoxGeometry(p.w,p.h,p.d).translate(p.x,p.y,p.z),col=new T.Color(p.color),rgb=[];
    for(let i=0;i<g.getAttribute('position').count;i++)rgb.push(col.r,col.g,col.b);
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    if(lamp)g.setAttribute('coreGlow',new T.Float32BufferAttribute(rgb.map(v=>v*(p.glow||0)),3));
    return g;
   });
   const geometry=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());
   models.set(name,{geometry,material:lamp?glowMaterial:material});
  }
  return models.get(name);
 };
}
export function furnitureIcon(name){
 if(!Object.hasOwn(propParts,name))return null;
 const c=document.createElement('canvas');c.width=c.height=48;const ctx=c.getContext('2d');
 const zoom=Object.hasOwn(lampParts,name)?1.65:1;
 const project=(x,y,z)=>[24+(x-z)*20*zoom,(zoom>1?17:27)+((x+z)*10-y*25)*zoom];
 const face=(points,color,shade)=>{
  const r=(color>>16)&255,g=(color>>8)&255,b=color&255;
  ctx.fillStyle='rgb('+[r,g,b].map(v=>Math.round(v*shade)).join(',')+')';ctx.beginPath();
  points.forEach((p,i)=>{const [x,y]=project(...p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fill();
 };
 const ordered=propParts[name].slice().sort((a,b)=>a.x+a.z+a.y*.25-b.x-b.z-b.y*.25);
 for(const p of ordered){
  const x=p.x-p.w/2,X=p.x+p.w/2,y=p.y-p.h/2,Y=p.y+p.h/2,z=p.z-p.d/2,Z=p.z+p.d/2;
  face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],p.color,.82);
  face([[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],p.color,.65);
  face([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],p.color,1);
 }
 return c.toDataURL();
}
