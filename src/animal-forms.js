import {bone,piece as p,compileCreature,instantiateCreature} from './creature-rig.js';

const black=0x29242b,hoof=0x49413c;
const palettes={
 Cow:{body:0x79513a,back:0xae8763,head:0x5a392e,light:0xe3c8a4,dark:0x3d2b27,scale:1},
 Pig:{body:0xd9818d,back:0xeaa2a3,head:0xf0a7ac,light:0xf9c6b0,dark:0x9d5665,scale:.8},
 Sheep:{body:0xd8d5c6,back:0xece2c7,head:0x605b61,light:0xf4eada,dark:0x4a454d,scale:.9},
 Chicken:{body:0xf0e4c6,back:0xc9a775,head:0xf7eddb,light:0xffd37b,dark:0x9b6239,scale:.45},
 Glintback:{body:0x38686e,back:0x5f9da2,head:0x244b56,light:0xa0e9d7,dark:0x2e4857,scale:1.05},
 Bristlewing:{body:0x69518c,back:0xa78fcb,head:0x483766,light:0xe0b7da,dark:0x3d3456,scale:.82}
};
function form(kind){
 const {body,back,head,light,dark,scale}=palettes[kind],bird=kind==='Chicken',sheep=kind==='Sheep',cow=kind==='Cow',pig=kind==='Pig',glint=kind==='Glintback',bristle=kind==='Bristlewing';
 const torso=[p(body,0,.74,0,.78,.63,1.12),p(back,0,1.02,-.08,.70,.25,.91),p(dark,0,.48,0,.60,.21,.93),p(body,0,.75,-.59,.63,.48,.13)];
 for(const s of [-1,1]){
  torso.push(p(back,s*.39,.85,-.16,.08,.32,.76));
  for(let i=0;i<3;i++){
   const z=-.35+i*.31;
   if(sheep)torso.push(p(i%2?light:back,s*.41,.84,z,.17,.55,.38),p(light,s*.27,1.12,z,.27,.19,.35));
   else if(cow)torso.push(p(i===1?body:light,s*.399,.73+(i%2)*.14,z,.055,.25,.21+(i%2)*.08));
   else if(glint)torso.push(p(i%2?light:back,s*.39,.91,z,.12,.28,.22,0,0,s*.22));
   else if(pig)torso.push(p(back,s*.39,.82,z,.04,.18,.19));
  }
 }
 if(glint)for(let i=0;i<4;i++)torso.push(p(light,0,1.22+i%2*.09,-.42+i*.24,.16,.32,.18,-.16,0,.18),p(back,0,1.12,-.42+i*.24,.34,.13,.27));
 if(bristle)for(let i=0;i<3;i++)torso.push(p(light,0,1.14,-.3-i*.12,.17,.21,.27,.25,0,0));
 const face=[p(head,0,.12,.18,.53,.52,.53),p(dark,0,.28,.35,.52,.13,.16),p(light,0,-.02,.44,.36,.19,.19),p(head,0,-.17,.24,.40,.16,.27)];
 for(const s of [-1,1]){
  face.push(p(black,s*.17,.17,.449,.08,.085,.035),p(light,s*.161,.19,.47,.025,.025,.015));
  if(!bird)face.push(p(head,s*.30,.34,.13,.22,.14,.26,0,0,s*.2),p(back,s*.35,.36,.15,.12,.075,.15));
  if(cow)face.push(p(light,s*.22,.48,.08,.12,.26,.13,0,0,-s*.28),p(light,s*.28,.58,.08,.12,.10,.14));
  if(pig)face.push(p(dark,s*.10,-.01,.55,.055,.065,.025),p(back,s*.28,.43,.22,.16,.22,.15,0,0,s*.25));
  if(glint)face.push(p(light,s*.23,.48,.15,.10,.27,.13,0,0,-s*.25));
 }
 if(sheep)face.push(p(light,0,.40,.12,.58,.21,.48),p(back,0,.49,.14,.38,.1,.40));
 if(bird)face.push(p(0xd4a24e,0,.04,.51,.30,.16,.23),p(0x975e45,0,.41,.16,.15,.23,.28,0,0,.12),p(0xc28968,0,-.16,.43,.13,.17,.09));
 const bones=[bone('body',[0,0,0],torso),bone('head',[0,.9,.49],face),bone('tail-0',[0,.86,-.64],[
 p(dark,0,-.025,-.10,.10,.10,.24,-.3),p(back,0,.045,-.24,.16,.15,.15),...(bristle||bird?[p(light,0,.15,-.23,.26,.11,.37,-.45)]:[])
 ])];
 for(const s of [-1,1]){
  for(const z of bird?[.03]:[-.38,.38])bones.push(bone('hip-'+s+'-'+z,[s*.27,.49,z],[
   p(head,0,-.15,0,.17,.35,.18),p(dark,0,-.32,0,.14,.21,.14),p(bird?0xcf9842:hoof,0,-.43,.055,.20,.12,bird?.34:.24)
  ]));
  if(bird||bristle)bones.push(bone('wing-'+s,[s*.41,.86,.04],[
   p(back,s*.12,-.09,-.06,.24,.35,.70,0,0,s*.21),p(dark,s*.24,-.17,-.14,.17,.22,.61,0,0,s*.23),
   p(light,s*.25,-.08,-.17,.14,.07,.42,0,0,s*.21)
  ]));
 }
 return {scale,bones};
}
const cache=new Map();
export function pastureModel(scene,m){
 if(!Object.hasOwn(palettes,m.kind))return;
 if(!cache.has(m.kind))cache.set(m.kind,compileCreature(form(m.kind)));
 const v=instantiateCreature(cache.get(m.kind),m);scene.add(v.g);return v;
}
