// Resolve IDs against this world's journal, never against another world's goals.
export function objective(entries,pin){
 const pinned=entries.find(g=>!g.done&&g.id===pin);
 return {goal:pinned??entries.find(g=>!g.done),pin:pinned?.id??null};
}
