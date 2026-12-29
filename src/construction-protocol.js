import {isLocalBuildState,slabHalf,slabBaseName} from './slab-state.js';
export const CONSTRUCTION_VERSION=1;
export const constructionToken=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);
export const supportsConstruction=m=>m?.protocol===108&&m.snapshot===1&&m.construction===CONSTRUCTION_VERSION;
export const constructionBlock=b=>isLocalBuildState(b)||slabHalf(b)==='lower';
export const advancedEnabled=profile=>!profile.online||profile.construction===CONSTRUCTION_VERSION;
// Pin the mode for the lifetime of an occupied room. A saved advanced state
// requires a capable client even after a restart; never downgrade its geometry.
export function constructionRoomMode(existing,hasAdvanced,supported,enabled=true){
 if(existing===true||hasAdvanced)return enabled&&supported?true:null;
 if(existing===false)return false;
 return enabled&&supported;
}
export function constructionTransition(op,previous,next){
 if(op==='place')return (!previous||previous.name==='Water')&&constructionBlock(next)&&!next.open&&next.slabState!=='joined';
 if(op==='join')return !!slabHalf(previous)&&next?.slabState==='joined'&&slabBaseName(previous.name)===next.baseName;
 if(op==='mine')return constructionBlock(previous)&&!next;
 if(op==='toggle')return !!previous?.directional&&!!next?.directional&&previous.turn===next.turn&&Boolean(previous.open)!==Boolean(next.open)&&
  previous.name.replace(/ \(Open\)$/,'')===next.name.replace(/ \(Open\)$/,'');
 return false;
}
