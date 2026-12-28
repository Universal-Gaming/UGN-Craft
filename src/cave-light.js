// Use actual loaded cells, so player-built roofs and freshly mined skylights
// change the light without editing the world or querying the server.
export function opaqueBlock(block){
 if(!block||block.fluid||block.open||block.shape)return false;
 return !/Leaves$|Glass|Ice$|^(Water|Lava|Torch|Soul Torch|Redstone Torch|Lantern|Soul Lantern|Ladder|Scaffolding)$/.test(block.name??'');
}
const offsets=[[0,0],[2,0],[-2,0],[0,2],[0,-2]];
const clamp=n=>Math.max(0,Math.min(1,n));
export function roofExposure(world,blocks,p){
 const x=Math.round(p.x),z=Math.round(p.z),start=Math.floor(p.y+.5)+1;
 let thickness=0,covered=0;
 for(const [dx,dz] of offsets){
  let count=0;
  for(let y=start;y<start+24;y++){
   if(opaqueBlock(blocks[world.get([x+dx,y,z+dz].join(','))]))count++;
   if(count>=5)break;
  }
  if(count>0)covered++;
  thickness+=Math.min(5,count);
 }
 // A single ceiling gives mild shade; deep solid rock is substantially darker.
 return {cover:covered/offsets.length,rock:thickness/(5*offsets.length)};
}
export function caveTarget(exposure,depth){
 const underground=depth>3&&exposure.rock>.25&&exposure.cover>=.6;
 const shade=clamp(exposure.cover*.23+exposure.rock*.77);
 return {shade,underground,depth:Math.max(0,Math.round(depth))};
}
export function caveBlend(value,target,dt){
 if(!Number.isFinite(dt)||dt<=0)return value;
 const result=value+(target-value)*(1-Math.exp(-dt*4.5));
 return Math.abs(result-target)<.001?target:result;
}
// Point lights do not cast shadows. Reject a placed light whose path to the
// eye passes through an opaque full block; don't reject transparent panes,
// the luminous fixture itself, or the player's own cell.
export function lightVisible(world,blocks,from,to){
 const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z;
 const n=Math.min(40,Math.ceil(Math.hypot(dx,dy,dz)*2.5));
 const key=(x,y,z)=>[Math.round(x),Math.round(y),Math.round(z)].join(',');
 const first=key(from.x,from.y,from.z),last=key(to.x,to.y,to.z);
 let prev=first;
 for(let i=1;i<n;i++){
  const t=i/n,k=key(from.x+dx*t,from.y+dy*t,from.z+dz*t);
  if(k===prev||k===first||k===last)continue;
  if(opaqueBlock(blocks[world.get(k)]))return false;
  prev=k;
 }
 return true;
}
