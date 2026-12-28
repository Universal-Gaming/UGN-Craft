// Smooth analog steering; preserve the player's saved touch layout and keep
// touch state separate from physical keyboard input.
export function joystick(dx,dy,radius,wasSprinting=false){
 if(![dx,dy,radius].every(Number.isFinite)||radius<=0)return {strafe:0,forward:0,sprint:false,knobX:0,knobY:0};
 const distance=Math.hypot(dx,dy),r=distance/radius,cap=Math.min(1,r),dead=.16;
 const strength=Math.max(0,(cap-dead)/(1-dead));
 // Fine movement near center; the outer ring still reaches normal walk speed.
 const gain=strength**1.25,den=distance||1;
 const strafe=dx/den*gain||0,forward=-dy/den*gain||0;
 const sprint=forward>(wasSprinting?.71:.86)&&Math.abs(strafe)<.62;
 return {strafe,forward,sprint,knobX:dx/den*cap*radius,knobY:dy/den*cap*radius};
}
export function combinedMotion(keys,touch=null){
 const keyboardX=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
 const keyboardY=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
 const x=keyboardX+(Number.isFinite(touch?.strafe)?touch.strafe:0);
 const y=keyboardY+(Number.isFinite(touch?.forward)?touch.forward:0);
 const length=Math.max(1,Math.hypot(x,y)),strafe=x/length,forward=y/length;
 const moving=Math.hypot(strafe,forward)>.001;
 const sprint=moving&&!keys.has('ControlLeft')&&(keys.has('ShiftLeft')||touch?.sprint===true&&forward>0);
 return {strafe,forward,moving,sprint};
}
