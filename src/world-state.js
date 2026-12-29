// Portable named-world state. Never enumerate browser storage or copy credentials.
// Keep this list explicit when adding a new per-world persistence feature.
export const worldLibraryKey='ugncraft-world-library-v1';
export const worldStateSlots=Object.freeze([
 'world-v5','atlas-v1','bed','chests','crafting-stock','creative-bar','expedition-v1',
 'farm','starfall-v1','mobs-v1','objective-v1','perk-v1','sightings-v1','survival-bar','survival-stock',
 'build-v1','build-record-v1','commissions-v1','honors-v1','tidecast-v1','trials-v1','trail-color-v1','vitals','xp',
 'crafting-stock:plan','crafting-stock:armor','crafting-stock:wear',
 'survival-stock:plan','survival-stock:armor','survival-stock:wear','survival-stock:integrity','chests:looted','checkpoint-v1'
]);
export function worldStateKey({id,seed,mode},slot){
 if(!worldStateSlots.includes(slot))throw new Error('Unknown world state slot');
 const scope=':'+seed+':world:'+id;
 if(slot==='checkpoint-v1')return 'ugncraft-checkpoint-v1:'+seed+':'+mode+':world:'+id;
 const [prefix,suffix]=slot.split(':');
 return 'ugncraft-'+prefix+scope+(suffix?':'+suffix:'');
}
export const worldStateKeys=world=>worldStateSlots.map(slot=>worldStateKey(world,slot));
