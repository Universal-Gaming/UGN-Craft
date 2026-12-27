import {products} from './fieldwork.js';
import {animalFood} from './breeding.js';
import {frontierRegion} from './frontier.js';
import {habitats} from './living.js';
const passive=['Cow','Pig','Chicken','Sheep'];
const loot={Cow:['Raw Beef','Leather'],Pig:['Raw Pork'],Chicken:['Raw Chicken','Feather'],Sheep:['Raw Mutton','White Wool'],Glintback:['Glint Scale'],Bristlewing:['Bristle Plume'],Sentinel:['Rotten Flesh'],Skitter:['String'],Strider:['Bone']};
export const hostileNames=['Sentinel','Skitter','Strider'];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function population({state,ground,seed,frontier=false,living=false,random=Math.random}){
 const mobs=(state?.mobs||[]).filter(m=>Object.hasOwn(loot,m.kind)&&[m.x,m.y,m.z,m.id,m.hp,m.yaw].every(Number.isFinite)&&m.hp>0).slice(0,48);
 let serial=Math.max(0,state?.serial||0,...mobs.map(m=>m.id)),clock=0,cycle=0;
 function spawn(kind,x,z,baby=false){
  const y=ground(x,z);if(y==null||mobs.length>=48||!Object.hasOwn(loot,kind))return;
  const m={id:++serial,kind,x,y,z,yaw:random()*6.28,hp:({Chicken:4,Sentinel:12,Strider:16})[kind]||10,baby:baby?120:0,love:0,cool:0,harvest:0,turn:0,flee:0};
  mobs.push(m);return m;
 }
 function act(player,{id,action,tool}){
  const m=mobs.find(v=>v.id===id);
  if(!m||!player||Math.hypot(m.x-player.x,m.z-player.z,m.y+1-player.y)>(['Bow','Crossbow'].includes(tool)?9:6))return;
  if(action==='hit'){
   const damage={Bow:7,Crossbow:11,Trident:7,'Wooden Sword':4,'Stone Sword':5,'Iron Sword':6,'Golden Sword':4,'Diamond Sword':7,'Netherite Sword':8};
   m.hp-=Object.hasOwn(damage,tool)?damage[tool]:2;
   m.flee=m.turn=3;m.yaw=Math.atan2(m.x-player.x,m.z-player.z);
   if(m.hp>0)return {items:[]};
   mobs.splice(mobs.indexOf(m),1);
   return {items:frontier&&m.kind==='Sentinel'?['Rift Husk']:loot[m.kind],at:[m.x,m.y,m.z]};
  }
  if(action!=='use'||m.baby)return;
  const rule=products[m.kind];
  if(rule&&rule[0]===tool&&m.harvest<=0){m.harvest=rule[2];return {items:[rule[1]],consume:tool==='Bucket'?tool:null};}
  if(tool&&animalFood[m.kind]===tool&&!m.cool&&!m.love){m.love=30;return {items:[],consume:tool};}
 }
 function step(dt,players,light,hurt){
  if(!players.length)return;
  clock+=dt;
  if(clock>=1){
   clock=0;const p=players[cycle++%players.length],a=random()*6.28,r=7+random()*13,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;
   const night=light<.25&&p.survival&&cycle%3===0;
   const pool=night?hostileNames:frontier?[...passive,'Glintback','Bristlewing']:passive;
   const kind=!night&&living&&random()<.45?habitats[frontierRegion(seed,x,z).name].fauna:pool[Math.floor(random()*pool.length)];
   if(mobs.filter(m=>distance(m,p)<36&&hostileNames.includes(m.kind)===night).length<(night?8:16))spawn(kind,x,z);
  }
  for(let i=mobs.length-1;i>=0;i--){
   const m=mobs[i],enemy=hostileNames.indexOf(m.kind);
   if(enemy>=0&&light>.75){mobs.splice(i,1);continue}
   let p=null,d=48;
   for(const v of players){const dist=distance(m,v);if(dist<d&&(enemy<0||v.survival)){p=v;d=dist}}
   if(!p)continue;
   for(const k of ['turn','cool','love','baby','harvest','flee'])m[k]=Math.max(0,(m[k]||0)-dt);
   let speed=m.flee?2.4:.8;
   if(enemy>=0){
    if(d>28)continue;m.yaw=Math.atan2(p.x-m.x,p.z-m.z);
    if(d<1.8){if(!m.cool&&Math.abs(p.y-m.y-1)<1.8){hurt(p,[3,2,4][enemy]);m.cool=1.2}continue}
    speed=[1.8,2.5,1.5][enemy];
   }else if(m.love){
    const other=mobs.find(o=>o!==m&&o.love&&o.kind===m.kind&&distance(o,m)<12);
    if(other){m.yaw=Math.atan2(other.x-m.x,other.z-m.z);
     if(distance(other,m)<2&&Math.abs(other.y-m.y)<2&&spawn(m.kind,m.x,m.z,true)){other.love=m.love=0;other.cool=m.cool=60;}}
   }else if(!m.turn){m.turn=2+random()*4;m.yaw+=random()*2-1}
   const x=m.x+Math.sin(m.yaw)*speed*dt,z=m.z+Math.cos(m.yaw)*speed*dt,y=ground(x,z);
   if(y!=null&&Math.abs(m.y-y)<=1)Object.assign(m,{x,y,z});else m.yaw+=1.57;
  }
 }
 return {spawn,act,step,mobs,snapshot:()=>({serial,mobs})};
}
