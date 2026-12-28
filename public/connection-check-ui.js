import {checkSnapshotConnection,snapshotEndpoint} from './connection-check.js';
const status=document.getElementById('status'),button=document.getElementById('check');
button.addEventListener('click',async()=>{
 button.disabled=true;status.dataset.state='checking';status.textContent='Connecting to UGN Craft…';
 try{
  await checkSnapshotConnection({endpoint:snapshotEndpoint(location.hostname),onStatus:message=>{status.textContent=message}});
  status.dataset.state='passed';status.textContent='Connected — protocol 108 and terrain snapshot v1 verified.';
 }catch(error){
  status.dataset.state='failed';status.textContent=error.message+'. Try again in a moment.';
 }finally{button.disabled=false;button.textContent='Check again';}
});
