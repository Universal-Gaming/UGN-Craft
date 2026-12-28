import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {items} from './items.js';
import {heldTool} from './held-tool.js';

// Original UGN expedition gear. Existing tool heads are preserved; the
// remaining armor, devices and vessels get solid geometry of their own.
const gearItems=new Map(items.filter(i=>['Tools','Combat','Armor'].includes(i.category)&&i.name!=='Milk Bucket').map(i=>[i.name,i]));
const navy=0x34435d,mint=0x91dfd2,brass=0xc8ab72,leather=0x795e4a;
function part(g,c,x=0,y=0,z=0,tone=1){
 const p=g.index?g.toNonIndexed():g;if(p!==g)g.dispose();
 p.deleteAttribute('uv');p.translate(x,y,z);p.clearGroups();
 const tint=new T.Color(c).multiplyScalar(tone),a=new Float32Array(p.attributes.position.count*3);
 for(let i=0;i<a.length;i+=3){a[i]=tint.r;a[i+1]=tint.g;a[i+2]=tint.b}
 p.setAttribute('color',new T.BufferAttribute(a,3));return p;
}
const box=(c,x,y,z,w,h,d,r=0,t=1)=>part(new T.BoxGeometry(w,h,d).rotateZ(r),c,x,y,z,t);
const facet=(c,x,y,z,w,h,d,r=0,t=1)=>part(new T.IcosahedronGeometry(.5,0).scale(w,h,d).rotateZ(r),c,x,y,z,t);
const disc=(c,x,y,z,r,h,t=1)=>part(new T.CylinderGeometry(r,r,h,8).rotateX(Math.PI/2),c,x,y,z,t);
const cylinder=(c,x,y,z,top,bottom,h,t=1)=>part(new T.CylinderGeometry(top,bottom,h,8),c,x,y,z,t);
const ring=(c,x,y,z,r,tube,tilt=0)=>part(new T.TorusGeometry(r,tube,4,8).rotateX(tilt),c,x,y,z);
const finish=g=>{g.computeBoundingBox();g.computeBoundingSphere();return g;};
function newGearGeometry(item){
 const p=[],c=item.color,add=(...args)=>p.push(box(...args)),slot=item.kind,name=item.name;
 const edge=new T.Color(c).lerp(new T.Color(0xe5f1ee),.34).getHex(),shadow=new T.Color(c).multiplyScalar(.63).getHex();
 if(slot==='Helmet'){
  add(shadow,0,.12,-.04,.45,.26,.34);add(c,0,.26,-.025,.34,.08,.31);add(edge,0,.17,.137,.42,.06,.065);
  for(const s of [-1,1]){
   add(c,s*.185,.015,.015,.105,.30,.31,-s*.09);add(edge,s*.18,.085,.17,.09,.15,.05);add(navy,s*.16,-.055,.09,.085,.13,.20);
  }
  add(navy,0,.04,.145,.27,.095,.066);add(mint,0,.065,.183,.16,.025,.022);add(brass,0,.255,.145,.07,.04,.025);
 }else if(slot==='Chestplate'){
  add(navy,0,-.045,0,.34,.40,.22);add(c,0,.09,.115,.34,.24,.14);add(shadow,0,.025,-.10,.34,.36,.096);
  for(const s of [-1,1]){
   add(c,s*.21,.145,0,.16,.22,.27,s*.15);add(edge,s*.225,.23,.01,.14,.06,.25,s*.13);
   add(edge,s*.118,.072,.20,.075,.20,.03,s*.28);add(shadow,s*.14,-.14,.04,.115,.16,.23);
  }
  add(mint,0,.09,.207,.065,.12,.025);add(brass,0,-.14,.177,.20,.05,.04);add(navy,0,-.235,0,.36,.058,.23);
 }else if(slot==='Leggings'){
  add(navy,0,.18,0,.39,.10,.24);add(c,0,.105,0,.36,.11,.24);add(brass,0,.18,.13,.115,.06,.035);
  for(const s of [-1,1]){
   add(shadow,s*.10,-.075,0,.17,.34,.20);add(c,s*.10,-.02,.10,.16,.25,.10,-s*.055);
   add(edge,s*.10,-.115,.168,.15,.09,.035);add(mint,s*.10,-.045,.167,.05,.055,.022);
  }
 }else if(slot==='Boots'){
  for(const s of [-1,1]){
   add(navy,s*.115,-.17,.05,.195,.09,.34);add(c,s*.115,-.035,.02,.18,.22,.27);
   add(edge,s*.115,-.09,.17,.17,.10,.10);add(shadow,s*.115,.095,-.025,.18,.075,.20);
   add(brass,s*.115,.045,.12,.165,.045,.05);add(mint,s*.115,-.095,.23,.08,.025,.017);
  }
 }else if(name==='Shears'){
  for(const s of [-1,1]){
   p.push(ring(navy,s*.10,-.15,0,.084,.026));add(c,s*.065,.072,0,.075,.29,.067,s*.34);
   add(edge,s*.12,.20,.015,.043,.13,.064,s*.34);
  }
  p.push(disc(brass,0,-.025,.045,.055,.055));
 }else if(name==='Flint and Steel'){
  p.push(ring(c,-.06,0,0,.17,.055));p.push(facet(0x526074,.135,-.09,.035,.22,.31,.20,.30));
  add(brass,-.065,.15,.04,.15,.05,.04,.10);add(mint,.09,.075,.13,.06,.09,.025,-.37);
 }else if(name==='Compass'||name==='Clock'){
  const clock=name==='Clock';
  p.push(disc(navy,0,0,0,.255,.10),disc(clock?0x657d99:0x253d58,0,0,.062,.205,.06),ring(brass,0,0,.089,.225,.027),disc(0xe4d7ae,0,0,.101,.034,.027));
  for(const [x,y] of [[0,.15],[0,-.15],[.15,0],[-.15,0]])add(0xd1e2ed,x,y,.103,x===0?.025:.045,x===0?.045:.025,.017);
  add(clock?0xf8d386:0xec9e93,0,.065,.12,.045,.16,.025,-.44);add(mint,0,-.055,.12,.028,.115,.026,-.44);
 }else if(slot==='bucket'){
  p.push(cylinder(navy,0,-.16,0,.18,.18,.07));
  for(let i=0;i<8;i++){const a=i*Math.PI/4,geo=new T.BoxGeometry(.15,.29,.04).rotateY(a);p.push(part(geo,c,Math.sin(a)*.19,-.02,Math.cos(a)*.19,i%2?.75:1));}
  p.push(ring(edge,0,.145,0,.196,.026,Math.PI/2));
  if(name!=='Bucket')p.push(cylinder(name==='Water Bucket'?0x69b8df:0xef9b46,0,.095,0,.166,.166,.033));
  for(const s of [-1,1]){add(brass,s*.19,.205,0,.035,.135,.035,-s*.28);add(navy,s*.16,.02,.13,.068,.075,.03);}
  add(brass,0,.29,0,.28,.038,.04);add(mint,0,-.08,.218,.10,.05,.02);
 }else if(name==='Map'){
  add(0xdccba7,0,0,0,.44,.33,.045,-.06);add(0x8a9e80,-.09,.06,.032,.13,.11,.022,-.15);
  add(0xa8b5b0,.10,-.05,.032,.14,.10,.023,.20);add(0x65798f,.025,.02,.041,.035,.25,.016,-.57);
  add(brass,.13,.09,.052,.05,.05,.023);add(0xc79f69,-.205,0,0,.055,.34,.08,-.06);
 }else if(name==='Arrow'){
  add(leather,0,-.05,0,.033,.58,.033,-.40);p.push(facet(0x9aa9b5,.13,.247,0,.105,.17,.08,-.40));
  for(const s of [-1,1])add(0xd0dfd9,-.105+s*.04,-.23,0,.075,.14,.035,-.40+s*.24);
 }else return null;
 const geometry=mergeGeometries(p,false);for(const part of p)part.dispose();return finish(geometry);
}
const cache=new Map(),material=new T.MeshLambertMaterial({vertexColors:true});
export function gearArt(name){
 const item=gearItems.get(name);if(!item)return null;
 if(cache.has(name))return cache.get(name);
 const source=heldTool(item);let geometry,toolPose=false;
 if(source){geometry=source.index?source.toNonIndexed():source;if(geometry!==source)source.dispose();geometry.deleteAttribute('uv');finish(geometry);toolPose=true;}
 else geometry=newGearGeometry(item);
 if(!geometry)return null;
 const art={geometry,material,heldScale:toolPose?1:.90,toolPose};cache.set(name,art);return art;
}
