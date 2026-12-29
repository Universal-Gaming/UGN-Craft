import {abyssCourts,deepHostiles} from './abyss.js';
import {vaults,riftVaults,crownVaults,allVaults,vaultFor} from './vaults.js';
import {guardianStep} from './guardian.js';
import {wilds,wildRegion} from './wilds.js';
import {climateMap} from './climate.js';
import {advance,pursue,visible,bodyClear} from './encounters.js';
import {products} from './fieldwork.js';
import {animalFood} from './breeding.js';
import {frontierRegion} from './frontier.js';
import {habitats} from './living.js';
import {nearestAdult,herdHeading} from './wildlife-steering.js';
import {homesteadFauna,riftFauna,regionalFauna,homesteadSpecies} from './homestead-fauna.js';
import {foodLure} from './husbandry.js';
const passive=['Cow','Pig','Chicken','Sheep'];
const loot={...Object.fromEntries(Object.entries(regionalFauna).map(([kind,v])=>[kind,v.loot])),...Object.fromEntries(allVaults.map(v=>[v.boss,[v.loot]])),...Object.fromEntries(wilds.map(w=>[w.animal,[w.drop]])),Cow:['Raw Beef','Leather'],Pig:['Raw Pork'],Chicken:['Raw Chicken','Feather'],Sheep:['Raw Mutton','White Wool'],Glintback:['Glint Scale'],Bristlewing:['Bristle Plume'],Sentinel:['Rotten Flesh'],Skitter:['String'],Strider:['Bone'],'Basalt Lurker':['Star-Iron Fragment'],'Echo Warden':['Lumicrystal Shard','Raw Gold']};
const nightHostiles=['Sentinel','Skitter','Strider'];
export const hostileNames=[...nightHostiles,...deepHostiles];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function population({state,ground,solid=()=>false,seed,frontier=false,living=false,wild=false,vault=false,homestead=false,riftlands=false,abyss=false,random=Math.random}){
 const courts=riftlands==='crownlands'?crownVaults:riftlands?riftVaults:vault?vaults:[];
 const eligible=kind=>(!deepHostiles.includes(kind)||abyss)&&(!Object.hasOwn(homesteadFauna,kind)||homestead)&&(!Object.hasOwn(riftFauna,kind)||riftlands)&&(!vaultFor({kind})||courts.includes(vaultFor({kind})));
 const clears=new Set(courts.filter(v=>state?.clears?.includes(v.boss)).map(v=>v.boss));
 const rest={...state?.rest};
 const sample=climateMap(seed??42);
 const native={taiga:'Sheep',desert:'Chicken',jungle:'Pig',savanna:'Cow','dark forest':'Pig','cherry grove':'Chicken',forest:'Sheep',plains:'Cow'};
 const mobs=(state?.mobs||[]).filter(m=>Object.hasOwn(loot,m.kind)&&eligible(m.kind)&&[m.x,m.y,m.z,m.id,m.hp,m.yaw].every(Number.isFinite)&&m.hp>0).slice(0,48);
 const lured=new Set();
 let serial=Math.max(0,state?.serial||0,...mobs.map(m=>m.id)),clock=0,cycle=0;
 function spawn(kind,x,z,baby=false,hint){
  const deep=deepHostiles.includes(kind);if(deep&&(!abyss||!Number.isFinite(hint)))return;
  const y=deep?ground(x,z,hint):ground(x,z);if(!Number.isFinite(y)||mobs.length>=(abyss&&!deep?44:vault&&!vaultFor({kind})?45:48)||!Object.hasOwn(loot,kind)||!eligible(kind))return;
  if(!vaultFor({kind})&&!bodyClear({kind,baby},x,y,z,solid))return;
  const m={id:++serial,kind,x,y,z,yaw:random()*6.28,hp:vaultFor({kind})?.hp||({Chicken:4,Sentinel:12,Strider:16,'Basalt Lurker':18,'Echo Warden':28})[kind]||10,baby:baby?120:0,love:0,cool:0,harvest:0,turn:0,flee:0};
  mobs.push(m);return m;
 }
 function act(player,{id,action,tool}){
  const m=mobs.find(v=>v.id===id);
  if(!m||!player||Math.hypot(m.x-player.x,m.z-player.z,m.y+1-player.y)>(['Bow','Crossbow'].includes(tool)?9:6))return;
  if(!visible(m,player,solid))return;
  if(action==='hit'){
   const boss=vaultFor(m);
   if(boss&&(!player.survival||Math.max(Math.abs(player.x-boss.x),Math.abs(player.z-boss.z))>=7))return;
   if(m.stun>0)return;
   m.stun=boss?.12:.28;if(!boss)m.wind=0;m.graze=0;
   const damage={'Eclipse Saber':11,'Resonance Blade':12,Bow:7,Crossbow:11,Trident:7,'Wooden Sword':4,'Stone Sword':5,'Iron Sword':6,'Golden Sword':4,'Diamond Sword':7,'Netherite Sword':8};
   m.hp-=Object.hasOwn(damage,tool)?damage[tool]:2;
   if(!boss){m.flee=m.turn=3;m.yaw=Math.atan2(m.x-player.x,m.z-player.z);}
   if(m.hp>0)return {items:[]};
   mobs.splice(mobs.indexOf(m),1);
   if(boss){
    clears.add(m.kind);rest[m.kind]=180;
    return {boss:m.kind,items:[boss.loot,boss.gift,boss.gift],xp:boss.xp};
   }
   return {items:frontier&&m.kind==='Sentinel'?['Rift Husk']:loot[m.kind],at:[m.x,m.y,m.z]};
  }
  if(action!=='use'||m.baby)return;
  const rule=products[m.kind];
  if(rule&&rule[0]===tool&&m.harvest<=0){m.harvest=rule[2];return {items:[rule[1]],consume:tool==='Bucket'?tool:null};}
  if(tool&&animalFood[m.kind]===tool&&!m.cool&&!m.love){m.love=30;return {items:[],consume:tool};}
 }
 function step(dt,players,light,hurt){
  lured.clear();
  if(!players.length)return;
  if(courts.length)for(const [i,v] of courts.entries()){
   rest[v.boss]=Math.max(0,(rest[v.boss]||0)-dt);
   if(i&&!clears.has(courts[i-1].boss)||rest[v.boss]>0||mobs.some(m=>m.kind===v.boss))continue;
   if(players.some(p=>p.survival&&Math.max(Math.abs(p.x-v.x),Math.abs(p.z-v.z))<7))spawn(v.boss,v.x,v.z);
  }
  if(abyss)for(const v of abyssCourts){
   const key='abyss:'+v.kind;rest[key]=Math.max(0,(rest[key]||0)-dt);
   const inside=p=>p.survival&&Math.max(Math.abs(p.x-v.x),Math.abs(p.z-v.z))<6&&Math.abs(p.y-v.floor-2)<3;
   if(!rest[key]&&players.some(inside)&&!mobs.some(m=>m.kind===v.kind)){
    if(spawn(v.kind,v.x-2,v.z,false,v.floor+.5))rest[key]=90;
   }
  }
  clock+=dt;
  if(clock>=1){
   clock=0;const p=players[cycle++%players.length],a=random()*6.28,r=7+random()*13,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;
   const night=light<.25&&p.survival&&cycle%3===0;
   const pool=night?nightHostiles:frontier?[...passive,'Glintback','Bristlewing']:passive;
   const kind=homestead&&!night&&random()<.36?homesteadSpecies(wildRegion(seed,x,z).name):wild&&!night&&random()<.56?wildRegion(seed,x,z,riftlands).animal:!night&&!frontier&&random()<.4?native[sample(Math.round(x),Math.round(z)).biome]:!night&&living&&random()<.45?habitats[frontierRegion(seed,x,z).name].fauna:pool[Math.floor(random()*pool.length)];
   if((!abyss||p.y>-5)&&mobs.filter(m=>distance(m,p)<36&&hostileNames.includes(m.kind)===night).length<(night?8:16))spawn(kind,x,z);
  }
  for(let i=mobs.length-1;i>=0;i--){
   const m=mobs[i],enemy=hostileNames.indexOf(m.kind),deep=deepHostiles.includes(m.kind);
   const movementGround=deep?(x,z)=>ground(x,z,m.y):ground;
   if(vaultFor(m)){
    for(const k of ['cool','stun','strike'])m[k]=Math.max(0,(m[k]||0)-dt);
    guardianStep(m,players,dt,hurt,solid,ground);continue;
   }
   if(enemy>=0&&!deep&&light>.75){mobs.splice(i,1);continue}
   let p=null,d=48;
   for(const v of players){const dist=distance(m,v);if(dist<d&&(!deep||Math.abs(m.y+1-v.y)<4)&&(enemy<0||v.survival)){p=v;d=dist}}
   if(!p){m.wind=0;continue}
   for(const k of ['turn','cool','love','baby','harvest','flee','stun','graze','strike'])m[k]=Math.max(0,(m[k]||0)-dt);
   let speed=m.flee?2.4:({'Gloam Hare':1.22,Cinderkit:1.35,Fincrest:.64,Crownlope:1.06}[m.kind]||regionalFauna[m.kind]?.speed||.8);
   if(m.stun>0){advance(m,dt*2,movementGround,solid);continue}
   if(enemy>=0){
    if(d>28){m.wind=0;continue}
    speed=pursue(m,p,d,enemy,dt,hurt,solid);
    if(!speed)continue;
   }else if(m.flee){
    m.yaw=Math.atan2(m.x-p.x,m.z-p.z);
   }else if(m.baby){
    const adult=nearestAdult(m,mobs);
    if(adult){if(distance(adult,m)<2)continue;m.yaw=Math.atan2(adult.x-m.x,adult.z-m.z);speed=1.45}
   }else if(m.love){
    const other=mobs.find(o=>o!==m&&o.love&&o.kind===m.kind&&distance(o,m)<12);
    if(other){m.yaw=Math.atan2(other.x-m.x,other.z-m.z);
     if(distance(other,m)<2&&Math.abs(other.y-m.y)<2&&spawn(m.kind,m.x,m.z,true)){other.love=m.love=0;other.cool=m.cool=60;}}
   }else {
    const lure=foodLure(m,p,solid);
    if(lure){
     lured.add(m.id);m.graze=0;m.turn=0;m.yaw=lure.yaw;
     // No overshoot or crowding at the player; keep collision checks.
     advance(m,Math.min(1.5*dt,lure.stepLimit),ground,solid);continue;
    }
    if(['Suncrest','Embercrest'].includes(m.kind)&&p.survival&&d<3&&visible(m,p,solid)){m.flee=1.2;m.graze=0;m.yaw=Math.atan2(m.x-p.x,m.z-p.z);advance(m,1.8*dt,ground,solid);continue;}
    if(m.graze>0)continue;
    if(!m.turn){
    m.turn=2+random()*4;m.yaw=herdHeading(m,mobs,m.yaw+random()*2-1);
    if(random()<.32){m.graze=1+random()*2;continue}
   }
   }
   if(!advance(m,speed*dt,movementGround,solid)&&enemy<0&&!m.flee&&!m.baby&&!m.love)m.turn=0;
  }
 }
 return {spawn,act,step,mobs,lured,clears,rest,snapshot:()=>({serial,mobs,clears:[...clears],rest})};
}
