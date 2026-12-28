export function vitalDisplay(root){
 root.innerHTML='<div class="ugn-meters"><span role="meter" aria-label="Health"></span><span role="meter" aria-label="Food"></span></div><div class="ugn-level"></div><div class="ugn-effects"></div>';
 const [meters,stats,effects]=root.children;
 function meter(node,label,threshold){
  node.setAttribute('aria-valuemin','0');
  node.setAttribute('aria-valuemax','20');
  let last;
  return value=>{
   const amount=Math.max(0,Math.min(20,Math.ceil(value)));
   if(amount===last)return;
   last=amount;
   node.textContent=label+' '+amount+'/20';
   node.setAttribute('aria-valuenow',String(amount));
   node.style.setProperty('--level',amount*5+'%');
   node.classList.toggle('critical',amount<=threshold);
  };
 }
 const health=meter(meters.children[0],'♥',6),food=meter(meters.children[1],'Food',4);
 return (vitals,armor,xp,meal,air)=>{
  health(vitals.health);food(vitals.hunger);
  const summary='Armor '+Math.round(armor*100)+'% · Lv '+xp.level+' ('+xp.xp+' XP)';
  if(stats.textContent!==summary)stats.textContent=summary;
  const active=[vitals.reserve>0?'Reserve '+Math.ceil(vitals.reserve)+'/8':'',air<20?'Air '+Math.ceil(air)+'/20':'',meal].filter(Boolean).join(' · ');
  if(effects.textContent!==active)effects.textContent=active;
 };
}
