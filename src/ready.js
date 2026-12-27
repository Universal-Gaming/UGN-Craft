// Repeat only the frame handshake. Keep a single READY listener and OAuth flow.
export async function awaitDiscord(sdk,notify,delay=15000,retries=[2000,6000,12000]){
 let done=false;
 const retry=()=>{
  if(done||sdk.isReady)return;
  try{sdk.handshake?.()}catch{/* the initial listener can still receive READY */}
 };
 const timers=[];
 // Avoid a burst of overdue timers after a slow world load or app suspension.
 function schedule(i){
  if(i>=retries.length||done||sdk.isReady)return;
  timers.push(setTimeout(()=>{
   retry();schedule(i+1);
  },retries[i]-(retries[i-1]||0)));
 }
 schedule(0);
 timers.push(setTimeout(()=>notify('Discord has not responded · Guest mode'),delay));
 const manual=()=>{if(!done)retry()};
 globalThis.addEventListener?.('ugn-retry-handshake',manual);
 try{await sdk.ready()}finally{
  done=true;
  timers.forEach(clearTimeout);
  globalThis.removeEventListener?.('ugn-retry-handshake',manual);
 }
}
const discordOrigins=new Set(['https://discord.com','https://discordapp.com','https://ptb.discord.com','https://ptb.discordapp.com','https://canary.discord.com','https://canary.discordapp.com','https://pax.discord.com']);
export function parentOrigin(referrer,ancestor,storage){
 const key='ugn-activity-parent';
 let ref;try{ref=new URL(referrer).origin}catch{}
 for(const origin of [ancestor,ref])if(discordOrigins.has(origin)){
  try{storage?.setItem(key,origin)}catch{}
  return origin;
 }
 try{const last=storage?.getItem(key);if(discordOrigins.has(last))return last}catch{}
 return 'https://discord.com';
}
