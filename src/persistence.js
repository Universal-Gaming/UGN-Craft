export function persistence(seed,world,blocks){
const key='ugncraft-world-v5:'+seed;const edits=new Map(),byChunk=new Map();function index(pos,name){const [x,,z]=pos.split(',').map(Number),k=Math.floor(x/16)+','+Math.floor(z/16);if(!byChunk.has(k))byChunk.set(k,new Map());byChunk.get(k).set(pos,name);edits.set(pos,name);}let dirty=false;let error='';
try{const data=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(data))for(const [pos,name] of data){if(!/^-?\d+,-?\d+,-?\d+$/.test(pos))continue;if(name===null){world.delete(pos);index(pos,null);}else{const id=blocks.findIndex(b=>b.name===name);if(id>=0){world.set(pos,id);index(pos,name);}}}}catch(e){error='Local save unavailable';}
const label=document.createElement('div');label.style.cssText='font-size:11px;opacity:.8;margin-top:5px';document.querySelector('#hud').append(label);
function flush(){if(!dirty)return;try{localStorage.setItem(key,JSON.stringify([...edits]));dirty=false;error='';}catch(e){error='Save failed: storage unavailable';}label.textContent=error||'World saved locally · Seed '+seed;}
label.textContent=error||'Local world · Seed '+seed;setInterval(flush,1500);addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
return {flush,applyChunk(cx,cz){for(const [pos,name] of byChunk.get(cx+','+cz)||[]){if(name===null)world.delete(pos);else{const id=blocks.findIndex(b=>b.name===name);if(id>=0)world.set(pos,id);}}},record(pos,id){index(pos,id===null?null:blocks[id].name);dirty=true;label.textContent='Saving world…';}};
}
