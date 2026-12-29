import {mkdirSync,readFileSync,writeFileSync,renameSync,statSync} from 'node:fs';
import {crops,farmState,irrigatedPlot,CROP_DURATION} from '../src/farming.js';
import {FARM_VERSION,FARM_LIMIT,FARM_RECEIPTS,cropFood,farmOp,validFarmRows} from '../src/farm-protocol.js';
import {constructionToken} from '../src/construction-protocol.js';
import {chestPosition} from '../src/shared-chest-protocol.js';

const validRoom=k=>typeof k==='string'&&/^(?:(?:wilds|vaults|homestead|riftlands|abyss|crownlands)\.-?\d+\.)?[a-zA-Z0-9_-]{1,48}$/.test(k);
const validReceipt=r=>r?.type==='build-receipt'&&constructionToken(r.id)&&['accepted','rejected'].includes(r.status);
const validState=s=>s?.version===FARM_VERSION&&Number.isSafeInteger(s.revision)&&s.revision>=0&&validFarmRows(s.rows)&&Array.isArray(s.receipts)&&s.receipts.length<=FARM_RECEIPTS&&s.receipts.every(validReceipt)&&new Set(s.receipts.map(r=>r.id)).size===s.receipts.length;
const empty=()=>({version:FARM_VERSION,revision:0,rows:[],receipts:[]});
export function roomFarm(dir,worlds,clock=Date.now){
 const folder=dir+'/.farms',cache=new Map();
 const path=key=>{if(!validRoom(key))throw Error('Invalid farm room');return folder+'/'+key+'.json'};
 function write(key,state){
  mkdirSync(folder,{recursive:true});const file=path(key);
  writeFileSync(file+'.tmp',JSON.stringify(state),{mode:0o600});renameSync(file+'.tmp',file);cache.set(key,state);
 }
 function load(key){
  let s=cache.get(key);
  if(!s){try{const file=path(key);if(statSync(file).size>1024*1024)throw Error('Farm save too large');s=JSON.parse(readFileSync(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;s=empty()}
   if(!validState(s))throw Error('Invalid farm save');if(cache.size>=32)cache.delete(cache.keys().next().value);cache.set(key,s);
  }
  if(s.pending){
   const p=s.pending;if(!chestPosition(p.pos)||!(p.name===null||typeof p.name==='string')||!validState(p.next)||p.next.pending)throw Error('Invalid farm transaction');
   // Terrain is committed atomically by worldState. Complete the journal only
   // if the matching terrain mutation reached disk; otherwise keep old rows.
   const {pending,...before}=s;
   const done=worlds.get(key).has(p.pos)&&worlds.get(key).get(p.pos)===p.name?p.next:before;
   write(key,done);s=done;
  }
  return s;
 }
 const soil=pos=>{const [x,y,z]=pos.split(',').map(Number);return [x,y-1,z].join(',')};
 function migrate(key,s,read){
  const rows=new Map(s.rows),now=clock();let changed=false;
  for(const [pos,row] of rows)if(read(...pos.split(',').map(Number))!==crops[row.food]){rows.delete(pos);changed=true}
  // Legacy crops had client-local timers. Adopt only real terrain edits over
  // farmland; start a fresh timer rather than trusting a player's clock.
  for(const [pos,name] of worlds.get(key)){
   if(rows.size>=FARM_LIMIT)break;
   const food=cropFood.get(name);if(!food||rows.has(pos)||read(...soil(pos).split(',').map(Number))!=='Farmland')continue;
   rows.set(pos,{food,ready:now+CROP_DURATION});changed=true;
  }
  if(changed){s={...s,revision:s.revision+1,rows:[...rows]};write(key,s)}
  return s;
 }
 function current(key,read){return migrate(key,load(key),read)}
 function snapshot(key,read){const s=current(key,read);return {type:'farm-state',revision:s.revision,now:clock(),rows:s.rows}}
 function receipt(key,id){return load(key).receipts.find(r=>r.id===id)}
 function protectedEdit(key,m){
  if(!chestPosition(m.pos))return false;
  const map=worlds.get(key),[x,y,z]=m.pos.split(',').map(Number);
  const before=map.get(m.pos),below=map.get([x,y-1,z].join(',')),above=map.get([x,y+1,z].join(','));
  // A hosted farm must not be changed by optimistic legacy edit packets.
  return cropFood.has(before)&&below==='Farmland'||before==='Farmland'&&cropFood.has(above)||cropFood.has(m.name)&&below==='Farmland';
 }
 function act(key,m,read){
  if(!farmOp(m.op)||!constructionToken(m.id)||!chestPosition(m.pos))return {type:'build-receipt',id:m.id,status:'rejected',reason:'Invalid farm request'};
  let s=current(key,read);const prior=s.receipts.find(r=>r.id===m.id);if(prior)return prior;
  const [x,y,z]=m.pos.split(',').map(Number),now=clock(),currentBlock=read(x,y,z)??null,ground=read(x,y-1,z),crop=farmState(s.rows);
  let nextName=currentBlock,food=null,count=0,advance=0,reason=null,terrain=false;
  const row=crop.inspect(m.pos,currentBlock,now);
  if(m.expected!==currentBlock)reason='Plot changed · try again';
  else if(m.op==='farm-till'){
   if(!['Grass','Dirt'].includes(currentBlock)||read(x,y+1,z)!=null||m.name!=='Farmland')reason='Choose exposed soil';
   else{nextName='Farmland';terrain=true}
  }else if(m.op==='farm-plant'){
   food=cropFood.get(m.name);
   if(!food||currentBlock!==null||ground!=='Farmland'||s.rows.length>=FARM_LIMIT||!crop.canPlant(m.pos,food))reason='Planting space unavailable';
   else{crop.plant(m.pos,food,now,irrigatedPlot(read,x,y-1,z));nextName=m.name;terrain=true}
  }else if(!row&&ground==='Farmland'&&m.op==='farm-break'&&cropFood.has(currentBlock)&&m.name===null){food=cropFood.get(currentBlock);count=1;nextName=null;terrain=true}
  else if(!row||ground!=='Farmland')reason='No shared crop here';
  else if(m.op==='farm-break'){
   const result=crop.harvest(m.pos,now,currentBlock);
   if(m.name!==null||!result)reason='Crop changed';
   else{food=result.food;count=result.count;nextName=null;terrain=true}
  }else if(m.op==='farm-reap'){
   if(m.name!==currentBlock||!crop.reap(m.pos,currentBlock,now,()=>true))reason='Crop is not ripe';
   else{food=row.food;count=2}
  }else if(m.op==='farm-water'){
   if(m.name!==currentBlock)reason='Crop changed';
   else{const r=crop.water(m.pos,currentBlock,now);if(!r.ok)reason=r.error;else{food=r.food;advance=r.advance}}
  }
  if(terrain&&!worlds.get(key).has(m.pos)&&worlds.get(key).size>=20000)reason='World edit limit reached';
  const result=reason?{type:'build-receipt',id:m.id,status:'rejected',reason}:{type:'build-receipt',id:m.id,status:'accepted',pos:m.pos,name:nextName,food,count,advance};
  const next={version:FARM_VERSION,revision:s.revision+(reason?0:1),rows:reason?s.rows:crop.snapshot(),receipts:[...s.receipts,result].slice(-FARM_RECEIPTS)};
  if(reason||!terrain){write(key,next);return result}
  // Persist intent first. A restart between the two atomic file renames
  // detects whether terrain committed and returns exactly the same receipt.
  write(key,{...s,pending:{pos:m.pos,name:nextName,next}});
  if(!worlds.edit(key,{pos:m.pos,name:nextName},true))throw Error('Farm terrain commit refused');
  write(key,next);return result;
 }
 return {snapshot,receipt,act,protectedEdit};
}
