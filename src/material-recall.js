import {baseItemName} from './build-direction.js';

// Read a visible block's canonical inventory identity, never its transient
// world-state variant. Unknown or unavailable blocks cannot enter a hotbar.
export function recallBlock(blocks,id,allowed=()=>true){
 const target=blocks[id];
 if(!target)return null;
 let name=baseItemName(target.name);
 if(target.name==='Switch On')name='Switch';
 else if(target.name==='Signal Lamp (Lit)')name='Signal Lamp';
 else if(target.temporary&&target.name.endsWith(' (Active)'))name=target.name.slice(0,-9);
 const canonical=blocks.findIndex(b=>b.name===name&&!b.temporary&&!b.internal);
 return canonical>=0&&allowed(name)?{id:canonical,name}:null;
}

// Hotbar entries are shortcuts, not physical stacks. Prefer the existing
// shortcut, then the selected empty well, then another empty well. Only a
// completely full bar replaces its active shortcut; no stock is mutated.
export function recallSlot(slots,active,id){
 if(!Array.isArray(slots)||slots.length!==9||!Number.isInteger(active)||active<0||active>=9||!Number.isInteger(id)||id<0)return null;
 if(slots[active]===id)return {slots:slots.slice(),active,replaced:false};
 let next=slots.indexOf(id);
 if(next>=0)return {slots:slots.slice(),active:next,replaced:false};
 next=slots[active]===null?active:slots.indexOf(null);
 if(next<0)next=active;
 const result=slots.slice(),replaced=result[next]!==null;
 result[next]=id;return {slots:result,active:next,replaced};
}
