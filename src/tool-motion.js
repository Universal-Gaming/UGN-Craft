// Authored first-person gestures. Angles/offsets are relative to the resting
// view, so the same pose can be mirrored and scaled for narrow displays.
const styles={
 Pickaxe:{duration:.27,pitch:.82,yaw:.15,roll:.23,reach:.10,drop:.07},
 Axe:{duration:.29,pitch:.64,yaw:.37,roll:.42,reach:.09,drop:.065},
 Shovel:{duration:.25,pitch:.48,yaw:.10,roll:.12,reach:.15,drop:.045},
 Hoe:{duration:.27,pitch:.57,yaw:.18,roll:.23,reach:.12,drop:.06},
 Sword:{duration:.26,pitch:.38,yaw:.51,roll:.45,reach:.11,drop:.035},
 hand:{duration:.21,pitch:.49,yaw:.19,roll:.18,reach:.12,drop:.045},
 use:{duration:.23,pitch:.28,yaw:.08,roll:.10,reach:.095,drop:.02}
};
export function gestureStyle(kind,action='strike'){
 return action==='use'?styles.use:styles[kind]??styles.hand;
}
export function gesturePose(style,elapsed){
 if(!Number.isFinite(elapsed)||elapsed<=0||elapsed>=style.duration)return {pitch:0,yaw:0,roll:0,reach:0,drop:0};
 const t=elapsed/style.duration;
 // Quick anticipation, firm contact around 36%, and a slower recovery.
 const contact=.36,strike=t<=contact?Math.sin(t/contact*Math.PI/2):Math.pow(Math.cos((t-contact)/(1-contact)*Math.PI/2),1.6);
 const raise=t<.14?Math.sin(t/.14*Math.PI)*.13:0;
 return {pitch:strike*style.pitch-raise,yaw:strike*style.yaw,roll:strike*style.roll,reach:strike*style.reach,drop:strike*style.drop-raise*.12};
}
