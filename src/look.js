// Device preferences are independent of world saves and multiplayer identity.
const key='ugncraft-look-v1';
export function normalizeLook(raw){
 const speed=n=>Number.isFinite(n)?Math.max(25,Math.min(200,Math.round(n))):100;
 return {autoJump:raw?.autoJump===true,touch:speed(raw?.touch),mouse:speed(raw?.mouse),invert:raw?.invert===true,leftHanded:raw?.leftHanded===true};
}
export function readLook(){
 try{return normalizeLook(JSON.parse(localStorage.getItem(key)))}catch{return normalizeLook()}
}
export const look=readLook();
export function updateLook(next){
 Object.assign(look,normalizeLook(next));
 try{localStorage.setItem(key,JSON.stringify(look));return true}catch{return false}
}
export function turn(rotation,dx,dy,device,prefs=look){
 const rate=(device==='touch'?.005:.002)*prefs[device]/100;
 rotation.y-=dx*rate;
 rotation.x=Math.max(-1.55,Math.min(1.55,rotation.x+dy*rate*(prefs.invert?1:-1)));
}
