const validName=n=>typeof n==='string'&&n.length>0&&n.length<=48;
const validCoordinate=n=>Number.isFinite(n)&&Math.abs(n)<1e6;
function visitPoint(p){
 if(!p||!validCoordinate(p.x)||!validCoordinate(p.z))return null;
 const point={x:Math.round(p.x),z:Math.round(p.z)};
 if(validCoordinate(p.y))point.y=Math.round(p.y);
 return point;
}
export function discoveries(saved=[],savedVisits=[]){
 const found=new Set(Array.isArray(saved)?saved.filter(n=>typeof n==='string'&&n.length<=48).slice(0,32):[]);
 const locations=new Map();
 if(Array.isArray(savedVisits))for(const row of savedVisits.slice(0,32)){
  if(!Array.isArray(row)||row.length!==2)continue;
  const [name,raw]=row,point=visitPoint(raw);
  if(found.has(name)&&validName(name)&&point&&!locations.has(name))locations.set(name,point);
 }
 return {found,locations,enter(name,position){
  if(!validName(name))return 0;
  const first=!found.has(name);
  if(first){if(found.size>=32)return 0;found.add(name);}
  const point=visitPoint(position);
  if(point&&!locations.has(name))locations.set(name,point);
  return first?(found.size===4?25:5):0;
 },destination(name){
  const p=locations.get(name);return p?{name:'First visit: '+name,...p,region:true}:null;
 },snapshotLocations:()=>[...locations].map(([name,p])=>[name,{...p}])};
}
