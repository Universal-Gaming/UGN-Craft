import {roomInvite} from './room-invite.js';

// Room setup is not identity verification. Players are listed by display name.
export function installRoomPanel(network,profile,seed,preset,mode,locker){
 if(!profile.online)return;
 const menu=document.querySelector('#ugn-pause'),status=document.querySelector('#ugn-network-status');
 const panel=document.createElement('details');panel.id='ugn-room-panel';panel.open=true;
 panel.innerHTML='<summary>Hosted room</summary><p data-session-info></p><p data-connection role="status"></p><button type="button" data-retry>Reconnect now</button><h3>Players</h3><ul data-roster></ul><label>Room invite code<input readonly data-code></label><button type="button" data-copy>Copy room code</button><small role="status"></small><p>Share the code with players on the same host. Anyone with it can attempt to join. Your backpack and existing personal chest contents remain on this device. Open a player-built chest and select Shared chest for persistent nearby team storage. The room locker shares supplies across the room.</p>';
 menu.querySelector('[data-settings]').before(panel);
 const info=panel.querySelector('[data-session-info]'),feedback=panel.querySelector('small'),input=panel.querySelector('[data-code]'),retry=panel.querySelector('[data-retry]'),copy=panel.querySelector('[data-copy]');
 if(locker){const button=document.createElement('button'),hint=document.createElement('small');button.type='button';button.textContent='Open room locker';button.onclick=()=>locker.open();panel.querySelector('[data-copy]').after(button,hint);locker.bind(button,hint);}
 const code=roomInvite({room:profile.room,seed,preset,mode});
 info.textContent=profile.room+' · Seed '+seed+' · '+preset+' · '+mode;
 input.value=code??'';copy.disabled=!code;
 retry.onclick=()=>{network.retry();refresh();feedback.textContent='Reconnect requested.'};
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(code);feedback.textContent='Room code copied.'}
  catch{input.focus();input.select();feedback.textContent='Copy the selected room code manually.'}
 };
 function refresh(){
  const ready=network.ready;
  panel.querySelector('[data-connection]').textContent=status?.textContent||'Room unavailable';
  retry.hidden=ready;retry.disabled=network.phase==='invalid';
  const list=panel.querySelector('[data-roster]');list.replaceChildren();
  const players=network.roster?.()??[];
  if(!players.length){const li=document.createElement('li');li.textContent='Waiting to join';list.append(li)}
  else for(const p of players){const li=document.createElement('li');li.textContent=p.name+(p.verified?' · Discord verified':'')+(p.self?' (you)':'');list.append(li)}
 }
 if(status)new MutationObserver(refresh).observe(status,{childList:true,subtree:true,characterData:true});
 menu.addEventListener('toggle',refresh);refresh();
}
