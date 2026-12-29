// Original homestead outposts use only existing block IDs. One 7×7 footprint
// per qualifying chunk; build only on reasonably level dry ground.
export const homesteadKinds=['Reed Lodge','Prism Lookout','Harvest Depot'];
export function homesteadParts(kind){
 if(!homesteadKinds.includes(kind))return [];
 const parts=new Map(),put=(x,y,z,name)=>parts.set([x,y,z].join(','),[x,y,z,name]);
 for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)put(x,0,z,'Cobble');
 if(kind==='Reed Lodge'){
  for(const x of [-3,3])for(let z=-3;z<=3;z++)for(let y=1;y<=3;y++)put(x,y,z,y===1?'Woven Reed Panel':'Oak Planks');
  for(let x=-2;x<=2;x++)for(let y=1;y<=3;y++)put(x,y,-3,y===2?'Glass':'Woven Reed Panel');
  for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)put(x,4,z,x===0?'Glass':'Oak Planks');
  put(-2,1,-2,'Red Bed');put(-2,1,1,'Furnace');put(0,5,0,'Lantern');
 }else if(kind==='Prism Lookout'){
  for(const x of [-3,3])for(const z of [-3,3]){
   for(let y=1;y<=4;y++)put(x,y,z,y===1?'Stone Bricks':'Oak Planks');
   put(x,5,z,'Stellar Lantern');
  }
  for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)if(Math.abs(x)===3||Math.abs(z)===3||x===0||z===0)put(x,4,z,'Aurora Mosaic');
  put(0,5,0,'Stellar Lantern');put(-2,1,-2,'Crafting Table');
 }else{
  for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)if(Math.abs(x)===3||z===-3){
   put(x,1,z,'Stone Bricks');put(x,2,z,z===-3?'Oak Planks':'Glass');
  }
  for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)put(x,3,z,Math.abs(x)===3||Math.abs(z)===3?'Oak Planks':'Glass');
  put(-2,1,-2,'Crafting Table');put(-1,1,-2,'Furnace');put(0,1,-2,'Furnace');put(0,4,0,'Lantern');
 }
 put(2,1,-2,'Chest');return [...parts.values()];
}
export function buildHomesteadSite(area,site,blocks,ids,sample){
 const parts=homesteadParts(site.kind);
 if(!parts.length||parts.some(p=>!ids.has(p[3])))return false;
 const columns=[];let low=Infinity,high=-Infinity;
 for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){
  const x=site.x+dx,z=site.z+dz,h=sample(x,z).h;
  if(!Number.isInteger(h)||h<4||h>49)return false;
  const base=blocks[area.get([x,h,z].join(','))];
  if(!base||base.fluid||base.shape||/Water|Lava|Log|Leaves/.test(base.name))return false;
  columns.push({x,z,h});low=Math.min(low,h);high=Math.max(high,h);
 }
 if(high-low>3)return false;
 for(const {x,z,h} of columns){
  for(let y=h+1;y<high;y++)area.set([x,y,z].join(','),ids.get('Cobble'));
  for(let y=high+1;y<=high+6;y++)area.delete([x,y,z].join(','));
 }
 for(const [x,y,z,name] of parts)area.set([site.x+x,high+y,site.z+z].join(','),ids.get(name));
 return true;
}
