// Reach, tell duration, recovery, speed and impact are deliberately distinct.
export const tactics=[
 {reach:2.35,tell:.82,recover:1.6,speed:1.9,damage:3},
 {reach:1.55,tell:.48,recover:.9,speed:2.8,damage:2},
 {reach:2.1,tell:1.05,recover:1.85,speed:1.6,damage:4},
 {reach:1.8,tell:.58,recover:1.25,speed:2.55,damage:3},
 {reach:3.0,tell:1.35,recover:2.15,speed:1.45,damage:5}
];
export function visible(a,b,solid){
 const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z,b.y-a.y)*2);
 for(let i=1;i<n;i++){
  const t=i/n;
  if(solid(Math.round(a.x+(b.x-a.x)*t),Math.round(a.y+1+(b.y-a.y-1)*t),Math.round(a.z+(b.z-a.z)*t)))return false;
 }
 return true;
}
export function pursue(m,p,d,index,dt,hurt,solid){
 const t=tactics[index],angle=Math.atan2(p.x-m.x,p.z-m.z);
 const close=d<=t.reach&&Math.abs(p.y-m.y-1)<1.8&&visible(m,p,solid);
 if(m.wind>0){
  m.wind=Math.max(0,m.wind-dt);
  if(!m.wind){
   if(close&&Math.cos(angle-m.yaw)>.32)hurt(p,t.damage);
   m.cool=t.recover;m.strike=.24;
  }
  return 0;
 }
 m.yaw=angle;
 if(m.cool>t.recover-.35)return 0;
 if(close){if(!m.cool)m.wind=t.tell;return 0}
 if(index===1&&d>4)m.yaw+=Math.sin(d*1.2+m.id)*.55;
 return t.speed;
}
// Conservative centre-column clearance for land mobs on the voxel grid.
// Ground remains the existing terrain query. A shape such as a closed gate
// may be ignored by ground but still occupies the body column.
export function bodyClear(m,x,y,z,solid){
 const small=m.baby||['Chicken','Gloam Hare','Fincrest','Cinderkit','Skitter','Mossback','Suncrest','Prismback','Embercrest','Basalt Lurker'].includes(m.kind);
 const foot=Math.ceil(y+.05),cx=Math.round(x),cz=Math.round(z);
 for(let i=0;i<(small?1:2);i++)if(solid(cx,foot+i,cz))return false;
 return true;
}
export function advance(m,step,ground,solid=()=>false){
 if(!Number.isFinite(step)||step<=0)return false;
 const sign=m.id%2?1:-1;
 for(const delta of [0,.78*sign,-.78*sign,1.57*sign,-1.57*sign]){
  const yaw=m.yaw+delta,x=m.x+Math.sin(yaw)*step,z=m.z+Math.cos(yaw)*step,y=ground(x,z);
  if(y==null||!Number.isFinite(y)||Math.abs(m.y-y)>1||!bodyClear(m,x,y,z,solid))continue;
  Object.assign(m,{x,y,z,yaw});return true;
 }
 m.yaw+=Math.PI;return false;
}

export function occludes(block){
 return !!block&&!block.open&&!block.fluid&&block.name!=='Water'&&!['plant','plate','button'].includes(block.shape);
}
