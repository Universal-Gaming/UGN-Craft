// Device preferences are independent of world saves and multiplayer identity.
const key='ugncraft-look-v1';
export function normalizeLook(raw){
 const amount=(n,min,max,initial)=>Number.isFinite(n)?Math.max(min,Math.min(max,Math.round(n))):initial;
 const speed=n=>amount(n,25,200,100);
 return {autoJump:raw?.autoJump===true,autoSprint:raw?.autoSprint!==false,compass:raw?.compass!==false,placementGuide:raw?.placementGuide!==false,plantMotion:raw?.plantMotion!==false,hudScale:amount(raw?.hudScale,100,140,100),hudContrast:raw?.hudContrast===true,nightVisibility:amount(raw?.nightVisibility,0,100,35),touch:speed(raw?.touch),mouse:speed(raw?.mouse),invert:raw?.invert===true,leftHanded:raw?.leftHanded===true,touchScale:amount(raw?.touchScale,85,140,100),touchOpacity:amount(raw?.touchOpacity,45,100,100),touchLift:amount(raw?.touchLift,0,64,0)};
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
