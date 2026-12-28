import {Color} from 'three';
import {grassTint,leafLight} from './surface-tint.js';

export function surfaceArt(seed,world,edits,blocks,wild){
 const tint=new Color();
 return (mesh,id,list)=>{
  const name=blocks[id].name,grass=name==='Grass',leaf=/Leaves$/.test(name);
  if(!grass&&(!leaf||wild))return;
  const sample=grass?grassTint(seed):null;
  for(let i=0;i<list.length;i++){
   const [x,y,z]=list[i],key=x+','+y+','+z;
   if(edits.has(key))tint.setRGB(1,1,1);
   else if(grass)tint.setRGB(...sample(x,z));
   else{
    const level=leafLight(seed,x,y,z,!world.has(x+','+(y+1)+','+z));
    tint.setRGB(level,level,level);
   }
   mesh.setColorAt(i,tint);
  }
 };
}
