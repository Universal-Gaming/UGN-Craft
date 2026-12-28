// Transient client-side feedback only; no changes to attack rules or save fields.
const sources={combat:'Creature hit',fall:'Hard landing',void:'Fall beyond world',water:'Out of air',lava:'Lava burn',hunger:'Hunger'};
export function guardRemaining(now,until,shieldSelected){
 return shieldSelected&&Number.isFinite(now)&&Number.isFinite(until)?Math.max(0,Math.min(2000,until-now)):0;
}
export function impactFeedback(lifetime=1800){
 let last=null;
 return {
  record(amount,source,guarded,now){
   if(!Number.isFinite(amount)||amount<=0||!Number.isFinite(now))return;
   const rounded=Math.round(amount*10)/10;
   last={label:(source==='combat'&&guarded?'Guarded hit':Object.hasOwn(sources,source)?sources[source]:'Damage')+' · −'+(rounded||'<0.1')+' HP',guarded:source==='combat'&&!!guarded,until:now+lifetime};
  },
  current(now){return last&&now<last.until?last:null},
  clear(){last=null}
 };
}
export function defenseDisplay(root){
 const guard=document.createElement('div'),label=document.createElement('span'),meter=document.createElement('progress');
 guard.className='ugn-defense-guard';guard.hidden=true;
 meter.max=2000;meter.setAttribute('aria-label','Shield guard time');meter.hidden=true;
 guard.append(label,meter);
 const impact=document.createElement('div');impact.className='ugn-defense-impact';impact.setAttribute('role','status');impact.hidden=true;
 root.append(guard,impact);
 return (selected,remaining,event,hidden=false)=>{
  guard.hidden=hidden||!selected;meter.hidden=remaining<=0;
  guard.classList.toggle('active',remaining>0);
  const text=remaining>0?'Guard · '+(Math.ceil(remaining/100)/10).toFixed(1)+'s':'Shield ready · Block';
  if(label.textContent!==text)label.textContent=text;
  if(meter.value!==remaining)meter.value=remaining;
  impact.hidden=hidden||!event;
  if(event&&impact.textContent!==event.label)impact.textContent=event.label;
  impact.classList.toggle('guarded',!!event?.guarded);
 };
}
