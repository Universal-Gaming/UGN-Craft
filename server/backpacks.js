import {mkdirSync,readFileSync,writeFileSync,renameSync,statSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {backpackToken,backpackSnapshot,emptyBackpack} from '../src/backpack-protocol.js';
import {constructionToken} from '../src/construction-protocol.js';
const scopeOK=s=>typeof s==='string'&&/^(?:classic|wilds|vaults|homestead|riftlands|abyss|crownlands)\.-?\d+\.[a-zA-Z0-9_-]{1,48}$/.test(s);
export function backpacks(dir){
 const folder=scope=>{if(!scopeOK(scope))throw Error('Invalid backpack scope');return dir+'/.backpacks/'+scope};
 const file=(scope,token)=>{if(!backpackToken(token))throw Error('Invalid backpack key');return folder(scope)+'/'+createHash('sha256').update(token).digest('hex')+'.json'};
 function read(scope,token){
  const path=file(scope,token);
  try{
   if(statSync(path).size>64000)throw Error('Backpack too large');
   const s=JSON.parse(readFileSync(path,'utf8')),snapshot=backpackSnapshot(s.snapshot);
   if(!snapshot||!Number.isSafeInteger(s.revision)||s.revision<1||!constructionToken(s.lastOp))throw Error('Invalid saved backpack');
   return {revision:s.revision,lastOp:s.lastOp,snapshot};
  }catch(e){if(e.code!=='ENOENT')throw e;return {revision:0,lastOp:null,snapshot:emptyBackpack()}}
 }
 function write(scope,token,m){
  const before=read(scope,token);
  if(constructionToken(m.id)&&before.lastOp===m.id)return {ok:true,state:before};
  const snapshot=backpackSnapshot(m.snapshot);
  if(!constructionToken(m.id)||!snapshot||!Number.isSafeInteger(m.revision)||m.revision!==before.revision||before.revision>=Number.MAX_SAFE_INTEGER-1)return {ok:false,state:before};
  const path=file(scope,token),root=folder(scope);mkdirSync(root,{recursive:true});
  if(!before.revision&&readdirSync(root).filter(n=>n.endsWith('.json')).length>=256)throw Error('Room backpack limit');
  const state={revision:before.revision+1,lastOp:m.id,snapshot};
  writeFileSync(path+'.tmp',JSON.stringify(state),{mode:0o600});renameSync(path+'.tmp',path);return {ok:true,state};
 }
 return {read,write};
}
