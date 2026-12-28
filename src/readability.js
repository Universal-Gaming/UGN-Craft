import {normalizeLook} from './look.js';

// Preserve the saved preference across orientation changes. Narrow portrait and
// short landscape views keep the reticle clear rather than scaling the HUD box.
export function readabilityLayout(raw,width,height){
 const prefs=normalizeLook(raw);
 const w=Number.isFinite(width)&&width>0?width:390,h=Number.isFinite(height)&&height>0?height:844;
 const limit=h<380?110:h<480||w<350?115:140;
 const applied=Math.min(prefs.hudScale,limit);
 return {applied,contrast:prefs.hudContrast};
}
export function applyReadability(body,raw,width,height){
 const state=readabilityLayout(raw,width,height);
 body.style.setProperty('--ugn-hud-text',String(state.applied/100));
 body.classList.toggle('ugn-hud-enlarged',state.applied>100);
 body.classList.toggle('ugn-hud-contrast',state.contrast);
 return state;
}
