import {hasWorldSelection,titleUrl} from './launch-intent.js';
const params=new URLSearchParams(location.search);
if(params.has('frame_id')&&location.hostname.endsWith('.discordsays.com'))document.body.classList.add('ugn-discord');
const loading=document.querySelector('#ugn-loading');
async function start(){
 try{
  if(hasWorldSelection(params)){
   loading.querySelector('p').textContent='Preparing your world…';
   const {startGame}=await import('./game.js');
   startGame();
   requestAnimationFrame(()=>requestAnimationFrame(()=>loading.remove()));
  }else{
   const {startTitle}=await import('./title-entry.js');
   startTitle();
   loading.remove();
  }
 }catch(error){
  loading.hidden=false;loading.setAttribute('role','alert');
  loading.querySelector('p').textContent='UGN Craft could not start. Reload this page or return to the title.';
  const nav=document.createElement('nav'),retry=document.createElement('button'),home=document.createElement('a');
  retry.textContent='Retry';retry.onclick=()=>location.reload();
  home.href=titleUrl(location.href).href;home.textContent='Main menu';
  nav.append(retry,home);loading.append(nav);
  console.error('UGN Craft launch failed',error);
 }
}
start();
