// Negotiated snapshot v1. The legacy protocol remains 108; the capability
// is optional, and a snapshot is never applied until its complete validated end.
export const SNAPSHOT_LIMIT=20000;
export const SNAPSHOT_BATCH=128;
export function validSnapshotEntry(entry){
 if(!Array.isArray(entry)||entry.length!==2)return false;
 const [pos,name]=entry;
 return typeof pos==='string'&&pos.length<=32&&/^-?\d+,-?\d+,-?\d+$/.test(pos)&&pos.split(',').map(Number).every(n=>Number.isSafeInteger(n)&&Math.abs(n)<1e6)
  &&(name===null||typeof name==='string'&&name.length>0&&name.length<=80);
}
export function snapshotFrames(edits){
 if(edits.size>SNAPSHOT_LIMIT)return null;
 const entries=[...edits];if(!entries.every(validSnapshotEntry))return null;
 const frames=[];
 for(let i=0;i<entries.length;i+=SNAPSHOT_BATCH)frames.push({type:'snapshot-chunk',offset:i,entries:entries.slice(i,i+SNAPSHOT_BATCH)});
 frames.push({type:'snapshot-end',count:entries.length});
 return frames;
}
export function snapshotReader(count){
 if(!Number.isSafeInteger(count)||count<0||count>SNAPSHOT_LIMIT)return null;
 const entries=new Map();let ended=false;
 return {accept(m){
  if(ended)return {error:true};
  if(m.type==='snapshot-chunk'){
   if(m.offset!==entries.size||!Array.isArray(m.entries)||!m.entries.length||m.entries.length>SNAPSHOT_BATCH||entries.size+m.entries.length>count)return {error:true};
   for(const entry of m.entries){
    if(!validSnapshotEntry(entry)||entries.has(entry[0]))return {error:true};
    entries.set(...entry);
   }
   return {pending:true};
  }
  if(m.type!=='snapshot-end'||m.count!==count||entries.size!==count)return {error:true};
  ended=true;return {entries};
 }};
}

// Compare the complete server edit map with the local cache and every
// optimistic position touched since the last successful server confirmation.
// An absent position means procedural terrain, not air; null means mined air.
export function terrainReconciliation(previous,incoming,pending,isKnown){
 const next=new Map([...incoming].filter(([,name])=>name===null||isKnown(name)));
 const changes=new Map();
 for(const pos of new Set([...previous.keys(),...next.keys(),...pending])){
  if(!pending.has(pos)&&previous.has(pos)===next.has(pos)&&previous.get(pos)===next.get(pos))continue;
  changes.set(pos,next.get(pos));
 }
 return {next,changes};
}
