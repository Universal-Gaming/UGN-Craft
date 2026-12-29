import {constructionToken,constructionTransition} from '../src/construction-protocol.js';
import {validEdit} from './world-state.js';
import {blocks} from '../src/world.js';
const names=new Map(blocks.map(b=>[b.name,b]));
// In-memory receipts permit recovery across socket reconnects in the same
// running server. Never replay the mutation on a duplicate operation ID.
export function constructionReceipts(limit=4096){
 const results=new Map(),key=(room,id)=>room+':'+id;
 return {get(room,id){return constructionToken(id)?results.get(key(room,id)):undefined},record(room,id,receipt){
  if(!constructionToken(id))return receipt;
  results.set(key(room,id),receipt);while(results.size>limit)results.delete(results.keys().next().value);return receipt;
 }};
}
export function checkConstruction(m,read){
 if(!constructionToken(m?.id)||!validEdit(m,true)||!(m.expected===null||typeof m.expected==='string'&&names.has(m.expected)))return 'Invalid construction request';
 const current=read(...m.pos.split(',').map(Number))??null;
 if(current!==m.expected)return 'Block changed · try again';
 const from=names.get(current),to=names.get(m.name);
 if(!constructionTransition(m.op,from,to)||m.name!==null&&!to)return 'Invalid construction transition';
 return null;
}
