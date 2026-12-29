import {normalizeLook} from './look.js';

// Fit both control clusters into the safe play area. The saved preference is
// never changed when the current screen is too small for the requested scale.
export function touchLayout(raw,width,height){
 const prefs=normalizeLook(raw);
 const w=Number.isFinite(width)&&width>0?width:390,h=Number.isFinite(height)&&height>0?height:844;
 const scale=Math.max(.82,Math.min(prefs.touchScale/100,(w-60)/248,(h-123)/116));
 const pad=Math.round(112*scale),button=Math.max(44,Math.round(64*scale)),buttonHeight=Math.max(44,Math.round(54*scale)),gap=Math.max(5,Math.round(8*scale)),knob=Math.round(40*scale);
 // Reserve the centered Sample, bar switch, and orientation controls.
 const centralGap=w/2-94;
 const adjacent=Math.max(18+pad+4,12+2*button+gap)>centralGap;
 const base=adjacent?Math.max(85,Math.ceil(8+Math.max(32,Math.min(48,w*.08))+10+44+3)):85;
 const bottom=base+Math.min(prefs.touchLift,Math.max(0,Math.floor(h-base-Math.max(pad+4,2*buttonHeight+gap)-38)));
 return {pad,button,buttonHeight,gap,knob,bottom,alpha:prefs.touchOpacity/100,applied:Math.round(scale*100)};
}
export function applyTouchLayout(body,prefs,width,height){
 const layout=touchLayout(prefs,width,height);
 const properties={pad:layout.pad+'px',button:layout.button+'px',height:layout.buttonHeight+'px',gap:layout.gap+'px',knob:layout.knob+'px',bottom:layout.bottom+'px','pad-alpha':String(.47*layout.alpha),'button-alpha':String(.85*layout.alpha)};
 for(const [key,value] of Object.entries(properties))body.style.setProperty('--ugn-touch-'+key,value);
 body.classList.toggle('ugn-left-handed',!!prefs.leftHanded);
 return layout;
}
