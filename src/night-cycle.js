// Deterministic sky across clients using the existing eight-minute world day.
export function nightSky(seed,day){
 const phase=((day%1)+1)%1;
 const rise=Math.max(0,Math.min(1,(phase-.525)/.09,(.975-phase)/.09));
 const offset=((Math.trunc(seed)%360)+360)%360;
 const peak=.68+offset/360*.14;
 const shower=Math.max(0,1-Math.abs(phase-peak)/.065);
 const seconds=Math.ceil(((peak-phase+1)%1)*480);
 return {rise:rise*rise*(3-2*rise),shower,seconds,angle:offset*Math.PI/180};
}
