export function adaptiveResolution(initial=1){let scale=initial,elapsed=0,total=0,frames=0;return {get scale(){return scale},update(dt){if(!Number.isFinite(dt)||dt<=0)return false;elapsed+=dt;total+=dt;frames++;if(elapsed<3)return false;const fps=frames/total,old=scale;elapsed=total=frames=0;if(fps<35)scale=Math.max(.6,Math.round((scale-.1)*100)/100);else if(fps>55)scale=Math.min(1,Math.round((scale+.05)*100)/100);return old!==scale}}}

// The first animation timestamp can predate synchronous scene initialization.
// Never run survival timers or movement backward, including after reload.
export function frameElapsed(now,last){return Number.isFinite(now)&&Number.isFinite(last)?Math.max(0,(now-last)/1000):0}
