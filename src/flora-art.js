import {BoxGeometry,BufferAttribute,BufferGeometry,Color,DoubleSide,MeshLambertMaterial,PlaneGeometry} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {hash} from './frontier.js';

// Deterministic, cell-bounded art only. The block position, collision, harvest,
// crop stage and saved terrain identity never change.
export function floraPose(seed,x,y,z,name,edited=false){
 if(edited||/ Crop$/.test(name))return {yaw:0,width:1,height:1,x:0,z:0,light:1};
 const sample=n=>hash(seed,x+y*19,z-y*11,n);
 const height=(name==='Short Grass'?.66:.82)+(name==='Short Grass'?.34:.18)*sample(761);
 return {yaw:Math.PI*2*sample(762),width:.78+.22*sample(763),height,x:(sample(764)-.5)*.08,z:(sample(765)-.5)*.08,light:.91+.17*sample(766)};
}
export function plantMatrix(array,o,x,y,z,pose){
 const c=Math.cos(pose.yaw)*pose.width,s=Math.sin(pose.yaw)*pose.width;
 array[o]=c;array[o+2]=-s;array[o+5]=pose.height;array[o+8]=s;array[o+10]=c;array[o+12]=x+pose.x;array[o+13]=y-(1-pose.height)/2;array[o+14]=z+pose.z;array[o+15]=1;
}

// Three original, small, angular flower profiles; flat petals remain cheap,
// but unlike crossed sprites they have a real top, stem and leaf silhouette.
const flowerKinds={
 Dandelion:{petals:8,reach:.176,width:.066,rim:.025,center:0xe3a847},
 Poppy:{petals:4,reach:.225,width:.108,rim:.031,center:0x60373f},
 Cornflower:{petals:6,reach:.195,width:.058,rim:.065,center:0x9fbbec}
};
function colored(geometry,color){
 const out=geometry.index?geometry.toNonIndexed():geometry;
 out.deleteAttribute('uv');
 const tint=new Color(color),a=new Float32Array(out.attributes.position.count*3);
 for(let i=0;i<a.length;i+=3){a[i]=tint.r;a[i+1]=tint.g;a[i+2]=tint.b}
 out.setAttribute('color',new BufferAttribute(a,3));return out;
}
function box(color,x,y,z,w,h,d){return colored(new BoxGeometry(w,h,d).translate(x,y,z),color)}
function poly(points,color){
 const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(points.flat()),3));g.computeVertexNormals();return colored(g,color);
}
export function flowerGeometry(name,color){
 const info=flowerKinds[name];if(!info)return null;
 const pieces=[box(0x426c35,0,-.225,0,.043,.55,.043),box(info.center,0,.075,0,.12,.055,.12)];
 for(const d of [-1,1]){
  const root=[0,-.30,0],tip=[d*.185,-.19,.025],front=[d*.09,-.225,.052],rear=[d*.09,-.225,-.054];
  pieces.push(poly([root,front,tip,root,tip,rear],0x6c984d));
 }
 const at=(angle,r,y)=>[Math.cos(angle)*r,y,Math.sin(angle)*r];
 for(let i=0;i<info.petals;i++){
  const a=i*Math.PI*2/info.petals,root=at(a,.038,.07),tip=at(a,info.reach,.09+info.rim);
  const l=at(a-.6,info.width+.09,.079),r=at(a+.6,info.width+.09,.079),middle=at(a,info.reach*.67,.115);
  const tint=new Color(color).multiplyScalar(i%2?.91:1.04),rim=new Color(color).multiplyScalar(i%2?1.16:1.04);
  pieces.push(poly([root,middle,l,root,r,middle],tint),poly([l,middle,tip,middle,r,tip],rim));
 }
 return mergeGeometries(pieces);
}
export function mushroomGeometry(name,color){
 const cap=new Color(color),shadow=cap.clone().multiplyScalar(.65),top=cap.clone().multiplyScalar(1.14);
 const parts=[
  box(0xc0ad91,0,-.32,0,.16,.36,.16),
  box(0xd7c5a9,.022,-.29,-.024,.09,.32,.09),
  box(0x977e67,0,-.14,0,.40,.075,.40),
  box(shadow,0,-.035,0,.49,.13,.49),
  box(cap,0,.06,0,.44,.12,.44),
  box(top,0,.14,0,.32,.045,.32)
 ];
 const fleck=name==='Red Mushroom'?0xe1d5bc:cap.clone().multiplyScalar(.88);
 parts.push(box(fleck,-.077,.169,.048,.057,.015,.071),box(fleck,.09,.126,-.12,.069,.015,.047));
 return mergeGeometries(parts);
}
export function floraArt(blocks,materials,base){
 const radial=mergeGeometries([0,Math.PI/3,2*Math.PI/3].map(a=>new PlaneGeometry(.88,1).rotateY(a)));
 const models=new Map(),material=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
 return id=>{
  if(models.has(id))return models.get(id);
  const b=blocks[id];if(b.shape!=='plant')return null;
  const geometry=flowerGeometry(b.name,b.color)||(/^(Brown|Red) Mushroom$/.test(b.name)?mushroomGeometry(b.name,b.color):null);
  const art=geometry?{geometry,material}:{geometry:/ Crop$/.test(b.name)?base:radial,material:materials[id]};
  models.set(id,art);return art;
 };
}
