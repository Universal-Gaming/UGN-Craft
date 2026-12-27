// Split the footprint at block seams so a shadow never bridges an open ledge.
export function footprint(p,radius,world,blocks,emit){
 const {x,y,z}=p;
 const top=Math.floor(y-.5+.24);
 const left=x-radius,right=x+radius,near=z-radius,far=z+radius;
 for(let i=Math.floor(left+.5);i<=Math.floor(right+.5);i++){
  for(let j=Math.floor(near+.5);j<=Math.floor(far+.5);j++){
   const a=Math.max(left,i-.5),b=Math.min(right,i+.5),c=Math.max(near,j-.5),d=Math.min(far,j+.5);
   if(a>=b||c>=d)continue;
   for(let h=top;h>=top-1;h--){
    const block=blocks[world.get(i+','+h+','+j)];
    if(!block||block.shape==='plant')continue;
    if(block.shape||block.fluid||block.name==='Water'||block.name==='Lava')break;
    emit(a,b,c,d,h+.509,(a-left)/(2*radius),(b-left)/(2*radius),(c-near)/(2*radius),(d-near)/(2*radius),h===top?1:.38);
    break;
   }
  }
 }
}
