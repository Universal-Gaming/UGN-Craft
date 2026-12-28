import {validCamp} from './waystation.js';

// The existing bed record is the source of truth. A camp is a built-in
// landmark, not an extra personal pin, and is not evidence of a usable bed.
export function campDestination(bed,limit){
 if(!validCamp(bed,limit))return null;
 const [x,y,z]=bed;
 return {name:'Registered camp',x,y,z,camp:true};
}
export function reconcileCampTarget(target,camp){
 if(!target?.camp)return target;
 if(!camp)return null;
 return target.x===camp.x&&target.y===camp.y&&target.z===camp.z?target:camp;
}
