import {rotateBox} from './build-direction.js';
// Collision matches the existing half-block geometry without changing block
// identities. Unconverted shapes retain the established solid-cell rules.
export const EYE=1.62,HEAD=.18,RADIUS=.29,EPS=.001;
const full=[[-.5,-.5,-.5,.5,.5,.5]],slab=[[-.5,-.5,-.5,.5,0,.5]],
 upperSlab=[[-.5,0,-.5,.5,.5,.5]],stairs=[...slab,[-.5,0,-.5,.5,.5,0]],carpet=[[-.5,-.5,-.5,.5,-.44,.5]],none=[];
// Directional stairs reproduce their actual two-step surface. Thin door
// panels and trapdoors use their visible closed bounds; older IDs retain
// established collision. Open panels keep the existing walk-through rule.
const directionalBounds={
 stairs,door:[[-.5,-.5,-.5,.5,.5,-.35]],
 gate:[[-.5,-.5,-.12,.5,.5,.12]],trapdoor:[[-.5,-.5,-.5,.5,-.35,.5]]
};
const turned=new Map();
function orientedBounds(block){
 const key=block.shape+':'+block.turn;
 if(!turned.has(key))turned.set(key,directionalBounds[block.shape].map(b=>rotateBox(b,block.turn)));
 return turned.get(key);
}
export function collisionBoxes(id,block){
 if(id===undefined||id===null||id===8||block?.fluid||['button','plate','plant'].includes(block?.shape)||['Ladder','Scaffolding'].includes(block?.name)||block?.open)return none;
 if(block?.directional&&directionalBounds[block.shape])return orientedBounds(block);
 return block?.shape==='slabUpper'?upperSlab:block?.shape==='slab'?slab:block?.shape==='stairs'?stairs:block?.shape==='carpet'?carpet:full;
}
const cell=n=>Math.floor(n+.5);
const intersects=(a,b,c,d)=>a<d-EPS&&b>c+EPS;
export function blockOverlapsPlayer(id,block,x,y,z,p){
 const lo=p.y-EYE,hi=p.y+HEAD;
 return collisionBoxes(id,block).some(b=>intersects(p.x-RADIUS,p.x+RADIUS,x+b[0],x+b[3])&&intersects(lo,hi,y+b[1],y+b[4])&&intersects(p.z-RADIUS,p.z+RADIUS,z+b[2],z+b[5]));
}
export function playerOverlaps(world,blocks,p){
 const lo=p.y-EYE,hi=p.y+HEAD;
 for(let x=cell(p.x-RADIUS+EPS);x<=cell(p.x+RADIUS-EPS);x++)
 for(let z=cell(p.z-RADIUS+EPS);z<=cell(p.z+RADIUS-EPS);z++)
 for(let y=cell(lo+EPS);y<=cell(hi-EPS);y++){
  const id=world.get([x,y,z].join(','));
  if(blockOverlapsPlayer(id,blocks[id],x,y,z,p))return true;
 }
 return false;
}
export function standingSurface(world,blocks,p,min,max,radius=RADIUS){
 let top=null;
 for(let x=cell(p.x-radius+EPS);x<=cell(p.x+radius-EPS);x++)
 for(let z=cell(p.z-radius+EPS);z<=cell(p.z+radius-EPS);z++)
 for(let y=cell(min-.5-EPS);y<=cell(max+.5+EPS);y++){
  const id=world.get([x,y,z].join(','));
  for(const b of collisionBoxes(id,blocks[id])){
   const h=y+b[4];
   if(h>=min-EPS&&h<=max+EPS&&intersects(p.x-radius,p.x+radius,x+b[0],x+b[3])&&intersects(p.z-radius,p.z+radius,z+b[2],z+b[5]))top=top===null?h:Math.max(top,h);
  }
 }
 return top;
}
export function playerSupported(world,blocks,p,tolerance=.12,radius=RADIUS){
 const feet=p.y-EYE;return standingSurface(world,blocks,p,feet-tolerance,feet+EPS,radius)!==null;
}
export function halfStep(world,blocks,current,next){
 const feet=current.y-EYE,top=standingSurface(world,blocks,next,feet+EPS*2,feet+.505);
 if(top===null)return null;
 const raised={...current,y:top+EYE},candidate={...next,y:raised.y};
 if(playerOverlaps(world,blocks,raised)||playerOverlaps(world,blocks,candidate))return null;
 return raised.y;
}
// Legacy clients saved the eye above the old full-cell top. Settle only
// the precise half-slab or thin-carpet gap, not arbitrary midair positions.
export function settleLegacySurface(world,blocks,p){
 if(playerOverlaps(world,blocks,p)||playerSupported(world,blocks,p))return null;
 const feet=p.y-EYE;let top=standingSurface(world,blocks,p,feet-.515,feet-.485);
 if(top===null||Math.abs(top-Math.round(top))>EPS){
  top=standingSurface(world,blocks,p,feet-.955,feet-.925);
  if(top===null||Math.abs(top+.44-Math.round(top+.44))>EPS)return null;
 }
 const next={...p,y:top+EYE};
 return playerOverlaps(world,blocks,next)?null:next;
}
