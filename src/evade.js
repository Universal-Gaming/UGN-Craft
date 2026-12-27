import {inReach} from './threat.js';

const arrows=['↑','↗','→','↘','↓','↙','←','↖'];
// Search eight movement directions in camera space. Only suggest a path
// with continuous support and some clearance beyond the attack boundary.
export function evade(boss,camera,clear){
 const p=camera.position;
 if(!(boss.wind>0)||!inReach(boss,p))return null;
 let best=null;
 for(let i=0;i<8;i++){
  const angle=i*Math.PI/4-camera.rotation.y;
  const dx=Math.sin(angle),dz=-Math.cos(angle);
  let outside=0;
  for(let step=1;step<=19;step++){
   const d=step*.25,x=p.x+dx*d,z=p.z+dz*d;
   if(best&&d>=best.distance||!clear(x,z))break;
   outside=inReach(boss,{x,z})?0:outside+1;
   if(outside>=2){best={arrow:arrows[i],distance:d};break}
  }
 }
 return best;
}

export function floorCheck(world,blocks,p){
 const y=Math.round(p.y-2.12);
 const read=(x,y,z)=>blocks[world.get(x+','+y+','+z)];
 return (x,z)=>{
  for(const a of [Math.round(x-.29),Math.round(x+.29)]){
   for(const b of [Math.round(z-.29),Math.round(z+.29)]){
    const base=read(a,y,b);
    if(!base||base.shape||base.fluid||/Water|Lava|Magma/.test(base.name))return false;
    for(let h=y+1;h<=y+2;h++){
     const body=read(a,h,b);
     if(body&&!body.open&&body.shape!=='plant')return false;
    }
   }
  }
  return true;
 };
}
