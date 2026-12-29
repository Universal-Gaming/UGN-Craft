import {deepGround} from '../src/abyss.js';
import {occludes} from '../src/encounters.js';
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {blocks,generateChunk} from '../src/world.js';
import {population} from '../src/population.js';
export function habitat(dir,key,seed,edits,wild=false,vault=false,preset=vault?'vaults':wild?'wilds':'classic'){
 const folder=dir+'/.populations';mkdirSync(folder,{recursive:true});
 const file=folder+'/'+key+'.json';let state;
 try{state=JSON.parse(readFileSync(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
 seed=state?.seed??seed;let day=state?.day??.23;
 const chunks=new Map(),ids=new Map(blocks.map((b,i)=>[b.name,i]));
 function at(x,z){
  x=Math.round(x);z=Math.round(z);const cx=Math.floor(x/16),cz=Math.floor(z/16),k=cx+','+cz;
  if(!chunks.has(k)){if(chunks.size>=32)chunks.delete(chunks.keys().next().value);chunks.set(k,generateChunk(seed,cx,cz,preset))}
  return chunks.get(k);
 }
 function solid(x,y,z){
  const pos=[x,y,z].join(',');
  return occludes(blocks[edits.has(pos)?ids.get(edits.get(pos)):at(x,z).get(pos)]);
 }
 function ground(x,z,hint){
  x=Math.round(x);z=Math.round(z);const chunk=at(x,z);
  if(preset==='abyss'&&Number.isFinite(hint))return deepGround((a,y,b)=>{const pos=[a,y,b].join(',');return blocks[edits.has(pos)?ids.get(edits.get(pos)):chunk.get(pos)]},x,z,hint);
  for(let y=55;y>=-9;y--){const pos=x+','+y+','+z,id=edits.has(pos)?ids.get(edits.get(pos)):chunk.get(pos);
   if(id===undefined||blocks[id]?.shape)continue;
   return id===8||/Log|Leaves|Lava/.test(blocks[id]?.name)?null:y+.5;
  }
  return null;
 }
 const sim=population({ground,solid,seed,state,wild,vault,frontier:wild,homestead:preset==='homestead',riftlands:preset==='crownlands'?'crownlands':preset==='riftlands',abyss:preset==='abyss'});
 return {sim,seed,read(x,y,z){
  const pos=[x,y,z].join(',');
  return edits.has(pos)?edits.get(pos):blocks[at(x,z).get(pos)]?.name;
 },get day(){return day},tick(players,hurt){
  day=(day+.1/480)%1;sim.step(.1,players,Math.min(1,Math.max(0,(Math.sin(day*Math.PI*2)+.15)*2)),hurt);
 },save(){writeFileSync(file+'.tmp',JSON.stringify({seed,day,...sim.snapshot()}));renameSync(file+'.tmp',file)}};
}
