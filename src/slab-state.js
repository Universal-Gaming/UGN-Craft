// Local slab construction states are appended to the block registry.
// Every state uses the existing slab's material, recipe and item identity.
const suffixes={upper:' [Upper]',joined:' [Joined]'};
export function slabStateName(name,state){return name+(suffixes[state]??'')}
export function slabBaseName(name){return typeof name==='string'?name.replace(/ \[(Upper|Joined)\]$/,''):name}
export function slabStateFromName(name){return typeof name==='string'&&name.endsWith(suffixes.upper)?'upper':typeof name==='string'&&name.endsWith(suffixes.joined)?'joined':null}
export function slabHalf(block){return block?.shape==='slab'?'lower':block?.slabState==='upper'?'upper':null}
export function isLocalBuildState(block){return Boolean(block?.directional||block?.slabState)}
export function slabPieces(block){return block?.slabState==='joined'?2:1}
export function slabVariants(blocks){
 return blocks.filter(b=>b.shape==='slab'&&!b.slabState).flatMap(b=>[
  {...b,name:slabStateName(b.name,'upper'),baseName:b.name,shape:'slabUpper',slabState:'upper',internal:true},
  {...b,name:slabStateName(b.name,'joined'),baseName:b.name,shape:'slabJoined',slabState:'joined',internal:true}
 ]);
}
