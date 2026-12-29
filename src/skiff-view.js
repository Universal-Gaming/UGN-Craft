import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rowSkiff,skiffName,skiffEye} from './skiff.js';

// Original lashed river craft, built from narrow timber strips, stepped
// bow/stern, woven reed seats and teal ties. No external assets.
export function skiffModel(){
 const group=new T.Group(),hull=new T.Group(),parts=[];
 group.name='UGN Reed Skiff';group.add(hull);
 function part(x,y,z,w,h,d,color){
  const g=new T.BoxGeometry(w,h,d).translate(x,y,z),c=new T.Color(color),colors=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<colors.length;i+=3)colors.set([c.r,c.g,c.b],i);
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g);
 }
 for(let i=0;i<5;i++)part((i-2)*.115,-.04,0,.11,.12,1.05,i%2?0xb78a51:0x9c7143);
 for(const sign of [-1,1]){
  part(sign*.33,.095,0,.10,.23,.88,0x805435);
  part(sign*.26,.075,.48,.11,.18,.22,0xa87a48);part(sign*.26,.075,-.48,.11,.18,.22,0xa87a48);
  part(sign*.33,.22,0,.105,.045,.87,0xd2a766);
  for(const z of [-.31,.31])part(sign*.337,.17,z,.11,.09,.055,0x4baba7);
 }
 for(const z of [-.56,.56]){part(0,.11,z,.46,.22,.10,0x956842);part(0,.245,z,.39,.05,.11,0xd0a469)}
 for(const z of [-.21,.21]){
  part(0,.125,z,.56,.08,.14,0xb69a5a);
  for(let i=-3;i<=3;i++)part(i*.074,.172,z,.025,.018,.14,0x7b603b);
 }
 const geo=mergeGeometries(parts);parts.forEach(g=>g.dispose());
 hull.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true})));
 const wood=new T.MeshLambertMaterial({color:0x9e6e41}),blade=new T.MeshLambertMaterial({color:0xbb9a63});
 const paddles=[];
 for(const side of [-1,1]){
  const pivot=new T.Group();pivot.position.set(side*.31,.23,0);hull.add(pivot);
  const shaft=new T.Mesh(new T.BoxGeometry(.39,.04,.04),wood),tip=new T.Mesh(new T.BoxGeometry(.19,.045,.13),blade);
  shaft.position.x=side*.16;tip.position.x=side*.39;pivot.add(shaft,tip);paddles.push(pivot);
 }
 group.visible=false;
 return {group,pose(p,time){
  const speed=Math.hypot(p.vx,p.vz),s=Math.min(1,speed/5);
  group.position.set(p.x,p.y+.42,p.z);group.rotation.y=p.yaw;
  hull.position.y=.025*Math.sin(time*2.8);hull.rotation.z=.022*Math.sin(time*3)*s;
  paddles.forEach((o,i)=>{const side=i===0?-1:1;o.rotation.y=side*(.76+s*.44*Math.sin(time*7+i*Math.PI));o.rotation.z=side*(-.24+s*.15*Math.cos(time*7+i*Math.PI))});
 }};
}
export function installSkiff({enabled,scene,camera,inv,env,physics,notice,busy,onPack=()=>{},checkpoint=null}){
 const view=skiffModel();scene.add(view.group);
 let state=null,time=0;
 const panel=document.createElement('div');panel.id='ugn-skiff-hud';panel.hidden=true;
 const label=document.createElement('span'),button=document.createElement('button');button.type='button';button.textContent='Pack skiff';button.title='Step ashore or return to swimming (G)';
 panel.append(label,button);document.querySelector('#hud').append(panel);
 const owns=()=>enabled&&(inv.stock.get(skiffName)||0)>0;
 const eye=p=>camera.position.set(p.x,p.y+skiffEye,p.z);
 function show(){view.group.visible=!!state;panel.hidden=!state||busy();if(state){const title='Reed Skiff · '+Math.round(Math.hypot(state.vx,state.vz)*10)/10+' b/s';if(label.textContent!==title)label.textContent=title;view.pose(state,time)}}
 function pack(dock=true,message=null){
  if(!state)return false;
  const landing=dock?env.landing(camera.position,state.y):null;
  state=null;physics.reset();if(landing)camera.position.set(landing.x,landing.y,landing.z);show();onPack();
  if(message!==false)notice(message??(landing?'Docked · Skiff packed':'Skiff packed · Swim to shore'));
  return true;
 }
 function use(point){
  if(!owns()){notice('Reed Skiff is available in solo Survival');return false}
  if(state)return pack();
  const result=env.board(camera.position,point);
  if(result.reason){notice(result.reason);return false}
  state={...result.pose,vx:0,vz:0,yaw:Math.atan2(-Math.sin(camera.rotation.y),-Math.cos(camera.rotation.y))};
  eye(state);physics.reset();show();notice('Skiff launched · Row using movement controls');return true;
 }
 if(checkpoint&&owns()){
  const [x,y,z]=checkpoint.position;state={x,y:Math.round(y-skiffEye),z,vx:0,vz:0,yaw:Math.atan2(-Math.sin(checkpoint.yaw),-Math.cos(checkpoint.yaw))};
  if(env.floats(state.x,state.y,state.z)){eye(state);physics.reset();view.pose(state,0);view.group.visible=true}else state=null;
 }
 button.onclick=()=>{if(!busy())pack()};
 addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!busy()&&!/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName||''))pack()});
 function step(dt,dx,dz,paused){
  if(!state)return false;
  if(!owns()||!env.floats(state.x,state.y,state.z)){pack(false,'Skiff packed · Water or equipment changed');return false}
  if(paused){state.vx=state.vz=0;show();return true}
  rowSkiff(state,dt,dx,dz,env.floats);time+=dt;eye(state);show();return true;
 }
 return {use,pack,step,canSave:()=>!!state&&owns()&&env.floats(state.x,state.y,state.z),get active(){return !!state}};
}
