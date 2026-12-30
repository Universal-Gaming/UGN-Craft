import {setActivityProof} from './activity-identity.js';
import {awaitDiscord,parentOrigin} from './ready.js';
import { DiscordSDK } from '@discord/embedded-app-sdk';
// The SDK derives its target from document.referrer, which becomes our
// own Activity after world selection. Restore the trusted host before sending.
class ActivitySDK extends DiscordSDK {
 handshake(){
  if(location.hostname.endsWith('.discordsays.com')){
   let storage;try{storage=sessionStorage}catch{}
   this.sourceOrigin=parentOrigin(document.referrer,location.ancestorOrigins?.[0],storage);
  }
  super.handshake();
 }
}
const status = document.querySelector('#status');
async function boot(){
const id=import.meta.env.VITE_DISCORD_CLIENT_ID;
if(!id){status.textContent='Set VITE_DISCORD_CLIENT_ID in .env';return;}
if(!new URLSearchParams(location.search).has('frame_id')){status.textContent='Standalone browser mode. Launch inside Discord to test SDK.';return;}
try{const sdk=new ActivitySDK(id);await awaitDiscord(sdk,text=>status.textContent=text);status.textContent='Discord SDK ready · Authorizing…';const {code}=await sdk.commands.authorize({client_id:id,response_type:'code',state:'',prompt:'none',scope:['identify']});const response=await fetch(import.meta.env.VITE_DISCORD_TOKEN_URL||'/.proxy/backend/api/discord/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})});if(!response.ok)throw new Error('Discord token exchange failed (HTTP '+response.status+')');if(!response.headers.get('content-type')?.toLowerCase().includes('application/json'))throw new Error('Discord token endpoint returned an unexpected response');const {access_token,room_ticket}=await response.json();if(typeof access_token!=='string'||!access_token)throw new Error('Discord token missing from response');const auth=await sdk.commands.authenticate({access_token});if(!auth?.user)throw new Error('Discord identity unavailable');const roomVerified=setActivityProof(room_ticket);status.textContent='Discord signed in: '+auth.user.username+(roomVerified?'':' · room identity unverified');window.dispatchEvent(new CustomEvent('ugn-discord-user',{detail:{name:auth.user.username,id:auth.user.id}}));}catch(e){status.textContent='Discord sign-in unavailable · Guest mode';console.warn('Discord sign-in failed',e.name);}
}
boot();