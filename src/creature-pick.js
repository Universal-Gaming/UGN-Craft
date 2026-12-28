// Only actual body geometry participates in combat targeting. Warning rings
// are visual telegraphs, even when a guardian is about to strike.
export function creatureBodyMeshes(visual){
 const meshes=[];
 function add(o){
  if(o===visual.warning)return;
  if(o.isMesh)meshes.push(o);
  for(const child of o.children)add(child);
 }
 add(visual.g);
 return meshes;
}
function visible(mesh,root){
 for(let o=mesh;o;o=o.parent){if(!o.visible)return false;if(o===root)return true;}
 return false;
}
export function pickCreature(ray,visuals,range){
 if(!Number.isFinite(range)||range<=0)return undefined;
 let target;
 for(const v of visuals){
  if(!v.g.visible||v.g.position.distanceToSquared(ray.ray.origin)>(range+3)**2)continue;
  // A pose can change after the previous render, so target the current pose.
  v.g.updateWorldMatrix(true,true);
  const body=v.pickMeshes??(v.pickMeshes=creatureBodyMeshes(v));
  const hit=ray.intersectObjects(body.filter(o=>visible(o,v.g)),false)[0];
  if(hit&&hit.distance<range){range=hit.distance;target={creature:v.m,distance:hit.distance}}
 }
 return target;
}
