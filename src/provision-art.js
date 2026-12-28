import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Original, compact expedition provisions. One mesh per item, independent
// of recipes, nutrition and saved identifiers. No imported game artwork.
const ink=0x34445a,mint=0x8bd9ce,brass=0xb88e55,leaf=0x638d52;
function colored(g,color,x=0,y=0,z=0){
 const out=g.index?g.toNonIndexed():g;if(out!==g)g.dispose();
 out.deleteAttribute('uv');out.translate(x,y,z);
 const c=new T.Color(color),a=new Float32Array(out.attributes.position.count*3);
 for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;}
 out.setAttribute('color',new T.BufferAttribute(a,3));out.clearGroups();return out;
}
const box=(c,x,y,z,w,h,d,r=0)=>colored(new T.BoxGeometry(w,h,d).rotateZ(r),c,x,y,z);
const facet=(c,x,y,z,w,h,d,r=0)=>colored(new T.IcosahedronGeometry(.5,0).scale(w,h,d).rotateZ(r),c,x,y,z);
const cylinder=(c,x,y,z,top,bottom,height,sides=8,r=0)=>colored(new T.CylinderGeometry(top,bottom,height,sides).rotateZ(r),c,x,y,z);
function wedge(c,x,y,z,w,h,d){
 const shape=new T.Shape();shape.moveTo(-w/2,-h/2);shape.lineTo(w/2,-h/2);shape.lineTo(w*.08,h/2);shape.closePath();
 return colored(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}).translate(0,0,-d/2),c,x,y,z);
}
function merge(parts){const g=mergeGeometries(parts,false);for(const p of parts)p.dispose();g.computeBoundingBox();g.computeBoundingSphere();return g;}
const colors={Apple:0xbf464d,'Golden Apple':0xe9b856,'Sweet Berries':0xc24762,'Glow Berries':0xf5b74f,'Raw Beef':0xa84150,'Raw Pork':0xdc8c97,'Raw Mutton':0xbb6577,'Raw Chicken':0xf0b5a0,'Cooked Beef':0x87543d,'Cooked Pork':0xc4856a,'Cooked Mutton':0x9c695b,'Cooked Chicken':0xcf9a56,'Cooked Salmon':0xe89a78,'Cooked Cod':0xdaceaa,'River Trout':0xc18277,Silverfin:0x9dcad3,'Mooncap Soup':0x9d75bd,'Mushroom Stew':0xb18d61,'Rabbit Stew':0xa95d42};
const foodNames=new Set(['Apple','Golden Apple','Bread','Carrot','Potato','Beetroot','Sweet Berries','Glow Berries','Egg','Cookie','Melon Slice','Pumpkin Pie','Mushroom Stew','Rabbit Stew','Sun Crisp','Mooncap Soup','Reed Cake','Lily Jam','Water Bottle','Milk Bucket','Cooked Beef','Cooked Chicken','Cooked Pork','Cooked Mutton','Raw Beef','Raw Pork','Raw Chicken','Raw Mutton','Cooked Salmon','Cooked Cod','River Trout','Silverfin']);
export function provisionGeometry(name){
 if(!foodNames.has(name))return null;const p=[],add=(...args)=>p.push(box(...args));
 if(name==='Bread'){
  p.push(facet(0xb8753d,0,-.01,0,.65,.44,.42),facet(0xd59b53,0,.075,0,.59,.34,.38));
  for(const x of [-.16,0,.16])add(0xeac07d,x,.185,0,.055,.025,.225,-.22);
 }else if(name==='Apple'||name==='Golden Apple'){
  const c=colors[name];p.push(facet(c,-.062,-.015,0,.40,.42,.40),facet(c,.062,-.015,0,.40,.42,.40),facet(name==='Apple'?0xe07065:0xffe095,-.075,.075,.11,.24,.18,.14));
  add(0x71513a,0,.21,0,.055,.13,.055,-.23);p.push(facet(leaf,.09,.24,0,.22,.10,.09,.47));
 }else if(name==='Carrot'){
  p.push(cylinder(0xe58738,0,-.035,0,.13,.018,.49,6,-.35));
  for(const [x,y] of [[.01,.04],[-.04,-.10],[.07,.13]])add(0xf5ac54,x,y,.072,.08,.025,.025,-.35);
  for(const a of [-.7,0,.7])add(leaf,.08+a*.065,.25,0,.065,.20,.045,a);
 }else if(name==='Beetroot'||name==='Potato'){
  const c=name==='Potato'?0xc79560:0x9f4968;p.push(facet(c,0,-.03,0,name==='Potato'?.55:.42,.36,.38,.24),facet(name==='Potato'?0xe0ad70:0xca7488,-.09,.025,.13,.18,.14,.13));
  if(name==='Beetroot'){add(0x7b4160,0,-.24,0,.045,.12,.045,.21);for(const a of [-.55,0,.55])add(leaf,a*.085,.19,0,.065,.18,.055,a)}
  else for(const [x,y,z] of [[-.15,.02,.14],[.10,.08,.15],[.18,-.05,.05]])add(0x876145,x,y,z,.037,.035,.028);
 }else if(name==='Sweet Berries'||name==='Glow Berries'){
  const c=colors[name];for(const [x,y,z] of [[-.13,-.04,0],[.13,-.05,0],[0,.11,.04],[0,-.12,.09]])p.push(facet(c,x,y,z,.26,.27,.25));
  add(0x624b41,0,.22,0,.045,.13,.045);p.push(facet(leaf,.08,.20,0,.16,.08,.09,.25));
 }else if(name==='Egg')p.push(facet(0xe6d2b5,0,0,0,.39,.56,.40),facet(0xf9e9cf,-.07,.12,.13,.16,.18,.12));
 else if(['Cookie','Sun Crisp','Reed Cake'].includes(name)){
  const c=name==='Cookie'?0xc49559:name==='Sun Crisp'?0xdca63b:0x66a79b;
  p.push(cylinder(0x6b4939,0,-.04,0,.25,.25,.13,8),cylinder(c,0,.045,0,.24,.25,.10,8));
  const accent=name==='Cookie'?0x57392d:name==='Sun Crisp'?0xffe08b:0xb8f0d6;
  for(const [x,z] of [[-.12,-.06],[.09,-.09],[.02,.13],[-.08,.09]])add(accent,x,.105,z,.064,.025,.055);
 }else if(name==='Melon Slice'||name==='Pumpkin Pie'){
  const melon=name==='Melon Slice';
  p.push(wedge(melon?0x5d8851:0x93643a,0,-.05,0,.61,.40,.30),wedge(melon?0xd97b76:0xd99446,0,-.012,0,.54,.35,.26));
  if(melon)for(const [x,y] of [[-.13,-.06],[.02,.04],[.12,-.09]])add(0x513e42,x,y,.139,.028,.055,.025,.25);
  else p.push(facet(0xf4d7a0,0,.13,0,.16,.10,.13));
 }else if(/Stew$|Soup$/.test(name)){
  const c=colors[name];p.push(cylinder(ink,0,-.12,0,.27,.18,.24,8),cylinder(mint,0,.005,0,.285,.285,.045,8),cylinder(c,0,.037,0,.235,.235,.04,8));
  for(const [x,z,t] of [[-.11,-.05,0xe6c68a],[.08,-.08,leaf],[.045,.10,0xd28e88],[-.06,.11,0xe4d2ab]])add(t,x,.074,z,.07,.042,.069);
 }else if(name==='Lily Jam'||name==='Water Bottle'){
  const jam=name==='Lily Jam',c=jam?0xb05c78:0x6ab7d7;
  p.push(cylinder(ink,0,-.18,0,.18,.16,.08,8),cylinder(c,0,0,0,.17,.17,.31,8),cylinder(0x546b7a,0,.19,0,.095,.135,.08,8),cylinder(mint,0,.26,0,.10,.10,.065,8));
  add(jam?0xffd5bc:0xd6f7f3,0,0,.167,.19,.125,.025);add(ink,0,0,.183,.08,.045,.017);
 }else if(name==='Milk Bucket'){
  p.push(cylinder(ink,0,-.10,0,.24,.16,.32,8),cylinder(0xded7c5,0,.075,0,.21,.21,.04,8),colored(new T.TorusGeometry(.225,.025,4,8).rotateX(Math.PI/2),brass,0,.09,0));
  for(const x of [-.17,.17])add(0x9eabb6,x,.18,0,.035,.20,.04,x<0?-.22:.22);
  add(0x9eabb6,0,.29,0,.27,.035,.04);add(mint,0,-.08,.23,.13,.05,.025);
 }else if(/Salmon|Cod|Trout|Silverfin/.test(name)){
  const c=colors[name];p.push(facet(c,-.03,0,0,.60,.27,.35,.18),facet(0x607d84,.24,-.025,0,.21,.27,.12,-.22));
  for(const x of [-.15,-.02,.11])add(name.startsWith('Cooked')?0xa66950:0xd5e6dd,x,.075,.10,.042,.025,.15,-.25);
 }else{
  const c=colors[name],raw=name.startsWith('Raw'),chicken=name.includes('Chicken'),mutton=name.includes('Mutton');
  p.push(facet(c,-.035,.025,0,chicken?.47:.60,.31,.39,.2),facet(raw?0xf0b5a7:0xd7a871,-.13,.07,.10,.20,.16,.11,-.18));
  if(chicken||mutton){add(0xe2d1b9,.20,-.075,0,.23,.09,.09,-.32);p.push(facet(0xe9d9c2,.29,-.10,0,.11,.13,.13))}
  else for(const x of [-.12,.02,.15])add(raw?0xe8a4a5:0x6f463a,x,.14,.065,.055,.026,.19,-.19);
 }
 return merge(p);
}
const cache=new Map(),material=new T.MeshLambertMaterial({vertexColors:true});
export function provisionArt(name){
 if(!foodNames.has(name))return null;
 if(!cache.has(name))cache.set(name,{geometry:provisionGeometry(name),material});
 return cache.get(name);
}
