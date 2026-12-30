// Shared in-memory identity for the SDK boot and the asynchronously loaded
// game. A late authorization updates an already connected player safely.
let proof=null;
const listeners=new Set();
export function activityProof(){return proof}
export function setActivityProof(value){
 if(typeof value!=='string'||value.length>1024||!/^[-_a-zA-Z0-9]+\.[-_a-zA-Z0-9]{43}$/.test(value))return false;
 proof=value;for(const listener of listeners)listener(proof);return true;
}
export function observeActivityProof(listener){listeners.add(listener);return ()=>listeners.delete(listener)}
