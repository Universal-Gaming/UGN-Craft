// Presentation only: no change to damage, food, regeneration or authority.
export function survivalAlertState(health,hunger,air){
 if(health<=0)return {key:'dead',label:''};
 if(air<=5)return {key:'air',label:'Low air · Swim up'};
 if(health<=6)return {key:'health',label:hunger>=18?'Critical health · Find cover':'Critical health · Find cover and food'};
 if(hunger<=4)return {key:'food',label:'Low food · Eat soon'};
 return {key:'',label:''};
}
export function survivalAlerts(root){
 const status=document.createElement('div');status.className='ugn-survival-alert';status.setAttribute('role','status');status.hidden=true;root.append(status);
 const overlay=document.createElement('div');overlay.id='ugn-survival-overlay';overlay.setAttribute('aria-hidden','true');document.body.append(overlay);
 let last=NaN,until=0,key='',hit=false;
 return (health,hunger,air,now,busy=false)=>{
  if(Number.isFinite(last)&&health<last&&health>0)until=now+350;
  last=health;
  const next=survivalAlertState(health,hunger,air);
  if(key!==next.key){key=next.key;status.hidden=!next.label;status.textContent=next.label;status.dataset.kind=key;}
  const active=!busy&&health>0&&now<until;
  if(active!==hit){hit=active;overlay.classList.toggle('hit',hit)}
  overlay.classList.toggle('critical',!busy&&key==='health');
  overlay.classList.toggle('air',!busy&&key==='air');
 };
}
