// Keep the original SDK listener alive when the Activity resumes slowly.
export async function awaitDiscord(sdk,notify,delay=15000){
 const timer=setTimeout(()=>notify('Discord sign-in pending · Playing as guest'),delay);
 try{await sdk.ready()}finally{clearTimeout(timer)}
}
