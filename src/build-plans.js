import {baseItemName} from './build-direction.js';
import {insideArea} from './world-library.js';

const post=[[0,0,0,'Cobble'],[0,1,0,'Planks'],[0,2,0,'Torch']];
const arch=[],camp=[];
for(const x of [-1,1]){
 for(let y=0;y<3;y++)arch.push([x,y,0,y?'Planks':'Cobble']);
 for(const z of [0,2])for(let y=0;y<2;y++)camp.push([x,y,z,y?'Planks':'Cobble']);
 camp.push([x,0,1,'Planks']);
}
for(let x=-1;x<=1;x++){
 arch.push([x,3,0,'Planks']);
 for(let z=0;z<=2;z++)camp.push([x,2,z,'Planks']);
}
arch.push([0,4,0,'Torch']);
camp.push([0,0,2,'Planks'],[0,1,2,'Torch']);
// Original, open-front expedition structures. Existing plan indices are stable.
const relay=[],depot=[],pavilion=[];
for(const x of [-2,2]){
 for(let y=0;y<3;y++)relay.push([x,y,1,y===0?'Stone Bricks':'Planks']);
 relay.push([x,3,1,'Stone Bricks'],[x,4,1,'Lantern']);
}
for(let x=-1;x<=1;x++)relay.push([x,3,1,x===0?'Glass':'Planks']);
relay.push([0,4,1,'Lantern']);
for(const x of [-1,1]){
 for(let z=0;z<=3;z+=3)depot.push([x,0,z,'Cobble'],[x,1,z,'Planks']);
}
for(let x=-1;x<=1;x++)for(let z=0;z<=3;z++)depot.push([x,2,z,'Planks']);
depot.push([0,0,3,'Furnace'],[-1,0,2,'Crafting Table'],[1,0,2,'Chest'],[0,3,1,'Lantern']);
depot.push([0,1,3,'Glass']);
for(const x of [-2,2])for(const z of [0,4]){
 pavilion.push([x,0,z,'Stone Bricks'],[x,1,z,'Planks'],[x,2,z,'Planks']);
}
for(let x=-2;x<=2;x++)for(let z=0;z<=4;z++){
 if(x===-2||x===2||z===0||z===4)pavilion.push([x,3,z,'Planks']);
 else if(x===0||z===2)pavilion.push([x,3,z,'Glass']);
}
pavilion.push([-2,4,2,'Lantern'],[2,4,2,'Lantern'],[0,0,4,'Chest']);
// Append the homestead designs; existing blueprint and completion indices stay stable.
const paddock=[],conservatory=[],kitchen=[];
for(let x=-2;x<=2;x++)for(let z=0;z<=4;z++){
 if(Math.abs(x)===2||z===0||z===4)paddock.push([x,0,z,x===0&&z===0?'Oak Fence Gate':'Oak Fence']);
 if(Math.abs(x)===2||z===4){
  conservatory.push([x,0,z,'Stone Bricks'],[x,1,z,'Glass']);
 }
 conservatory.push([x,3,z,Math.abs(x)===2||z===0||z===4?'Planks':'Glass']);
}
paddock.push([-2,1,4,'Lantern'],[2,1,4,'Lantern']);
for(const x of [-2,2])for(const z of [0,4])conservatory.push([x,2,z,'Planks']);
conservatory.push([0,0,3,'Chest'],[0,4,2,'Lantern']);
for(let x=-2;x<=2;x++)for(let z=0;z<=2;z++){
 if(Math.abs(x)===2||z===2)kitchen.push([x,0,z,'Stone Bricks'],[x,1,z,'Planks']);
 kitchen.push([x,2,z,z===1&&Math.abs(x)<2?'Glass':'Planks']);
}
// Keep all stations accessible from the open front, replacing interior rear wall cells.
for(const x of [-1,0,1]){
 const i=kitchen.findIndex(p=>p[0]===x&&p[1]===0&&p[2]===2);
 kitchen[i]=[x,0,2,x===0?'Chest':'Furnace'];
}
kitchen.push([0,0,1,'Crafting Table'],[0,3,1,'Lantern']);
const terrace=[],minehead=[],storehouse=[];
for(let x=-3;x<=3;x++)for(let z=0;z<=4;z++){
 if(Math.abs(x)===3||z===0||z===4)terrace.push([x,0,z,'Stone Bricks']);
 else if(x!==0)terrace.push([x,0,z,'Dirt']);
}
terrace.push([-3,1,0,'Lantern'],[3,1,0,'Lantern']);
for(let x=-2;x<=2;x++)for(let z=0;z<=3;z++){
 if(Math.abs(x)===2||z===3){minehead.push([x,0,z,'Cobble'],[x,1,z,'Stone Bricks']);}
 minehead.push([x,2,z,'Stone Bricks']);
}
minehead.push([-1,0,2,'Chest'],[1,0,2,'Furnace'],[0,0,3,'Crafting Table'],[0,3,0,'Lantern']);
 // Replace the rear wall with the crafting station rather than overlapping cells.
