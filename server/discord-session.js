// A game-only, short-lived assertion. Never use the Discord OAuth access
// token as a WebSocket credential or persist it in the browser/world files.
import {createHmac,timingSafeEqual} from 'node:crypto';
const TTL=2*60*60*1000;
const safeName=name=>typeof name==='string'?name.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,32):'';
const signature=(secret,payload)=>createHmac('sha256',secret).update('ugncraft-discord-session-v1:'+payload).digest();
export function issueDiscordSession(user,secret,now=Date.now()){
 const name=safeName(user?.global_name||user?.username);
 if(!secret||!name||typeof user?.id!=='string'||!/^\d{16,22}$/.test(user.id)||!Number.isSafeInteger(now))return null;
 const payload=Buffer.from(JSON.stringify({v:1,sub:user.id,name,exp:now+TTL})).toString('base64url');
 return payload+'.'+signature(secret,payload).toString('base64url');
}
export function verifyDiscordSession(ticket,secret,now=Date.now()){
 if(!secret||typeof ticket!=='string'||ticket.length>1024||!/^[-_a-zA-Z0-9]+\.[-_a-zA-Z0-9]{43}$/.test(ticket))return null;
 try{
  const [payload,mac]=ticket.split('.'),expected=signature(secret,payload),actual=Buffer.from(mac,'base64url');
  if(actual.length!==expected.length||actual.toString('base64url')!==mac||!timingSafeEqual(actual,expected))return null;
  const {v,sub,name,exp}=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));
  if(v!==1||typeof sub!=='string'||!/^\d{16,22}$/.test(sub)||name!==safeName(name)||!name||!Number.isSafeInteger(exp)||exp<=now||exp>now+TTL)return null;
  return {id:sub,name};
 }catch{return null}
}
