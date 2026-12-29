import {bone,piece as p,compileCreature,instantiateCreature} from './creature-rig.js';

// Original shardborn factions: mineral armor, offset construction seams,
// luminous etched cores, and articulated appendages. No texture imports.
const obs=0x29283d,deep=0x38334e,plate=0x665383,edge=0x977dba,steel=0x495d76;
const aqua=0x79e8d8,ice=0xc8fff2,ember=0xffb470,rose=0xc791e2;
const glow=(c,x,y,z,w,h,d)=>p(c,x,y,z,w,h,d,0,0,0,true);
function strider(){
 const torso=[p(deep,0,1.12,0,.39,.63,.34),p(steel,0,1.44,.015,.55,.33,.43),
 p(plate,0,1.16,.17,.42,.44,.12),p(obs,0,.83,0,.43,.18,.36),
 p(edge,0,1.48,.25,.37,.07,.10),p(0x465069,0,1.17,-.21,.33,.55,.14),
 p(plate,0,1.47,-.18,.46,.17,.22),p(obs,0,1.00,.25,.24,.12,.04)];
 for(const s of [-1,1]){
  torso.push(p(edge,s*.22,1.22,.22,.07,.32,.08,0,0,-s*.15),p(steel,s*.23,1.02,.12,.13,.16,.28),
   glow(aqua,s*.15,1.34,.252,.045,.13,.025));
 }
 const bones=[bone('body',[0,0,0],torso),
 bone('head',[0,1.47,0],[
  p(obs,0,.29,0,.42,.43,.38),p(plate,0,.47,-.025,.53,.14,.41),
  p(steel,0,.27,.08,.52,.28,.33),p(deep,0,.18,.24,.43,.15,.09),
  p(obs,0,.34,.248,.46,.14,.05),glow(aqua,-.115,.36,.279,.17,.065,.022),glow(ice,.115,.36,.279,.17,.065,.022),
  p(edge,0,.51,-.02,.31,.065,.32),p(edge,-.22,.28,.10,.07,.25,.25),p(edge,.22,.28,.10,.07,.25,.25),
  p(obs,0,.08,.09,.26,.105,.25),p(plate,0,.58,-.10,.16,.12,.20)
 ]),
 bone('signal',[0,1.26,.25],[glow(aqua,0,0,0,.105,.14,.06),glow(ice,0,0,.035,.04,.07,.02)])];
 for(const s of [-1,1]){
  bones.push(bone('hip-'+s,[s*.15,.8,0],[
   p(obs,0,-.20,0,.16,.38,.16),p(plate,0,-.13,.023,.22,.24,.22),p(edge,0,-.36,.06,.23,.115,.19),
   p(deep,0,-.52,0,.16,.32,.17),p(steel,0,-.55,.035,.20,.27,.25),
   p(obs,0,-.72,.08,.23,.15,.34),p(plate,0,-.68,.16,.24,.09,.15),glow(aqua,0,-.48,.18,.04,.14,.025)
  ]));
  bones.push(bone('arm-'+s,[s*.35,1.43,0],[
   p(obs,s*.025,-.14,0,.18,.32,.18),p(plate,s*.065,.01,0,.36,.21,.42,0,0,s*.14),
   p(edge,s*.13,.12,-.015,.20,.10,.33,0,0,s*.36),p(steel,s*.08,-.31,.02,.22,.33,.25),
   p(deep,s*.13,-.52,.06,.19,.25,.22),p(obs,s*.13,-.64,.095,.19,.11,.24),
   p(edge,s*.08,-.68,.20,.055,.14,.12),p(edge,s*.18,-.68,.20,.055,.14,.12),
   glow(aqua,s*.10,-.29,.155,.04,.18,.025)
  ]));
 }
 return {type:2,bones};
}
function sentinel(){
 const parts=[p(obs,0,1.15,0,.40,.51,.40,.3,.4,.25),p(steel,0,.67,0,.31,.20,.31),
 p(edge,0,1.68,0,.18,.30,.18,0,.4,.14)];
 for(let i=0;i<4;i++){
  const t=i*Math.PI/2,x=Math.cos(t),z=Math.sin(t);
  parts.push(p(plate,.48*x,1.13,.48*z,.27,.60,.27,0,t,.22),
   p(edge,.57*x,1.37,.57*z,.19,.22,.19,0,t,.24),
   p(deep,.44*x,.83,.44*z,.22,.21,.22,0,t,-.20),
   glow(aqua,.58*x,1.17,.58*z,.09,.22,.09));
 }
 return {type:0,bones:[bone('body',[0,0,0],parts),
 bone('signal',[0,1.17,0],[p(aqua,0,0,0,.37,.37,.37,.5,.7,.35,true),p(ice,0,.17,0,.15,.17,.15,.5,.7,.35,true)])]};
}
function skitter(){
 const shell=[p(obs,0,.42,0,.89,.52,1.12),p(deep,0,.68,-.08,1.03,.36,1.20),p(plate,0,.78,-.09,.79,.27,1.04),
 p(steel,0,.49,.70,.58,.36,.42),p(obs,0,.52,.91,.53,.21,.10),p(obs,0,.27,.92,.40,.08,.13),
 glow(ember,-.16,.55,.97,.13,.07,.035),glow(ember,.16,.55,.97,.13,.07,.035)];
 for(let i=0;i<4;i++){
  const z=-.51+i*.28;
  shell.push(p(edge,0,.93,z,.44,.08,.20),p(plate,0,1.0,z,.16,.16,.13));
  for(const s of [-1,1])shell.push(p(steel,s*.43,.75,z,.22,.15,.24,0,0,s*.18),p(deep,s*.48,.46,z,.21,.18,.25));
 }
 const bones=[bone('body',[0,0,0],shell),bone('signal',[0,.70,.94],[glow(ember,0,0,0,.11,.09,.04)])];
 for(const s of [-1,1])for(let i=0;i<3;i++){
  bones.push(bone('hip-'+s+'-'+i,[s*.44,.44,-.40+i*.4],[
   p(plate,s*.17,-.03,0,.38,.18,.19,0,0,-s*.35),
   p(obs,s*.34,-.19,.07,.16,.34,.17,0,0,-s*.20),
   p(edge,s*.37,-.315,.10,.20,.12,.23,0,0,s*.12),
   p(steel,s*.10,.025,0,.17,.18,.22)
  ]));
 }
 return {type:1,bones};
}
function basaltLurker(){
 const def=skitter();def.scale=1.12;
 for(const b of def.bones)for(const part of b.parts){if(part.glow)part.color=0xff7955;else if(part.color===plate||part.color===edge)part.color=0x584950}
 for(const side of [-1,1])def.bones[0].parts.push(p(0xc66b46,side*.33,.94,-.15,.13,.45,.18,0,0,side*.52));
 return def;
}
function echoWarden(){
 const def=strider();def.scale=1.14;
 for(const b of def.bones)for(const part of b.parts){if(part.glow)part.color=0xd7a6ff;else if(part.color===plate)part.color=0x6a537f;}
 def.bones[0].parts.push(p(0xb69bda,0,1.7,-.25,.27,.64,.21,0,0,.36,true),p(0x453953,0,1.19,-.43,.63,.75,.24));
 return def;
}
const builders={Strider:strider,Sentinel:sentinel,Skitter:skitter,'Basalt Lurker':basaltLurker,'Echo Warden':echoWarden},cache=new Map();
export function shardborn(scene,m){
 if(!Object.hasOwn(builders,m.kind))return;
 if(!cache.has(m.kind))cache.set(m.kind,compileCreature(builders[m.kind]()));
 const v=instantiateCreature(cache.get(m.kind),m);scene.add(v.g);return v;
}
