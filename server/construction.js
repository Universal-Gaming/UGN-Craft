import {constructionToken,constructionTransition,constructionBlock} from '../src/construction-protocol.js';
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

// Ordinary block edits use the same compare-and-set and receipt protocol as
// advanced construction. No inventory authority is claimed by this validator.
export function checkBasicEdit(m,read,survival){
 if(!constructionToken(m?.id)||!validEdit(m)||!(m.expected===null||typeof m.expected==='string'&&names.has(m.expected)))return 'Invalid terrain request';
 const point=m.pos.split(',').map(Number),current=read(...point)??null;
 if(current!==m.expected)return 'Block changed · try again';
 const from=names.get(current),to=names.get(m.name);
 if(m.op==='mine-basic'){
  if(!from||constructionBlock(from)||from.name==='Chest'||['Flowing Water','Flowing Lava','Cooled Basalt'].includes(from.name)||survival&&from.name==='Bedrock'||m.name!==null)return 'Invalid mining transition';
 }else if(m.op==='place-basic'){
  if(current!==null&&current!=='Water'||!to||constructionBlock(to)||to.internal||to.open)return 'Invalid placement transition';
 }else return 'Invalid terrain operation';
 return null;
}
