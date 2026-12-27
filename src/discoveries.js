export function discoveries(saved=[]){
 const found=new Set(Array.isArray(saved)?saved.filter(n=>typeof n==='string'&&n.length<=48).slice(0,32):[]);
 return {found,enter(name){
  if(!name||found.has(name)||found.size>=32)return 0;
  found.add(name);
  return found.size===4?25:5;
 }};
}
