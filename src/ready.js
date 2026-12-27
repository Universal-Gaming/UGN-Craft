// Keep the original SDK listener alive when the Activity resumes slowly.
export async function awaitDiscord(sdk,notify,delay=15000){
 const timer=setTimeout(()=>notify('Discord sign-in pending · Playing as guest'),delay);
 try{await sdk.ready()}finally{clearTimeout(timer)}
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
