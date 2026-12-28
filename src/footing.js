// Test the inset corners of the player's footprint, just below the feet.
// The block centers are at integer coordinates. Leave a small lip for building.
export function supported(p,solid){
 const y=Math.floor(p.y-1.62+.5-.12);
 for(const dx of [-.24,.24])for(const dz of [-.24,.24]){
  if(solid(Math.floor(p.x+dx+.5),y,Math.floor(p.z+dz+.5)))return true;
 }
 return false;
}
export function safeAxis(p,axis,delta,solid,support=supported){
 const trial={x:p.x,y:p.y,z:p.z};
 const steps=Math.ceil(Math.abs(delta)/.04);
 let safe=0;
 for(let i=1;i<=steps;i++){
  trial[axis]=p[axis]+delta*i/steps;
  if(!support(trial,solid))break;
  safe=delta*i/steps;
 }
 return safe;
}

// Probe only after actual horizontal contact. The normal jump impulse
// determines the entire arc, including collision and landing.
export function canVaultStep(p,dx,dz,solid,overlaps,hazard,support=supported){
 const length=Math.hypot(dx,dz);
 if(!length||!support(p,solid)||overlaps({...p,y:p.y+1.25}))return false;
 const x=p.x+.65*dx/length,z=p.z+.65*dz/length;
 const y=Math.round(p.y-1.62+.5);
 if(!solid(Math.round(x),y,Math.round(z)))return false;
 if(overlaps({x,z,y:p.y+1})||overlaps({x,z,y:p.y+1.25}))return false;
 for(const a of [-.29,.29])for(const b of [-.29,.29]){
  for(let h=y;h<=y+2;h++)if(hazard(Math.round(x+a),h,Math.round(z+b)))return false;
 }
 return true;
}
