import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Original UGN field tools: thick, faceted mineral heads, leather wraps and
// inset hardware. Inventory art and tool identity remain unchanged.
const dark=0x30364c,grip=0x614b42,wrap=0x8d6b54,mint=0x8ee8d8;
function geometry(parts){
 const pieces=[];
 for(const {x,y,z,w,h,d,c,r} of parts){
  const g=new T.BoxGeometry(w,h,d);if(r)g.rotateZ(r);g.translate(x,y,z);
  const color=new T.Color(c),arr=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<g.attributes.position.count;i++)arr.set([color.r,color.g,color.b],3*i);
  g.setAttribute('color',new T.BufferAttribute(arr,3));g.clearGroups();pieces.push(g);
 }
 const merged=mergeGeometries(pieces,false);for(const g of pieces)g.dispose();
 merged.computeBoundingSphere();return merged;
}
export function heldTool(item){
 const kind=item?.kind,name=item?.name||'',main=Number.isFinite(item?.color)?item.color:0x9da9bd;
 const supported=['Pickaxe','Axe','Shovel','Hoe','Sword','shield','trident','rod','bow'];
 if(!supported.includes(kind))return null;
 const base=new T.Color(main),edge=base.clone().lerp(new T.Color(0xffffff),.35).getHex(),shadow=base.clone().multiplyScalar(.56).getHex();
 const b=[],p=(c,x,y,z,w,h,d,r=0)=>b.push({c,x,y,z,w,h,d,r});
 const shaft=(top=.20)=>{
  const bot=-.27; p(grip,0,(top+bot)/2,0,.075,top-bot,.078);p(dark,0,-.26,0,.105,.06,.104);
  for(let y=-.22;y<-.025;y+=.053)p(wrap,0,y,0,.09,.021,.094,-.12);
  p(shadow,0,top-.035,0,.11,.08,.11);
 };
 if(kind==='shield'){
  p(dark,0,0,0,.42,.52,.085);p(main,0,.01,-.04,.35,.44,.065);
  p(edge,0,.235,-.08,.42,.055,.075);p(edge,0,-.225,-.08,.34,.07,.075);
  for(const s of [-1,1]){p(shadow,s*.19,0,-.075,.045,.43,.07,-s*.10);p(edge,s*.14,.14,-.084,.06,.06,.05);p(edge,s*.14,-.14,-.084,.06,.06,.05)}
  p(mint,0,.025,-.09,.06,.22,.04);p(edge,0,.02,-.105,.16,.065,.045);p(dark,0,0,.075,.18,.07,.12);
 }else if(kind==='Sword'||kind==='trident'){
  shaft(.01);p(dark,0,-.025,0,.23,.07,.105);p(edge,0,.02,0,.29,.045,.095);
  if(kind==='Sword'){
   p(shadow,0,.195,0,.145,.35,.068);p(main,0,.20,-.024,.105,.33,.065);
   for(const s of [-1,1])p(edge,s*.068,.18,0,.025,.29,.045);
   p(edge,0,.385,0,.075,.085,.06,.0);
   if(name==='Eclipse Saber'){p(mint,0,.16,-.063,.027,.25,.014);p(mint,0,-.04,0,.08,.06,.11)}
  }else{
   p(main,0,.19,0,.08,.37,.08);
   for(const s of [-1,1]){p(main,s*.11,.21,0,.06,.16,.07);p(edge,s*.11,.31,0,.045,.065,.06);p(shadow,s*.055,.15,0,.12,.05,.075)}
   p(edge,0,.40,0,.052,.095,.055);
  }
 }else if(kind==='Pickaxe'||kind==='Hoe'){
  shaft(.235);p(main,0,.25,0,.24,.10,.125);p(edge,0,.307,0,.24,.038,.10);
  for(const s of (kind==='Hoe'?[1]:[-1,1])){
   p(main,s*.16,.216,0,.17,.085,.10,-s*.40);
   p(edge,s*.225,.15,0,.10,.055,.07,-s*.70);
  }
 }else if(kind==='Axe'||kind==='Shovel'){
  shaft(.23);p(shadow,0,.22,0,.15,.11,.13);
  if(kind==='Axe'){
   p(main,.105,.24,0,.20,.23,.09,-.12);p(shadow,.055,.13,0,.14,.08,.09);
   p(edge,.218,.24,0,.052,.24,.06,-.12);p(edge,.16,.375,0,.10,.05,.065);
  }else{
   p(main,0,.30,0,.20,.18,.065);p(edge,0,.40,0,.14,.047,.075);
   p(shadow,0,.25,0,.10,.10,.085);p(edge,-.091,.30,0,.024,.15,.058);p(edge,.091,.30,0,.024,.15,.058);
  }
 }else if(kind==='rod'){
  shaft(.04);p(main,0,.17,0,.04,.29,.047,-.10);p(edge,.025,.35,0,.027,.11,.034,-.10);
  p(dark,.075,-.03,0,.10,.10,.095);p(edge,.075,-.03,.055,.06,.06,.035);
  p(0xcadceb,.035,.19,.026,.009,.29,.009);
 }else if(kind==='bow'){
  p(grip,0,0,0,.078,.20,.08);
  for(const s of [-1,1]){p(main,s*.025,s*.15,0,.075,.16,.065,s*.20);p(main,.09,s*.265,0,.065,.13,.055,-s*.72);p(edge,.13,s*.314,0,.048,.05,.05)}
  p(0xe6dec7,.13,0,0,.013,.6,.014);
  if(name==='Crossbow'){p(grip,-.05,0,.07,.28,.075,.10);p(edge,-.06,0,.125,.19,.035,.035)}
 }
 return geometry(b);
}
