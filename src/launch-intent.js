// Discord's frame and instance identifiers are not a world selection.
export const selectionKeys=['play','seed','mode','world_id','room','server'];
export function hasWorldSelection(params){return selectionKeys.some(key=>params.has(key))}
export function titleUrl(value){
 const url=new URL(value);
 for(const key of [...selectionKeys,'world_size','world_preset','name'])url.searchParams.delete(key);
 return url;
}
