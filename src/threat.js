// Project the guardian collision tests onto the court. Walls and elevation
// can still block damage, so the overlay only describes reach and angle.
export const tells={
 Sweep:{range:2.9,cos:.1,cue:'Get behind',seconds:.78},
 Lance:{range:7,cos:.91,cue:'Sidestep',seconds:1.2},
 Burst:{range:4.2,cos:-1,cue:'Back away',seconds:1.2}
};
export function inReach(m,p){
 const tell=tells[m.move];
 if(!tell)return false;
 const dx=p.x-m.x,dz=p.z-m.z;
 return Math.hypot(dx,dz)<tell.range&&(m.move==='Burst'||Math.cos(Math.atan2(dx,dz)-m.yaw)>tell.cos);
}
export function warningText(m,p){
 return m.move+' · '+(inReach(m,p)?tells[m.move].cue+'!':'Outside arc')+' · '+(Math.ceil(m.wind*10)/10).toFixed(1)+'s';
}
