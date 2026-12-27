export const sprouts=new Map(['Oak','Birch','Spruce','Cherry','Pale Oak','Mangrove'].map(wood=>[wood+(wood==='Mangrove'?' Propagule':' Sapling'),wood]));
export function growTree(pos,read,actors=[],inside=()=>true){
 const wood=sprouts.get(read(...pos));
 if(!wood)return {error:'Plant a sapling first'};
 const [x,y,z]=pos;
 if(!['Grass','Dirt','Farmland','Mud','Moss Block'].includes(read(x,y-1,z)))return {error:'Needs soil below'};
 const height=({Birch:5,Spruce:6,'Pale Oak':5})[wood]||4;
 const edits=[];
 function add(dx,h,dz,kind){
  const a=x+dx,b=y+h,c=z+dz;
  if(b>55||b< -9||!inside(a,c)||h>0&&read(a,b,c)!=null)return false;
  if(actors.some(p=>p&&Math.abs(p.x-a)<.82&&Math.abs(p.z-c)<.82&&p.y>b-.7&&p.y<b+2.15))return false;
  edits.push({pos:[a,b,c].join(','),name:wood+' '+kind});
  return true;
 }
 for(let h=0;h<height;h++)if(!add(0,h,0,'Log'))return {error:'Clear the trunk area'};
 const rings=({Spruce:[2,1,1,0],Cherry:[2,2,1],Mangrove:[2,2,1],Birch:[1,1,0]})[wood]||[2,1,0];
 for(const [i,r] of rings.entries()){
  const h=height-rings.length+1+i;
  for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
   if((!a&&!b&&h<height)||Math.abs(a)+Math.abs(b)>r+1)continue;
   if(!add(a,h,b,'Leaves'))return {error:'Clear space around the crown'};
  }
 }
 return {edits,wood};
}
