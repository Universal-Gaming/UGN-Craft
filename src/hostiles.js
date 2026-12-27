import * as THREE from 'three';
// Original UGN enemy silhouettes: a floating Rift Sentinel, plated Skitter,
// and tall shard-armored Gloom Strider. No borrowed character models.
export function hostiles(scene,world,blocks,camera,drop,damage,frontier=false){
 const mobs=[],geo=new THREE.BoxGeometry(1,1,1),mats=new Map();let timer=0;
 function part(g,c,x,y,z,w,h,d,glow=false){const key=c+':'+glow;if(!mats.has(key))mats.set(key,new THREE.MeshLambertMaterial({color:c,emissive:glow?c:0,emissiveIntensity:glow?.6:0}));const m=new THREE.Mesh(geo,mats.get(key));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m}
 function ground(x,z){for(let y=55;y>=-8;y--){const id=world.get([Math.round(x),y,Math.round(z)].join(','));if(id===undefined||blocks[id]?.shape)continue;return id===8?null:y+.5}return null}
 function spawn(){
  const a=Math.random()*6.28,r=14+Math.random()*10,x=camera.position.x+Math.cos(a)*r,z=camera.position.z+Math.sin(a)*r,y=ground(x,z);if(y===null)return;
  const type=Math.floor(Math.random()*3),g=new THREE.Group(),legs=[],body=new THREE.Group();g.add(body);
  if(type===0){ // hovering segmented sentinel
   const core=part(body,0x63f2d6,0,1.16,0,.42,.42,.42,true);core.rotation.set(.5,.7,.35);
   for(let j=0;j<4;j++){const t=j*Math.PI/2,p=part(body,0x51416f,Math.cos(t)*.48,1.16,Math.sin(t)*.48,.35,.67,.35);p.rotation.y=t;p.rotation.z=.22;}
   part(body,0xbb99ef,0,1.72,0,.26,.45,.26,true);part(body,0x30284d,0,.55,0,.45,.3,.45);
  }else if(type===1){ // low armored skitter, bright central visor
   part(body,0x543b65,0,.52,0,1,.65,1.35);part(body,0x79528b,0,.91,-.08,.76,.17,1.02);part(body,0x2c283a,0,.52,.78,.65,.36,.42);
   part(body,0xf4af86,0,.56,1.01,.44,.09,.05,true);
   for(const side of [-1,1])for(let j=0;j<3;j++){const l=part(body,0x927299,side*.66,.26,j*.4-.4,.55,.17,.2);l.rotation.z=side*.28;legs.push(l);}
   for(let j=0;j<3;j++)part(body,0xb58edb,0,1.03,j*.34-.4,.12,.22,.17);
  }else{ // a narrow-legged mineral strider
   part(body,0x354c65,0,1.21,0,.47,.64,.45);part(body,0x673d87,0,1.78,0,.52,.48,.47);part(body,0xb7f7f3,0,1.79,.25,.32,.08,.05,true);
   for(const side of [-1,1]){legs.push(part(body,0x524e78,side*.16,.43,0,.16,.86,.19));const arm=part(body,0x8179ae,side*.42,1.12,.06,.18,.58,.22);arm.rotation.z=side*.26;part(body,0x9e98db,side*.31,1.49,.02,.31,.23,.37);}
   part(body,0x8972b9,0,1.15,-.25,.32,.56,.12);
  }
  g.position.set(x,y,z);scene.add(g);mobs.push({g,body,type,legs,hp:type===1?10:type===2?16:12,cool:0,phase:Math.random()*Math.PI*2});
 }
 function update(dt,daylight){
  timer+=dt;if(timer>3){timer=0;if(daylight<.25&&mobs.length<10)spawn()}
  for(let i=mobs.length-1;i>=0;i--){
   const m=mobs[i],p=m.g.position,dx=camera.position.x-p.x,dz=camera.position.z-p.z,d=Math.hypot(dx,dz);
   if(d>60||daylight>.75){scene.remove(m.g);mobs.splice(i,1);continue}
   m.cool=Math.max(0,m.cool-dt);m.phase+=dt*7;
   if(m.type===0)m.body.position.y=Math.sin(m.phase*.4)*.14;
   if(d>1.4&&d<28){const step=Math.min(d,dt*[1.8,2.5,1.5][m.type]),x=p.x+dx/d*step,z=p.z+dz/d*step,y=ground(x,z);if(y!==null&&Math.abs(y-p.y)<=1){p.set(x,y,z);m.g.rotation.y=Math.atan2(dx,dz);m.legs.forEach((l,j)=>{if(m.type===1)l.rotation.z=Math.sin(m.phase+j*Math.PI/2)*.22;else l.rotation.x=Math.sin(m.phase+j*Math.PI)*.3})}}
   if(d<1.8&&Math.abs(camera.position.y-1-p.y)<1.8&&m.cool===0){damage([3,2,4][m.type]);m.cool=1.2}
  }
 }
 function attack(ray,range,amount){let best=null;for(const m of mobs){const h=ray.intersectObject(m.g,true)[0];if(h&&h.distance<range){range=h.distance;best=m}}if(!best)return false;best.hp-=amount;if(best.hp<=0){const name=[frontier?'Rift Husk':'Rotten Flesh','String','Bone'][best.type];drop(best.g.position.toArray(),name,0x9b927f);scene.remove(best.g);mobs.splice(mobs.indexOf(best),1)}return true}
 return {update,attack}
}
