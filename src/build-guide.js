import * as THREE from 'three';
import {plans,anchor,blueprint,inspectPlan,constructionLog,materialCount} from './build-plans.js';
import {directions} from './return-trail.js';
import {displayName} from './content-names.js';

export function buildGuide({profile,world,blocks,scene,camera,limit,loaded,stock,survival}){
 const key=profile.key('ugncraft-build-v1'),historyKey=profile.key('ugncraft-build-record-v1');
 let origin,cells,timer=0,history;
 try{origin=JSON.parse(localStorage.getItem(key));cells=blueprint(origin,limit)}catch{}
 try{history=JSON.parse(localStorage.getItem(historyKey))}catch{}
 const log=constructionLog(history);
 const menu=document.querySelector('#ugn-pause'),panel=document.createElement('details');
 panel.id='ugn-build-guide';
 panel.innerHTML='<summary>Building guides</summary><p>Face an open site on level ground. Guides start two blocks ahead and never place blocks for you. Use any planks; clear red obstructions first.</p><section data-active hidden><strong data-info></strong><progress aria-label="Construction completion" hidden></progress><div data-materials></div><div class="ugn-build-actions"><button data-rotate>Rotate guide</button><button data-stop>Remove guide</button></div></section><small role="status"></small><div class="ugn-build-catalog"></div>';
 menu.querySelector('[data-settings]').before(panel);
 const find=s=>panel.querySelector(s),list=find('.ugn-build-catalog'),info=find('[data-info]'),status=find('small'),bar=find('progress'),materials=find('[data-materials]');
 const hud=document.createElement('div');hud.id='ugn-build-step';hud.hidden=true;document.querySelector('#hud').append(hud);
 // The guides are not part of the terrain registry and never intercept edit
 // rays. Capacity is derived from the largest plan, not a fixed legacy cap.
 const ghost=new THREE.InstancedMesh(new THREE.BoxGeometry(1.035,1.035,1.035),
  new THREE.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false}),Math.max(...plans.map(plan=>plan.parts.length)));
 ghost.count=0;ghost.frustumCulled=false;scene.add(ghost);
 const matrix=new THREE.Matrix4(),tint=new THREE.Color(),facing=['North','West','South','East'];
 const read=(x,y,z)=>blocks[world.get([x,y,z].join(','))]?.name;
 const label=name=>name==='Planks'?'Any planks':displayName(name);
 const describe=needed=>[...needed].map(([name,n])=>n+' '+label(name)).join(' · ');
 const text=(node,value)=>{if(node.textContent!==value)node.textContent=value};
 let lastMaterials='';
 const buttons=[];
 function paintHistory(){
  text(find('summary'),'Building guides · '+log.count+'/'+plans.length+' designs recorded');
  for(const [i,button] of buttons.entries()){
   button.setAttribute('aria-pressed',String(!!cells&&origin.index===i));
   text(button.querySelector('[data-built]'),log.has(i)?'Recorded complete':'Not recorded');
   button.dataset.complete=String(log.has(i));
  }
 }
 function checklist(needed){
  const rows=[...needed].map(([need,n])=>({name:label(need),n,owned:survival?materialCount(stock,need):null}));
  const signature=JSON.stringify(rows);
  if(signature===lastMaterials)return;
  lastMaterials=signature;
  materials.replaceChildren(...rows.map(({name,n,owned})=>{
   const row=document.createElement('div'),a=document.createElement('span'),b=document.createElement('strong');
   row.className='ugn-build-material';row.dataset.ready=String(owned===null||owned>=n);
   a.textContent=name;
   b.textContent=owned===null?n+' needed':owned+' owned / '+n+' needed';
   row.append(a,b);return row;
  }));
 }
 function update(dt=0){
  timer-=dt;if(dt&&timer>0)return;timer=.22;
  ghost.count=0;hud.hidden=true;find('[data-active]').hidden=!cells;
  if(!cells)return;
  const title=plans[origin.index].name;
  const far=Math.hypot(origin.x-camera.position.x,origin.z-camera.position.z)>22;
  if(far||cells.some(c=>!loaded.has(Math.floor(c.x/16)+','+Math.floor(c.z/16)))){
   text(info,title+' · '+facing[origin.turn]+' · Return to site · '+directions(camera,origin));
   bar.hidden=true;checklist(new Map());return;
  }
  const {done,needed,layer}=inspectPlan(cells,read);
  const progress=title+' · '+done+'/'+cells.length;
  text(info,progress+' · '+facing[origin.turn]+(layer.length?'':' · Complete'));
  bar.hidden=false;bar.max=cells.length;bar.value=done;
  if(panel.open)checklist(needed);
  if(!layer.length&&log.record(origin.index,done,cells.length)){
   try{localStorage.setItem(historyKey,JSON.stringify(log.snapshot()));text(status,'Design completion recorded.')}
   catch{text(status,'Design completion recorded for this session only.')}
   paintHistory();
  }
  hud.hidden=false;
  const blocked=layer.find(c=>c.have);
  text(hud,progress+' · '+(blocked?'Clear '+displayName(blocked.have):layer.length?'Place '+label(layer[0].need):'Complete'));
  for(const {x,y,z,have,need} of layer){
   ghost.setMatrixAt(ghost.count,matrix.makeTranslation(x,y,z));
   ghost.setColorAt(ghost.count++,tint.set(have?0xff4455:need==='Torch'||need==='Lantern'?0xffcc66:0x44ffee));
  }
  if(ghost.count){ghost.instanceMatrix.needsUpdate=true;ghost.instanceColor.needsUpdate=true}
 }
 function choose(next){
  const shape=blueprint(next,limit);
  if(next&&!shape){text(status,'Choose a lower, open site inside the world border.');return}
  origin=next;cells=shape;
  text(status,next?'Guide set. Resume to build.':'Guide removed. Your blocks stay in place.');
  try{if(next)localStorage.setItem(key,JSON.stringify(next));else localStorage.removeItem(key)}
  catch{text(status,'Guide changes may not persist after reload.')}
  paintHistory();update();
 }
 plans.forEach(({name,description},i)=>{
  const b=document.createElement('button');
  const shape=blueprint({index:i,turn:0,x:0,y:1,z:0},0);
  const title=document.createElement('strong'),brief=document.createElement('span'),cost=document.createElement('span'),stamp=document.createElement('small');
  title.textContent=name;brief.textContent=description;cost.textContent=describe(inspectPlan(shape,()=>undefined).needed);
  stamp.dataset.built='';
  b.append(title,brief,cost,stamp);
  b.onclick=()=>choose(anchor(i,camera.position,camera.rotation.y));list.append(b);buttons.push(b);
 });
 find('[data-stop]').onclick=()=>choose(null);
 find('[data-rotate]').onclick=()=>{if(cells)choose({...origin,turn:(origin.turn+3)%4})};
 panel.ontoggle=()=>{paintHistory();update()};
 paintHistory();update();
 return update;
}
