import { DiscordSDK } from '@discord/embedded-app-sdk';
const status = document.querySelector('#status');
async function boot(){
const id=import.meta.env.VITE_DISCORD_CLIENT_ID;
if(!id){status.textContent='Set VITE_DISCORD_CLIENT_ID in .env';return;}
if(!new URLSearchParams(location.search).has('frame_id')){status.textContent='Standalone browser mode. Launch inside Discord to test SDK.';return;}
try{const sdk=new DiscordSDK(id);await Promise.race([sdk.ready(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Handshake timed out')),15000))]);status.textContent='Discord SDK ready · Authorizing…';const {code}=await sdk.commands.authorize({client_id:id,response_type:'code',state:'',prompt:'none',scope:['identify']});const response=await fetch(import.meta.env.VITE_DISCORD_TOKEN_URL||'/.proxy/api/discord/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code})});if(!response.ok)throw new Error('Discord token exchange unavailable');const {access_token}=await response.json();const auth=await sdk.commands.authenticate({access_token});if(!auth?.user)throw new Error('Discord identity unavailable');status.textContent='Discord signed in: '+auth.user.username;window.dispatchEvent(new CustomEvent('ugn-discord-user',{detail:{name:auth.user.username,id:auth.user.id}}));}catch(e){status.textContent='SDK error: '+e.message;}
}
boot();