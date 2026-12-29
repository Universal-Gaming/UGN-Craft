import {crops,readFarmRows} from './farming.js';
import {chestPosition} from './shared-chest-protocol.js';
export const FARM_VERSION=1,FARM_LIMIT=256,FARM_RECEIPTS=512;
export const cropFood=new Map(Object.entries(crops).map(([food,block])=>[block,food]));
export const farmOp=op=>['farm-till','farm-plant','farm-break','farm-reap','farm-water'].includes(op);
export const validFarmRows=rows=>Array.isArray(rows)&&rows.length<=FARM_LIMIT&&readFarmRows(rows)!==null&&rows.every(([pos])=>chestPosition(pos));
export function validFarmSnapshot(m){
 return m?.type==='farm-state'&&Number.isSafeInteger(m.revision)&&m.revision>=0&&Number.isSafeInteger(m.now)&&m.now>=0&&validFarmRows(m.rows);
}
