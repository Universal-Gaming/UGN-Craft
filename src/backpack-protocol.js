// Private device-scoped survival backpack mirror; never broadcast stock.
import {blocks} from './world.js';
import {items} from './items.js';
import {armorSlots,ownedArmor} from './armor.js';
import {strictWear} from './toolcare.js';
import {readIntegrity} from './armor-integrity.js';
export const BACKPACK_VERSION=1,BACKPACK_BYTES=48000;
const registered=new Set([...blocks,...items].map(b=>b.name));
export const backpackToken=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const sort=rows=>[...rows].sort(([a],[b])=>a<b?-1:a>b?1:0);
export function backpackSnapshot(raw){
 if(!raw||!Array.isArray(raw.stock)||raw.stock.length>1024||!raw.armor||typeof raw.armor!=='object'||Array.isArray(raw.armor))return null;
 const stock=new Map();
 for(const row of raw.stock){
  if(!Array.isArray(row)||row.length!==2||!registered.has(row[0])||stock.has(row[0])||!Number.isSafeInteger(row[1])||row[1]<0)return null;
  stock.set(row[0],row[1]);
 }
 const wear=strictWear(raw.wear),integrity=readIntegrity(raw.integrity);
 if(!wear||!integrity||Object.keys(raw.armor).some(s=>!armorSlots.includes(s)))return null;
 const normalized={stock:sort([...stock].filter(([,n])=>n>0)),armor:ownedArmor(raw.armor,stock),wear:sort(wear),integrity:sort(integrity)};
 return JSON.stringify(normalized).length<BACKPACK_BYTES?normalized:null;
}
export const sameBackpack=(a,b)=>!!a&&!!b&&JSON.stringify(a)===JSON.stringify(b);
export const emptyBackpack=()=>({stock:[],armor:{},wear:[],integrity:[]});
