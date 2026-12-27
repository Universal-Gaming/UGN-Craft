export function installCompact(menu){
 const hud=document.querySelector('#hud'),status=document.querySelector('#status');
 const control=document.createElement('button'),panel=document.createElement('section');
 panel.className='ugn-session';
 panel.innerHTML='<div></div><button hidden>Retry Discord connection</button>';
 const retry=panel.querySelector('button');
 retry.onclick=()=>{
  window.dispatchEvent(new Event('ugn-retry-handshake'));
  retry.disabled=true;
  setTimeout(()=>retry.disabled=false,3000);
 };
 menu.querySelector('[data-state]').after(panel);
 menu.querySelector('[data-settings]').append(control);
 let compact=true;
 try{compact=localStorage.getItem('ugn-hud')!=='full'}catch{}
 function update(){
  hud.classList.toggle('compact',compact);
  control.textContent=compact?'HUD · Compact':'HUD · Full';
  control.setAttribute('aria-pressed',String(compact));
 }
 function info(){
  const save=document.querySelector('#ugn-save-status');
  const network=document.querySelector('#ugn-network-status');
  panel.firstChild.textContent=[status.textContent,save?.textContent,network?.textContent].filter(Boolean).join('\n');
  retry.hidden=!status.textContent.startsWith('Discord has not responded');
 }
 new MutationObserver(info).observe(status,{subtree:true,childList:true,characterData:true});
 menu.addEventListener('toggle',info);
 control.onclick=()=>{
  compact=!compact;update();
  try{localStorage.setItem('ugn-hud',compact?'compact':'full')}catch{}
 };
 update();info();
 return info;
}
