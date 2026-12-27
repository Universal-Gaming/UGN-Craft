// Test the inset corners of the player's footprint, just below the feet.
// The block centers are at integer coordinates. Leave a small lip for building.
export function supported(p,solid){
 const y=Math.floor(p.y-1.62+.5-.12);
 for(const dx of [-.24,.24])for(const dz of [-.24,.24]){
  if(solid(Math.floor(p.x+dx+.5),y,Math.floor(p.z+dz+.5)))return true;
 }
 return false;
}
export function safeAxis(p,axis,delta,solid){
 const trial={x:p.x,y:p.y,z:p.z};
 const steps=Math.ceil(Math.abs(delta)/.04);
 let safe=0;
 for(let i=1;i<=steps;i++){
  trial[axis]=p[axis]+delta*i/steps;
  if(!supported(trial,solid))break;
  safe=delta*i/steps;
 }
 return safe;
}