minehead.splice(minehead.findIndex(c=>c[0]===0&&c[1]===0&&c[2]===3),1);
for(let x=-2;x<=2;x++)for(let z=0;z<=4;z++){
 if(Math.abs(x)===2||z===4)storehouse.push([x,0,z,'Stone Bricks'],[x,1,z,'Planks']);
 storehouse.push([x,2,z,z===2&&Math.abs(x)<2?'Glass':'Planks']);
}
storehouse.push([-1,0,3,'Chest'],[1,0,3,'Chest'],[-1,0,1,'Chest'],[1,0,1,'Chest'],[0,3,2,'Lantern']);
const bridge=[],watchtower=[],workshop=[];
for(let z=0;z<=6;z++)for(let x=-1;x<=1;x++){
 bridge.push([x,0,z,'Planks']);
 if(x!==0)bridge.push([x,1,z,'Oak Fence']);
}
bridge.push([-1,2,0,'Lantern'],[1,2,6,'Lantern']);
for(const x of [-2,2])for(const z of [0,4]){
 for(let y=0;y<4;y++)watchtower.push([x,y,z,y===0?'Stone Bricks':'Planks']);
 watchtower.push([x,5,z,'Lantern']);
}
for(let x=-2;x<=2;x++)for(let z=0;z<=4;z++){
 if(x!==0||z!==2)watchtower.push([x,4,z,'Planks']);
 if(Math.abs(x)===2||z===0||z===4)watchtower.push([x,5,z,'Oak Fence']);
}
for(const x of [-2,2])for(const z of [0,4])watchtower.splice(watchtower.findLastIndex(c=>c[0]===x&&c[1]===5&&c[2]===z&&c[3]==='Oak Fence'),1);
for(let x=-3;x<=3;x++)for(let z=0;z<=4;z++){
 if(Math.abs(x)===3||z===4)workshop.push([x,0,z,'Stone Bricks'],[x,1,z,'Glass']);
 workshop.push([x,2,z,Math.abs(x)===3||z===0||z===4?'Planks':'Glass']);
}
workshop.push([-2,0,3,'Furnace'],[-1,0,3,'Furnace'],[0,0,3,'Crafting Table'],[1,0,3,'Chest'],[2,0,3,'Chest'],[0,3,2,'Lantern']);
export const plans=[
 {name:'Signal post',description:'A small illuminated trail marker.',parts:post},
 {name:'Trail arch',description:'A gateway to mark your route.',parts:arch},
 {name:'Scout shelter',description:'A compact roofed rest point.',parts:camp},
 {name:'Horizon relay',description:'A pair of lit towers and a glass signal span.',parts:relay},
 {name:'Wayfarer depot',description:'A covered crafting, smelting and storage station.',parts:depot},
 {name:'Starglass pavilion',description:'A spacious gathering shelter with glowing lanterns and a glass roof.',parts:pavilion},
 {name:'Reed paddock',description:'A fenced enclosure and gate for feeding and breeding land animals.',parts:paddock},
 {name:'Seed conservatory',description:'A bright sheltered growing area with room for garden beds and seed storage.',parts:conservatory},
 {name:'Hearth kitchen',description:'A compact two-furnace cooking station with crafting and storage.',parts:kitchen},
 {name:'Irrigation terrace',description:'Six garden rows with an open central water channel; add water and till the soil.',parts:terrace},
 {name:'Minehead bunker',description:'A stone shelter with crafting, smelting and storage near a dungeon entrance.',parts:minehead},
 {name:'Crew storehouse',description:'A covered communal storage shelter with four player-built chests.',parts:storehouse},
 {name:'River bridge',description:'A seven-block crossing with fenced edges and lighting.',parts:bridge},
 {name:'Survey watchtower',description:'Elevated lookout platform with a central access opening.',parts:watchtower},
 {name:'Grand workshop',description:'A glass-roof community crafting and storage hall.',parts:workshop}
];
export const isMaterial=(need,have)=>have===need||need==='Oak Fence Gate'&&baseItemName(have)===need||need==='Planks'&&typeof have==='string'&&have.endsWith(' Planks');
export function materialCount(stock,need){
 let count=0;
 for(const [name,n] of stock??[])if(isMaterial(need,name)&&Number.isSafeInteger(n)&&n>0)count+=n;
 return count;
}
// One record per design, not repeated rewards or free inventory. The caller
// checks that every plan cell is in a loaded chunk before inspecting it.
export function constructionLog(saved){
 const completed=new Set(Array.isArray(saved)?saved.slice(0,128).filter(i=>Number.isSafeInteger(i)&&plans[i]):[]);
 return {has:i=>completed.has(i),get count(){return completed.size},snapshot:()=>[...completed].sort((a,b)=>a-b),
  record(index,done,total){
   if(!Number.isSafeInteger(index)||!plans[index]||completed.has(index)||total!==plans[index].parts.length||done!==total)return false;
   completed.add(index);return true;
  }
 };
}
export function anchor(index,p,yaw){
 const turn=(Math.round(yaw*2/Math.PI)%4+4)%4;
 return {index,turn,x:Math.round(p.x),z:Math.round(p.z),y:Math.round(p.y-1.62+.5)};
}
export function blueprint(a,limit){
 if(!a||![a.index,a.turn,a.x,a.y,a.z].every(Number.isSafeInteger)||a.turn<0||a.turn>3||!plans[a.index])return null;
 const [fx,fz]=[[0,-1],[-1,0],[0,1],[1,0]][a.turn];
 const cells=plans[a.index].parts.map(([side,h,forward,need])=>{
  const x=a.x+fx*(2+forward)-fz*side,z=a.z+fz*(2+forward)+fx*side;
  return {x,y:a.y+h,z,need};
 });
 return cells.every(c=>insideArea(c.x,c.z,limit)&&Math.max(Math.abs(c.x),Math.abs(c.z))<999999&&c.y>=-9&&c.y<=55)?cells:null;
}
export function inspectPlan(cells,read){
 const missing=[],needed=new Map();
 for(const c of cells){
  const have=read(c.x,c.y,c.z);
  if(isMaterial(c.need,have))continue;
  missing.push({...c,have});
  needed.set(c.need,(needed.get(c.need)||0)+1);
 }
 const layer=Math.min(...missing.map(c=>c.y));
 return {done:cells.length-missing.length,needed,layer:missing.filter(c=>c.y===layer)};
}
