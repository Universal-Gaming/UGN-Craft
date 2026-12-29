import {animalFood} from './breeding.js';
import {products} from './fieldwork.js';
import {visible} from './encounters.js';

export const lureRange=8;
export const lureStop=2.5;

// Only an adult, calm animal can follow a Survival player's selected food.
// Require sight and near-level terrain; existing advance() handles obstacles.
export function foodLure(m,player,solid=()=>false){
 if(!player?.survival||!player.heldFood||animalFood[m.kind]!==player.heldFood||
    m.baby>0||m.love>0||m.flee>0||m.stun>0)return null;
 const dx=player.x-m.x,dz=player.z-m.z,distance=Math.hypot(dx,dz);
 if(!Number.isFinite(distance)||distance>lureRange||Math.abs(player.y-m.y-1)>2||!visible(m,player,solid))return null;
 return {yaw:distance>.001?Math.atan2(dx,dz):m.yaw,stepLimit:Math.max(0,distance-lureStop)};
}

// Recognize the intent even when the animal refuses. This prevents a failed
// feed from falling through to eating or placing the same selected item.
export function husbandryIntent(m,tool){
 const feed=!!tool&&animalFood[m.kind]===tool,rule=products[m.kind];
 if(!feed&&(!rule||rule[0]!==tool))return null;
 const label=feed?'Feed':'Gather';
 let reason='';
 if(m.baby>0)reason='Young '+m.kind+' · Grows in '+Math.ceil(m.baby)+'s';
 else if(feed&&m.love>0)reason=m.kind+' already fed · Seeking mate';
 else if(feed&&m.cool>0)reason=m.kind+' resting · Feed in '+Math.ceil(m.cool)+'s';
 else if(!feed&&m.harvest>0)reason=rule[1]+' ready in '+Math.ceil(m.harvest)+'s';
 return {label,reason,product:feed?null:rule[1],consume:feed||tool==='Bucket'?tool:null};
}
