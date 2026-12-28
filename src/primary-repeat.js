// Desktop mining repeats at the existing touch cadence. A command returns
// true only when it mined a block; stop immediately on any other outcome.
export function miningRepeat({attempt,canContinue,clock=globalThis}){
 let timer=null,active=false;
 function stop(){active=false;if(timer!==null)clock.clearTimeout(timer);timer=null;}
 function tick(){
  timer=null;if(!active||!canContinue()||!attempt()){stop();return;}
  if(active)timer=clock.setTimeout(tick,180);
 }
 return {start(){stop();active=true;timer=clock.setTimeout(tick,530)},stop,get active(){return active}};
}
