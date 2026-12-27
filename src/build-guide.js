import * as THREE from 'three';
import {plans,anchor,blueprint,inspectPlan} from './build-plans.js';
import {directions} from './return-trail.js';

export function buildGuide({profile,world,blocks,scene,camera,limit,loaded}){
 const key=profile.key('ugncraft-build-v1');
 let origin,cells,timer=0;
 try{origin=JSON.parse(localStorage.getItem(key));cells=blueprint(origin,limit)}catch{}
 const menu=document.querySelector('#ugn-pause'),panel=document.createElement('details');
 panel.id='ugn-build-guide';
 panel.innerHTML='<summary>Building guides</summary><p>Stand on level ground facing your site. Start two blocks ahead, at foot level. Place each layer yourself. Any planks work. Clear red obstructions first.</p><div></div><p data-info></p><button data-stop>Remove guide</button><small role="status"></small>';
 menu.querySelector('[data-settings]').before(panel);
 const list=panel.querySelector('div'),info=panel.querySelector('[data-info]'),stop=panel.querySelector('[data-stop]'),status=panel.querySelector('small');
 const hud=document.createElement('div');hud.id='ugn-build-step';hud.hidden=true;document.querySelector('#hud').append(hud);
 // Kept out of the terrain registry, so guides never intercept edit rays.
 const ghost=new THREE.InstancedMesh(new THREE.BoxGeometry(1.035,1.035,1.035),
  new THREE.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false}),24);
 ghost.count=0;ghost.frustumCulled=false;scene.add(ghost);
 const matrix=new THREE.Matrix4(),tint=new THREE.Color();
 const read=(x,y,z)=>blocks[world.get([x,y,z].join(','))]?.name;
 const describe=needed=>[...needed].map(([name,n])=>n+' '+name).join(' · ');
 function update(dt=0){
  timer-=dt;if(dt&&timer>0)return;timer=.22;
  ghost.count=0;hud.hidden=true;stop.hidden=!cells;
  if(!cells){info.textContent='';return}
  const title=plans[origin.index].name;
  const far=Math.hypot(origin.x-camera.position.x,origin.z-camera.position.z)>22;
  if(far||cells.some(c=>!loaded.has(Math.floor(c.x/16)+','+Math.floor(c.z/16)))){
   info.textContent=title+' · '+directions(camera,origin);return;
  }
  const {done,needed,layer}=inspectPlan(cells,read);
  const progress=title+' · '+done+'/'+cells.length;
  info.textContent=progress+' · '+(layer.length?'Remaining '+describe(needed):'Complete');
  hud.hidden=false;
  const blocked=layer.find(c=>c.have);
  hud.textContent=progress+' · '+(blocked?'Clear '+blocked.have:layer.length?'Place '+layer[0].need:'Complete');
  for(const {x,y,z,have,need} of layer){
   ghost.setMatrixAt(ghost.count,matrix.makeTranslation(x,y,z));
   ghost.setColorAt(ghost.count++,tint.set(have?0xff4455:need==='Torch'?0xffcc66:0x44ffee));
  }
  if(ghost.count){ghost.instanceMatrix.needsUpdate=true;ghost.instanceColor.needsUpdate=true}
 }
 function choose(next){
  const shape=blueprint(next,limit);
  if(next&&!shape){status.textContent='Choose a lower, open site inside the world border.';return}
  origin=next;cells=shape;
  status.textContent=next?'Guide set. Resume to build.':'Guide removed. Your blocks stay in place.';
  try{if(next)localStorage.setItem(key,JSON.stringify(next));else localStorage.removeItem(key)}
  catch{status.textContent='Guide changes may not persist after reload.'}
  update();
 }
 plans.forEach(({name},i)=>{
  const b=document.createElement('button');
  const shape=blueprint({index:i,turn:0,x:0,y:1,z:0},0);
  const label=document.createElement('strong');label.textContent=name;
  b.append(label,document.createElement('br'),describe(inspectPlan(shape,()=>undefined).needed));
  b.onclick=()=>choose(anchor(i,camera.position,camera.rotation.y));list.append(b);
 });
 stop.onclick=()=>choose(null);
 panel.ontoggle=()=>update();
 update();
 return update;
}
