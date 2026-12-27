import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {blocks,generateChunk} from '../src/world.js';
import {population} from '../src/population.js';
export function habitat(dir,key,seed,edits){
 const folder=dir+'/.populations';mkdirSync(folder,{recursive:true});
 const file=folder+'/'+key+'.json';let state;
 try{state=JSON.parse(readFileSync(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
 seed=state?.seed??seed;let day=state?.day??.23;
 const chunks=new Map(),ids=new Map(blocks.map((b,i)=>[b.name,i]));
 function ground(x,z){
  x=Math.round(x);z=Math.round(z);const cx=Math.floor(x/16),cz=Math.floor(z/16),k=cx+','+cz;
  if(!chunks.has(k)){if(chunks.size>=32)chunks.delete(chunks.keys().next().value);chunks.set(k,generateChunk(seed,cx,cz))}
  const chunk=chunks.get(k);
  for(let y=55;y>=-9;y--){const pos=x+','+y+','+z,id=edits.has(pos)?ids.get(edits.get(pos)):chunk.get(pos);
   if(id===undefined||blocks[id]?.shape)continue;
   return id===8||/Log|Leaves|Lava/.test(blocks[id]?.name)?null:y+.5;
  }
  return null;
 }
 const sim=population({ground,seed,state});
 return {sim,seed,get day(){return day},tick(players,hurt){
  day=(day+.1/480)%1;sim.step(.1,players,Math.min(1,Math.max(0,(Math.sin(day*Math.PI*2)+.15)*2)),hurt);
 },save(){writeFileSync(file+'.tmp',JSON.stringify({seed,day,...sim.snapshot()}));renameSync(file+'.tmp',file)}};
}
