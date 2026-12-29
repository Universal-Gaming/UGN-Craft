// Optional protocol-108 capability. The quartermaster locker is independent
// of personal terrain chests and deliberately accepts stackable supplies only.
import {hostedPresets} from './hosted-content.js';
export const LOCKER_VERSION=1,LOCKER_BATCH=64,LOCKER_STACK=4096,LOCKER_MEMBERS=256;
export const lockerSupplies=Object.freeze([
 'Wood','Planks','Oak Log','Oak Planks','Birch Log','Birch Planks','Spruce Log','Spruce Planks',
 'Jungle Log','Jungle Planks','Acacia Log','Acacia Planks','Dark Oak Log','Dark Oak Planks',
 'Stone','Cobble','Dirt','Sand','Gravel','Clay','Glass','Torch','Stick','Coal','String','Leather',
 'Feather','Flint','Raw Iron','Raw Copper','Raw Gold','Iron Ingot','Copper Ingot','Gold Ingot',
 'Wheat','Bread','Apple','Carrot','Potato','Beetroot','Sweet Berries','Egg','Cooked Beef',
 'Cooked Chicken','Cooked Pork','Cooked Mutton','Cooked Salmon','Cooked Cod','Arrow'
]);
const allowed=new Set(lockerSupplies);
export const lockerItem=name=>allowed.has(name);
export const validLockerClient=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
export function validLockerMove(m){
 return !!m&&Number.isSafeInteger(m.seq)&&m.seq>=1&&m.seq<Number.MAX_SAFE_INTEGER&&
  ['store','take'].includes(m.direction)&&lockerItem(m.item)&&Number.isSafeInteger(m.amount)&&m.amount>=1&&m.amount<=LOCKER_BATCH;
}
export function sameLockerMove(a,b){return !!a&&!!b&&['seq','direction','item','amount'].every(key=>a[key]===b[key])}
export function validLockerStacks(entries){
 return Array.isArray(entries)&&entries.length<=lockerSupplies.length&&entries.every(e=>Array.isArray(e)&&e.length===2&&lockerItem(e[0])&&Number.isSafeInteger(e[1])&&e[1]>0&&e[1]<=LOCKER_STACK)&&new Map(entries).size===entries.length;
}
export function validLockerReceipt(m){
 return validLockerMove(m)&&typeof m.accepted==='boolean'&&(m.accepted?m.error===null:typeof m.error==='string'&&m.error.length>0&&m.error.length<=160);
}
export function lockerScope(preset,seed,room){
 return hostedPresets.includes(preset)&&Number.isSafeInteger(seed)&&typeof room==='string'&&/^[a-zA-Z0-9_-]{1,48}$/.test(room)?preset+'.'+seed+'.'+room:null;
}
