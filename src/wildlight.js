// Presentation only: the gameplay day, spawn rules and save clocks are unchanged.
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=(v,a,b)=>{const x=clamp((v-a)/(b-a));return x*x*(3-2*x)};
export function lightCycle(day){
 const phase=((day%1)+1)%1,angle=phase*Math.PI*2,elevation=Math.sin(angle);
 const daylight=smooth(elevation,-.15,.35);
 const twilight=1-smooth(Math.abs(elevation),.015,.4);
 const sunlight=2*Math.max(0,elevation);
 const moonlight=.35*smooth(-elevation,.04,.6);
 return {phase,elevation,daylight,twilight,sunlight,moonlight,
  ambient:.78+1.19*daylight, // keep navigation legible without removing the night cycle
  direction:[Math.cos(angle)*(elevation<0?-1:1),Math.abs(elevation),.375*(elevation<0?-1:1)]};
}

// A device-only accessibility control. Never changes world time or daylight rules.
export function nightAmbient(cycle,visibility=35){
 const preference=Number.isFinite(visibility)?Math.max(0,Math.min(100,visibility)):35;
 return cycle.ambient+.65*(1-cycle.daylight)**2*(preference/100);
}
