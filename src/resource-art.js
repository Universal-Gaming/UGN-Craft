import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {items} from './items.js';

// Original UGN field supplies. Keep canonical recipe/save identifiers and
// paint all surfaces with geometry-derived colors, no imported sprites.
const resources=new Map(items.filter(i=>i.category==='Resources'&&!['Water Bottle','River Trout','Silverfin'].includes(i.name)).map(i=>[i.name,i]));
const palette={String:0xd7c7a4,Stick:0x976f48,Coal:0x424857,Feather:0xc4d6dd,Leather:0x9a674a,Paper:0xe8d9b4,Book:0x705c8f,'Ender Pearl':0x539c9e,'Rotten Flesh':0x946855,Flint:0x677180};
function shaded(c,f){const color=new T.Color(c);color.multiplyScalar(f);return color;}
function part(g,color,x=0,y=0,z=0,tone=1){
 const out=g.index?g.toNonIndexed():g;if(out!==g)g.dispose();
 out.deleteAttribute('uv');out.translate(x,y,z);out.clearGroups();
 const c=shaded(color,tone),a=new Float32Array(out.attributes.position.count*3);
 for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;}
 out.setAttribute('color',new T.BufferAttribute(a,3));return out;
}
const box=(c,x,y,z,w,h,d,r=0,t=1)=>part(new T.BoxGeometry(w,h,d).rotateZ(r),c,x,y,z,t);
const facet=(c,x,y,z,w,h,d,r=0,t=1)=>part(new T.IcosahedronGeometry(.5,0).scale(w,h,d).rotateZ(r),c,x,y,z,t);
const cylinder=(c,x,y,z,top,bottom,h,sides=6,r=0,t=1)=>part(new T.CylinderGeometry(top,bottom,h,sides).rotateZ(r),c,x,y,z,t);
const ring=(c,x,y,z,r,tube,tilt=0)=>part(new T.TorusGeometry(r,tube,4,12).rotateX(tilt),c,x,y,z);
function ingot(c,x,y,z,w,h,d){
 const g=new T.BoxGeometry(w,h,d),p=g.attributes.position;
 for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setXYZ(i,p.getX(i)*.78,p.getY(i),p.getZ(i)*.78);
 g.computeVertexNormals();return part(g,c,x,y,z);
}
const crystals=new Set(['Diamond','Emerald','Lapis Lazuli','Amethyst Shard','Lumicrystal Shard','Daystar','Twilight Pearl','Sea Prism','Firebloom Ruby']);
const dust=new Set(['Redstone Dust','Gunpowder','Glowstone Dust','Sugar']);
const hides=new Set(['Leather','Rotten Flesh','Crown Velvet','Gloam Silk','Crest Scale','Cinder Down','Glint Scale','Rift Husk']);
const plumes=new Set(['Feather','Bristle Plume']);
export function resourceGeometry(name){
 const item=resources.get(name);if(!item)return null;
 const c=palette[name]??item.color,p=[],add=(...args)=>p.push(box(...args));
 if(name.endsWith(' Ingot')){
  p.push(ingot(c,0,-.075,0,.53,.15,.32),ingot(c,.035,.08,-.015,.46,.15,.28));
  add(c,.04,.164,-.01,.26,.032,.045,0,1.3);add(0x405066,-.12,-.068,.155,.16,.034,.012);
 }else if(name==='String'){
  p.push(ring(c,0,0,0,.16,.022,.40),ring(c,0,.025,.035,.145,.020,.49));
  add(0xa89270,0,-.145,.04,.072,.075,.10,.16);add(c,.12,-.22,.05,.042,.16,.042,-.55);add(c,-.055,-.22,.06,.04,.14,.04,.18);
 }else if(name==='Stick'||name==='Blaze Rod'){
  p.push(cylinder(c,0,0,0,.047,.061,.63,6,-.63),cylinder(c,.105,.14,0,.025,.04,.16,5,.55,1.2));
  for(const [x,y] of [[-.09,-.13],[.08,.11]])add(name==='Stick'?0x6f5238:0xfce6a0,x,y,.035,.11,.04,.032,-.63);
 }else if(crystals.has(name)){
  const g=new T.OctahedronGeometry(.5,0).scale(.47,.61,.39).rotateZ(.18);p.push(part(g,c),facet(c,-.08,.06,.10,.24,.32,.16,-.31,1.27));
  if(/Shard|Lazuli/.test(name)){p.push(facet(c,.18,-.09,0,.22,.32,.23,.35,.80));}
  add(0xe7f3ff,-.07,.12,.17,.055,.105,.015,-.35,.85);
 }else if(dust.has(name)){
  for(const [x,y,z,w] of [[-.16,-.07,0,.19],[.12,-.09,.08,.23],[0,-.08,-.10,.25],[0,.045,.01,.24],[-.06,.095,.06,.13],[.19,.03,-.04,.135],[-.19,.03,-.08,.12]])p.push(facet(c,x,y,z,w,.15,w,.2,y>0?1.18:.87));
 }else if(plumes.has(name)){
  add(0xb7a98e,-.035,-.045,0,.034,.60,.05,-.44);
  for(let i=0;i<5;i++){const x=-.055+i*.048,y=-.17+i*.095,w=.13+(i<3?i:4-i)*.022;
   add(c,x-.07,y+.035,0,w,.054,.07,.58+i*.025,1.03+i*.035);add(c,x+.072,y-.013,0,w,.052,.07,-.60-i*.025,.83+i*.035);}
  p.push(facet(c,.125,.263,0,.12,.17,.10,-.42,1.22));
 }else if(name==='Wheat'){
  for(const [x,r] of [[-.12,.23],[0,-.07],[.12,-.27]]){
   add(0x72884c,x,-.075,0,.027,.43,.04,r);
   for(let j=0;j<3;j++)p.push(facet(0xdab065,x+(j%2?.03:-.025),.075+j*.072,0,.095,.125,.09,j%2?.48:-.48,1+j*.07));
  }
 }else if(name==='Glass Bottle'){
  p.push(cylinder(0x456b7d,0,-.17,0,.17,.15,.16,8),cylinder(0x9ac1ce,0,-.025,0,.14,.17,.23,8),cylinder(0xadced7,0,.12,0,.078,.14,.09,8),cylinder(0x87a7ba,0,.19,0,.083,.083,.08,8));
  p.push(ring(0xc9e7ef,0,.235,0,.084,.018,Math.PI/2));add(0xe7f4f4,-.075,-.045,.14,.04,.13,.018);
 }else if(name==='Book'||name==='Paper'){
  const paper=0xe4d9bd;
  if(name==='Book'){
   add(c,0,-.13,0,.46,.045,.34);add(c,0,.12,0,.46,.045,.34);add(paper,.02,-.005,0,.39,.20,.29);add(0x503b61,-.21,0,0,.06,.25,.35);
   add(0xd9b980,.035,.15,0,.16,.02,.13);add(0x526e81,.035,.163,0,.09,.012,.055);
  }else{
   for(const [x,y,z,r] of [[-.025,-.033,.02,-.10],[.015,.015,-.01,.13]])add(paper,x,y,z,.49,.045,.35,r);
   add(0xb5a68c,0,.06,.095,.27,.012,.024);add(0xb5a68c,-.06,.06,-.02,.15,.012,.024);
  }
 }else if(name==='Bone'){
  p.push(cylinder(c,0,0,0,.045,.056,.39,8,-.59));
  for(const [x,y] of [[-.12,-.18],[.12,.18]])for(const dx of [-.04,.04])p.push(facet(0xe1d8bf,x+dx,y,0,.14,.12,.14,0,1.06));
 }else if(name==='Ender Pearl'){
  p.push(facet(c,0,0,0,.48,.48,.48),ring(0x4f7287,0,0,0,.245,.025,.45),facet(0xc0f1dd,-.07,.09,.135,.17,.16,.15,-.23));
 }else if(name.endsWith(' Sigil')){
  p.push(cylinder(0x263951,0,0,0,.245,.245,.13,8).rotateX(Math.PI/2),ring(c,0,0,.075,.205,.028),facet(c,0,0,.105,.21,.27,.15,0,1.2));
  for(const [x,y] of [[-.14,0],[.14,0],[0,-.14],[0,.14]])add(0xf3dfac,x,y,.08,.048,.055,.026,.3);
 }else if(hides.has(name)){
  const folded=/Scale|Husk/.test(name);
  p.push(facet(c,-.045,0,0,.48,.43,.14,.18),facet(c,.10,-.07,.02,.30,.30,.15,-.25,.82));
  for(const [x,y] of [[-.12,.10],[.075,.12],[-.03,-.08]])add(c,x,y,.065,.085,.055,.035,.45,folded?1.48:1.12);
  if(!folded)add(0x947659,0,-.18,.01,.21,.035,.035,.14);
 }else{
  // Coal, flint, raw metal and Star-Iron remain chunky mined fragments.
  const stone= name==='Coal'||name==='Flint'?c:0x647283;
  p.push(facet(stone,-.09,-.015,0,.42,.39,.33,.13),facet(stone,.12,-.075,.02,.25,.25,.25,-.27,.81));
  p.push(facet(c,-.10,.07,.13,.19,.16,.12,.24,1.16),facet(c,.13,-.02,.10,.16,.13,.15,-.34,1.05));
 }
 const geometry=mergeGeometries(p,false);for(const a of p)a.dispose();geometry.computeBoundingBox();geometry.computeBoundingSphere();return geometry;
}
const cache=new Map(),material=new T.MeshLambertMaterial({vertexColors:true});
export function resourceArt(name){
 if(!resources.has(name))return null;
 if(!cache.has(name))cache.set(name,{geometry:resourceGeometry(name),material});
 return cache.get(name);
}
