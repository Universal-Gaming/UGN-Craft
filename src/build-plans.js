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
export const plans=[
 {name:'Signal post',parts:post},
 {name:'Trail arch',parts:arch},
 {name:'Scout shelter',parts:camp}
];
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
  if(have===c.need||c.need==='Planks'&&have?.endsWith(' Planks'))continue;
  missing.push({...c,have});
  needed.set(c.need,(needed.get(c.need)||0)+1);
 }
 const layer=Math.min(...missing.map(c=>c.y));
 return {done:cells.length-missing.length,needed,layer:missing.filter(c=>c.y===layer)};
}
