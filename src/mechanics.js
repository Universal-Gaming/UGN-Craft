import {canonicalName} from './build-direction.js';
const around=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
const offset=([x,y,z],[a,b,c])=>[x+a,y+b,z+c].join(',');
export const liquid=n=>n==='Water'||n==='Flowing Water'||n==='Lava'||n==='Flowing Lava';
export const control=n=>/ Button$| Pressure Plate$|^Switch( On)?$/.test(n);
export function solveFlows(sources,read,allowed,age,minY=-9){
 const cells=new Map(),queue=[];
 for(const pos of sources){
  const name=read(pos);if(!['Water','Lava'].includes(name))continue;
  queue.push([pos,name,0,0]);
 }
 for(let i=0;i<queue.length&&cells.size<640;i++){
  const [pos,name,depth,side]=queue[i],p=pos.split(',').map(Number);
  if(cells.get(pos)==='Obsidian')continue;
  if(depth>=Math.min(name==='Water'?18:12,Math.floor(age(pos,depth,name)))||p[1]<=minY)continue;
  const down=offset(p,around[5]);
  const falling=!read(down)&&(!cells.has(down)||cells.get(down)==='Flowing '+name);
  const dirs=falling?[around[5]]:around.slice(0,4);
  for(const dir of dirs){
   const k=offset(p,dir),v=read(k)||cells.get(k);
   if(!allowed(k))continue;
   if(v){
    if(liquid(v)&&v.includes('Water')!==name.includes('Water')){
     const contact=read(k)?pos:k;
     if(cells.has(contact))cells.set(contact,'Obsidian');
    }
    continue;
   }
   const reach=side+(falling?0:1);if(reach>(name==='Water'?5:3))continue;
   cells.set(k,'Flowing '+name);queue.push([k,name,depth+1,reach]);
  }
 }
 return cells;
}
export function signals(inputs,read,feet,pulses){
 const outputs=new Map(),lit=new Set();
 for(const key of inputs){
  const name=read(key);if(!control(name))continue;
  const p=key.split(',').map(Number);
  const on=name==='Switch On'||pulses.has(key)||(/Plate$/.test(name)&&feet.some(v=>Math.abs(v.x-p[0])<.65&&Math.abs(v.z-p[2])<.65&&Math.abs(v.y-(p[1]-.5))<.4));
  if(on)lit.add(key);
  const queue=[p],visited=new Set([key]);
  for(let i=0;i<queue.length&&i<32;i++)for(const d of around){
   const k=offset(queue[i],d);if(visited.has(k))continue;
   visited.add(k);const b=read(k);
   if(b==='Copper Block')queue.push(k.split(',').map(Number));
   if(/ Door$| Trapdoor$| Fence Gate$|^Signal Lamp$/.test(canonicalName(b)))outputs.set(k,on||outputs.get(k)||false);
  }
 }
 return {outputs,lit};
}
export function mechanics({world,blocks,loaded,save,lamps,markChunk,inside,network,camera,creatures,profile}){
 const ids=new Map(blocks.map((b,i)=>[b.name,i])),base=new Map(),sources=new Set(),controls=new Set(),pulses=new Map();
 let time=0,next=0,dirty=true,water=0,lava=0,waterStart=0,lavaStart=0,flows=new Map();
 const read=k=>blocks[base.has(k)?base.get(k):world.get(k)]?.name;
 const minY=profile.underdeep?-17:-9;
 const valid=k=>{const [x,y,z]=k.split(',').map(Number);return y>=minY&&inside(x,z)&&loaded.has(Math.floor(x/16)+','+Math.floor(z/16))};
 function changed(k,name){
  base.delete(k);sources.delete(k);controls.delete(k);
  if(name==='Water'||name==='Lava')sources.add(k);
  if(control(name))controls.add(k);
  if(name===null){
   const p=k.split(',').map(Number);
   for(const d of around){const n=offset(p,d);if(read(n)==='Water')sources.add(n)}
  }
  if(name==='Water')waterStart=time;if(name==='Lava')lavaStart=time;
  dirty=true;
 }
 for(const [pos,name] of save.edits)changed(pos,name);
 function pulse(k){pulses.set(k,time+2)}
 profile.pulse=pulse;
 function use(k,name){
  if(/ Button$/.test(name)){pulse(k);network.send?.({type:'pulse',pos:k});return true}
  return false;
 }
 let signature='';
 function update(dt){
  time+=dt;if(time<next)return;next=time+.12;
  const sig=[...loaded].join('|');if(signature!==sig){signature=sig;dirty=true}
  for(const [k,t] of pulses)if(t<=time)pulses.delete(k);
  for(const [k,id] of base)if(!valid(k)||!world.has(k)||!blocks[world.get(k)]?.temporary)base.delete(k);
  const a=Math.min(18,Math.floor((time-waterStart)*6)),b=Math.min(12,Math.floor((time-lavaStart)*2));
  if(dirty||a!==water||b!==lava){
   water=a;lava=b;dirty=false;
   flows=solveFlows([...sources].filter(valid).sort(),read,valid,(_,d,n)=>n==='Water'?a:b,minY);
  }
  const feet=[camera.position,...(network.peers?.()||[])].map(v=>({x:v.x,y:v.y-1.62,z:v.z}));
  feet.push(...creatures.positions());
  const {outputs,lit}=signals([...controls].filter(valid),read,feet,pulses);
  const desired=new Map(flows);
  for(const k of lit)if(read(k)!=='Switch On')desired.set(k,read(k)+' (Active)');
  for(const [k,on] of outputs)if(on)desired.set(k,read(k)==='Signal Lamp'?'Signal Lamp (Lit)':read(k)+' (Open)');
  const touched=new Set();
  for(const k of new Set([...base.keys(),...desired.keys()])){
   if(!valid(k))continue;
   let id=desired.has(k)?ids.get(desired.get(k)):base.get(k);
   if(desired.get(k)==='Obsidian')id=ids.get('Cooled Basalt');
   if(world.get(k)===id)continue;
   if(desired.has(k)){if(!base.has(k))base.set(k,world.get(k))}else base.delete(k);
   if(id===undefined)world.delete(k);else world.set(k,id);
   lamps.changed(k,id);const [x,,z]=k.split(',').map(Number);touched.add(Math.floor(x/16)+','+Math.floor(z/16));
  }
  for(const k of touched)markChunk(...k.split(',').map(Number));
 }
 return {update,use,changed,read,controlled:k=>base.has(k)};
}
