// Per-coordinate shared storage, distinct from the personal chest and room locker.
// Gear/tools have separate durability or equip state, so only counted supplies
// and ordinary building blocks can be transferred.
import {blocks} from './world.js';
import {items} from './items.js';
import {isLocalBuildState} from './slab-state.js';
import {LOCKER_BATCH,LOCKER_STACK,validLockerClient} from './locker-protocol.js';
export const CHEST_VERSION=1,CHEST_TYPES=64,CHEST_LIMIT=128;
const allowed=new Set([...blocks.filter(b=>!isLocalBuildState(b)&&!b.open&&!b.fluid&&b.name!=='Water'&&b.name!=='Lava'&&b.name!=='Bedrock').map(b=>b.name),...items.filter(i=>['resource','food','fish'].includes(i.kind)).map(i=>i.name)]);
export const chestItem=name=>allowed.has(name);
export function chestPosition(pos){
 if(typeof pos!=='string'||! /^-?\d{1,6},-?\d{1,6},-?\d{1,6}$/.test(pos))return false;
 const coords=pos.split(',').map(Number);return coords.join(',')===pos&&coords.every(n=>Math.abs(n)<1e6);
}
export function validChestMove(m){
 return !!m&&chestPosition(m.pos)&&Number.isSafeInteger(m.seq)&&m.seq>0&&m.seq<Number.MAX_SAFE_INTEGER&&['store','take'].includes(m.direction)&&chestItem(m.item)&&Number.isSafeInteger(m.amount)&&m.amount>0&&m.amount<=LOCKER_BATCH;
}
export const sameChestMove=(a,b)=>!!a&&!!b&&['pos','seq','direction','item','amount'].every(k=>a[k]===b[k]);
export function validSharedStacks(rows){
 return Array.isArray(rows)&&rows.length<=CHEST_TYPES&&rows.every(r=>Array.isArray(r)&&r.length===2&&chestItem(r[0])&&Number.isSafeInteger(r[1])&&r[1]>0&&r[1]<=LOCKER_STACK)&&new Map(rows).size===rows.length;
}
export function validChestReceipt(m){
 return validChestMove(m)&&typeof m.accepted==='boolean'&&(m.accepted?m.error===null:typeof m.error==='string'&&m.error.length>0&&m.error.length<=160);
}
export {validLockerClient};
