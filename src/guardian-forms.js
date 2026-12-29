import {bone,piece as p,compileCreature,instantiateCreature} from './creature-rig.js';

// Three original UGN guardians. Each shares its immutable geometry across
// instances, with independent shoulders, articulated legs, head and core.
const schemes=[
 {dark:0x183b45,metal:0x3d6972,edge:0x8dbbc0,glow:0x59fbe3,deep:0x213344},
 {dark:0x38282e,metal:0x824a37,edge:0xdc9d63,glow:0xff8752,deep:0x502c2c},
 {dark:0x2c2147,metal:0x66518e,edge:0xa594ce,glow:0xce9aff,deep:0x3c315b},
 {dark:0x25314c,metal:0x586d98,edge:0xc5d9f4,glow:0x9fc8ff,deep:0x435576},
 {dark:0x4a2937,metal:0x9d593f,edge:0xffc08c,glow:0xffbd70,deep:0x68384b},
 {dark:0x1f3f56,metal:0x648eaa,edge:0xb5e5ff,glow:0x98f6ff,deep:0x4f5481},
 {dark:0x354b3e,metal:0x668a6c,edge:0xd2bb75,glow:0xe2e697,deep:0x506e5a},
];
const names=['Vesper Knight','Ashmantle','Void Regent','Prism Colossus','Cinder Sovereign','Aurora Sentinel','Verdigris Titan'];
const lit=(c,x,y,z,w,h,d,rz=0)=>p(c,x,y,z,w,h,d,0,0,rz,true);
function design(tier){
 const {dark,metal,edge,glow,deep}=schemes[tier],parts=[
  p(dark,0,1.24,0,.92,.79,.71),p(deep,0,1.65,0,1.08,.63,.81),
  p(metal,0,1.58,.40,.91,.55,.15),p(metal,0,.87,0,.85,.20,.65),
  p(edge,0,.89,.34,.66,.06,.10),p(dark,0,1.39,.50,.47,.45,.13,0,0,Math.PI/4),
  p(edge,0,1.39,.56,.36,.36,.08,0,0,Math.PI/4),
  p(deep,0,1.39,.605,.25,.25,.08,0,0,Math.PI/4),
  p(metal,0,1.44,-.43,.83,.60,.17),p(edge,0,1.73,-.53,.65,.10,.07)
 ];
 for(const s of [-1,1]){
  parts.push(p(edge,s*.42,1.67,.48,.13,.37,.10,0,0,-s*.24));
  parts.push(p(metal,s*.44,1.06,.29,.16,.35,.23,0,0,s*.19));
  parts.push(lit(glow,s*.34,1.2,.50,.07,.19,.04));
 }
 const head=[
  p(dark,0,.16,0,.68,.56,.65),p(metal,0,.31,-.025,.82,.25,.73),
  p(deep,0,.14,.35,.73,.27,.13),p(edge,0,.02,.375,.61,.10,.09),
  p(metal,0,-.12,.20,.48,.18,.35),p(dark,0,.19,.44,.60,.17,.055),
  lit(glow,-.16,.205,.477,.22,.07,.039),lit(glow,.16,.205,.477,.22,.07,.039)
 ];
 for(const s of [-1,1]){
  head.push(p(edge,s*.36,.14,.08,.14,.42,.40));
  if(tier===0){head.push(p(metal,s*.37,.47,-.05,.18,.57,.21,0,0,-s*.47),lit(glow,s*.52,.68,-.05,.065,.28,.09,-s*.47))}
  if(tier===1){head.push(p(edge,s*.37,.39,.04,.24,.25,.32,0,0,s*.6),p(deep,s*.44,.46,-.04,.16,.47,.24,0,0,-s*.68))}
  if(tier===2){head.push(p(metal,s*.34,.45,-.06,.20,.48,.21,0,0,-s*.38),lit(glow,s*.42,.64,-.06,.09,.22,.10,-s*.38))}
 }
 if(tier===2)head.push(p(dark,0,.51,-.05,.21,.27,.23),lit(glow,0,.72,-.05,.14,.31,.16));
 if(tier===3)for(const s of [-1,1]){parts.push(lit(glow,s*.58,1.75,-.16,.18,.65,.26,-s*.25));head.push(p(edge,s*.34,.42,-.11,.17,.5,.2,0,0,-s*.5))}
 if(tier===4)for(const s of [-1,1]){head.push(lit(glow,s*.32,.47,-.02,.13,.48,.16,-s*.38));parts.push(p(metal,s*.57,1.68,-.46,.35,.65,.31,0,0,-s*.4))}
 if(tier===5)for(const s of [-1,1]){head.push(lit(glow,s*.27,.51,-.02,.12,.54,.13,-s*.32));parts.push(p(edge,s*.72,1.84,-.30,.16,.85,.28,0,0,-s*.43))}
 if(tier===6){head.push(p(edge,0,.48,-.01,.68,.15,.60),lit(glow,0,.61,0,.19,.28,.18));for(const s of [-1,1])parts.push(p(metal,s*.65,1.85,-.13,.43,.44,.72))}
 const bones=[bone('body',[0,0,0],parts),bone('head',[0,1.99,0],head),bone('signal',[0,1.39,.63],[lit(glow,0,0,0,.19,.19,.08,Math.PI/4)])];
 for(const s of [-1,1]){
  bones.push(bone('hip-'+s,[s*.30,.78,0],[
   p(dark,0,-.19,0,.37,.42,.48),p(metal,0,-.23,.24,.37,.30,.13),
   p(edge,0,-.38,.29,.31,.10,.14),p(deep,0,-.53,0,.33,.32,.45),
   p(metal,0,-.66,.14,.45,.23,.63),p(edge,0,-.70,.42,.41,.09,.19),
   lit(glow,0,-.32,.32,.085,.15,.04)
  ]));
  const arm=[p(dark,0,-.25,0,.42,.56,.46),p(metal,0,.06,0,.72,.39,.72),
   p(edge,0,.21,.06,.57,.10,.65),p(deep,0,-.50,.08,.44,.38,.5),
   p(metal,0,-.48,.33,.49,.34,.14),p(dark,0,-.74,.13,.43,.27,.48),
   lit(glow,0,-.51,.42,.23,.09,.04)];
  // Vesper's asymmetric tide bracer and Ashmantle's kiln gauntlets
  // distinguish their silhouettes; the Regent carries fractured wing fins.
  if(tier===0){
   if(s<0)arm.push(p(deep,-.13,-.39,.36,.58,.82,.19,0,0,-.12),p(edge,-.13,-.37,.49,.46,.67,.09,0,0,-.12),p(metal,-.13,-.37,.55,.34,.50,.07),lit(glow,-.13,-.37,.60,.08,.38,.04));
   else arm.push(p(edge,.03,-.74,.38,.23,.32,.25),lit(glow,.03,-.85,.40,.11,.18,.14));
  }
  if(tier===1||tier===3){
   arm.push(p(deep,0,-.57,.04,.69,.48,.67),p(metal,0,-.59,.36,.61,.38,.22),p(edge,0,-.47,.47,.51,.09,.12));
   for(const j of [-1,0,1])arm.push(lit(glow,j*.16,-.62,.49,.07,.16,.045));
  }
  if(tier===2||tier===4){
   for(let j=0;j<3;j++)parts.push(p(j%2?edge:metal,s*(.78+j*.28),1.60+j*.17,-.51,.20,1.25-j*.21,.21,0,0,-s*(.48+j*.09)));
   for(let j=0;j<2;j++)parts.push(lit(glow,s*(1.04+j*.29),1.92+j*.16,-.41,.075,.51-j*.12,.06,-s*.55));
   arm.push(p(edge,s*.08,-.57,.25,.32,.56,.20,0,0,s*.22));
  }
  bones.push(bone('arm-'+s,[s*.79,1.63,0],arm));
 }
 return {type:3,bones,scale:tier===6?1.22:tier===5?1.08:tier===3?1.12:tier===4?1.07:1};
}
const cache=new Map();
export function forgedGuardian(m){
 const tier=names.indexOf(m.kind);if(tier<0)return null;
 if(!cache.has(tier))cache.set(tier,compileCreature(design(tier)));
 return instantiateCreature(cache.get(tier),m);
}
