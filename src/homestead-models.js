import {bone,piece as p,compileCreature,instantiateCreature} from './creature-rig.js';
const moss=0x678556,teal=0x3a7270,dark=0x324846,cream=0xb5d3a3,amber=0xe7b34c,plum=0x934e73,white=0xffe6a7;
const eye=(x,y,z)=>[p(0x1f2637,x,y,z,.09,.10,.05),p(0xffffff,x+.012,y+.023,z+.033,.03,.035,.018)];
function mossback(){
 const body=[p(teal,0,.30,0,.78,.38,1.03),p(dark,0,.49,-.06,.92,.32,.98),p(moss,0,.68,-.06,.76,.26,.80),p(cream,0,.81,-.08,.44,.12,.49)];
 for(const x of [-.29,0,.29])for(const z of [-.31,0,.31])body.push(p(x===0&&z===0?0x9ecf83:0x80a56c,x,.77,z-.06,.18,.12,.19));
 const bones=[bone('body',[0,0,0],body),bone('head',[0,.37,.53],[p(teal,0,.06,.16,.34,.32,.39),p(cream,0,-.075,.34,.29,.10,.11),...eye(-.13,.12,.353),...eye(.13,.12,.353)]),bone('tail-0',[0,.22,-.51],[p(teal,0,-.03,-.14,.16,.16,.31),p(cream,0,-.055,-.28,.105,.10,.13)])];
 for(const x of [-.32,.32])for(const z of [-.31,.31])bones.push(bone('hip-'+x+'-'+z,[x,.17,z],[p(teal,0,-.05,0,.23,.23,.22),p(cream,0,-.13,.04,.25,.09,.26)]));
 return {scale:1.05,bones};
}
function suncrest(){
 const body=[p(amber,0,.53,0,.48,.63,.65),p(white,0,.49,.22,.37,.51,.28),p(plum,0,.77,-.08,.39,.21,.43)];
 const face=[p(amber,0,.16,.09,.38,.39,.36),p(white,0,.05,.25,.33,.19,.12),p(0xb87635,0,.10,.37,.22,.10,.20),...eye(-.145,.19,.26),...eye(.145,.19,.26)];
 for(let i=0;i<3;i++)face.push(p(i===1?0xffd367:plum,0,.38+i*.08,-.06-i*.10,.11,.21,.19,-.38));
 const bones=[bone('body',[0,0,0],body),bone('head',[0,.77,.24],face),bone('tail-0',[0,.58,-.30],[p(plum,0,.18,-.24,.21,.12,.53,-.48),p(amber,0,.26,-.37,.13,.10,.34,-.55)])];
 for(const s of [-1,1]){
  bones.push(bone('hip-'+s,[s*.15,.31,.04],[p(0xa8754c,0,-.12,0,.09,.27,.10),p(amber,0,-.26,.06,.14,.09,.26)]));
  bones.push(bone('wing-'+s,[s*.25,.64,.02],[p(plum,s*.15,-.04,-.09,.25,.28,.48,0,0,s*.25),p(white,s*.25,-.09,-.18,.17,.12,.39),p(amber,s*.19,.04,-.05,.18,.10,.33)]));
 }
 return {scale:.76,bones};
}
function prismback(){
 const def=mossback(),body=def.bones[0].parts;def.scale=1.16;
 for(const part of body){if(part.color===moss||part.color===cream)part.color=0x8494b9;}
 for(const x of [-.26,0,.26])for(const z of [-.23,.23])body.push(p(0xc8e4fa,x,.89,z,.13,.33,.13,0,0,x*.65,true));
 return def;
}
function embercrest(){
 const def=suncrest();def.scale=.88;
 for(const b of def.bones)for(const part of b.parts){if(part.color===plum)part.color=0x62424c;if(part.color===amber)part.color=0xdf7847;}
 def.bones[0].parts.push(p(0xffbf75,0,.86,-.02,.24,.16,.33,0,0,0,true));
 return def;
}
const forms={Mossback:mossback,Suncrest:suncrest,Prismback:prismback,Embercrest:embercrest},cache=new Map();
export function homesteadModel(scene,m){
 if(!Object.hasOwn(forms,m.kind))return;
 if(!cache.has(m.kind))cache.set(m.kind,compileCreature(forms[m.kind]()));
 const view=instantiateCreature(cache.get(m.kind),m);scene.add(view.g);return view;
}
