import { DiscordSDK } from '@discord/embedded-app-sdk';
const status = document.querySelector('#status');
async function boot(){
const id=import.meta.env.VITE_DISCORD_CLIENT_ID;
if(!id){status.textContent='Set VITE_DISCORD_CLIENT_ID in .env';return;}
if(!new URLSearchParams(location.search).has('frame_id')){status.textContent='Standalone browser mode. Launch inside Discord to test SDK.';return;}
try{const sdk=new DiscordSDK(id);await Promise.race([sdk.ready(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Handshake timed out')),15000))]);status.textContent='Discord SDK ready. Activity session ready; Discord account authentication pending.';}catch(e){status.textContent='SDK error: '+e.message;}
}
boot();