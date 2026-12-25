export function persistence(seed,world,blocks){
const key='ugncraft-world-v5:'+seed;const edits=new Map();let dirty=false;let error='';
try{const data=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(data))for(const [pos,name] of data){if(!/^-?\d+,-?\d+,-?\d+$/.test(pos))continue;if(name===null){world.delete(pos);edits.set(pos,null);}else{const id=blocks.findIndex(b=>b.name===name);if(id>=0){world.set(pos,id);edits.set(pos,name);}}}}catch(e){error='Local save unavailable';}
const label=document.createElement('div');label.style.cssText='font-size:11px;opacity:.8;margin-top:5px';document.querySelector('#hud').append(label);
function flush(){if(!dirty)return;try{localStorage.setItem(key,JSON.stringify([...edits]));dirty=false;error='';}catch(e){error='Save failed: storage unavailable';}label.textContent=error||'World saved locally · Seed '+seed;}
label.textContent=error||'Local world · Seed '+seed;setInterval(flush,1500);addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
return {applyChunk(cx,cz){for(const [pos,name] of edits){const [x,y,z]=pos.split(',').map(Number);if(Math.floor(x/16)!==cx||Math.floor(z/16)!==cz)continue;if(name===null)world.delete(pos);else{const id=blocks.findIndex(b=>b.name===name);if(id>=0)world.set(pos,id);}}},record(pos,id){edits.set(pos,id===null?null:blocks[id].name);dirty=true;label.textContent='Saving world…';}};
}
