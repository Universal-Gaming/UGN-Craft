// A bounded, visual-only summary of confirmed pickups. No inventory state.
export function pickupFeed(lifetime=2.7,limit=5){
 const rows=new Map();let now=0;
 return {
  record(name,count=1){
   if(typeof name!=='string'||!name||!Number.isSafeInteger(count)||count<1)return false;
   const previous=rows.get(name),total=(previous?.until>now?previous.count:0)+count;
   rows.delete(name);rows.set(name,{name,count:Math.min(Number.MAX_SAFE_INTEGER,total),until:now+lifetime});
   while(rows.size>limit)rows.delete(rows.keys().next().value);return true;
  },
  advance(dt){if(!Number.isFinite(dt)||dt<=0)return false;now+=dt;let changed=false;for(const [key,row] of rows)if(row.until<=now){rows.delete(key);changed=true}return changed;},
  entries(){return [...rows.values()].reverse().map(({name,count})=>({name,count}));}
 };
}
