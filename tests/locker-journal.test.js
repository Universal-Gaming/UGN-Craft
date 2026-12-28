import test from 'node:test';
import assert from 'node:assert/strict';
import {lockerJournal} from '../src/locker-journal.js';
const key='journal',stockKey='stock',token='a'.repeat(64);
function fixture(initial=[['Bread',10],['Legacy Relic',2]]){
 const data=new Map([[stockKey,JSON.stringify(initial)]]);
 let rules=[];
 const storage={getItem:k=>data.get(k)??null,setItem(k,v){
  const i=rules.findIndex(r=>r(k,v));if(i>=0){rules.splice(i,1);throw Error('quota')}
  data.set(k,v)
 }};
 let stock,j;
 function reload(){stock=new Map(JSON.parse(data.get(stockKey)));j=lockerJournal({storage,key,stockKey,stock,newClient:()=>token});return j}
 reload();
 return {data,storage,reload,fail:fn=>rules.push(fn),get j(){return j},get stock(){return stock}};
}
const receipt=(j,accepted=true)=>{const {seq,direction,item,amount}=j.pending;return {seq,direction,item,amount,accepted,error:accepted?null:'Locker rejected the transfer'}};
test('deposit reserves exactly once before any packet can be sent; successful receipt clears journal',()=>{
 const f=fixture(),j=f.j;
 assert.equal(j.begin('store','Bread',8).ok,true);assert.equal(f.stock.get('Bread'),2);
 const msg=j.message();assert.equal(msg.client,token);assert.equal(msg.seq,1);
 const after=f.reload();assert.deepEqual(after.message(),msg);
 assert.equal(after.receive(receipt(after)).ok,true);assert.equal(f.stock.get('Bread'),2);
 assert.equal(f.stock.get('Legacy Relic'),2);assert.equal(after.message(),null);
 assert.equal(after.begin('store','Bread',1).ok,true);assert.equal(after.message().seq,2);
});
test('withdrawal is credited once even if the receipt is repeated or the game is reloaded',()=>{
 const f=fixture(),j=f.j;j.begin('take','Bread',4);
 assert.equal(f.stock.get('Bread'),10);const result=receipt(j);j.receive(result);
 assert.equal(f.stock.get('Bread'),14);assert.equal(j.receive(result).ok,false);
 assert.equal(f.reload().receive(result).ok,false);assert.equal(f.stock.get('Bread'),14);
});
test('rejected reservation returns only its reserved amount, preserving other inventory changes',()=>{
 const f=fixture(),j=f.j;j.begin('store','Bread',4);
 f.stock.set('Bread',8);f.stock.set('Coal',3);f.storage.setItem(stockKey,JSON.stringify([...f.stock]));
 const result=receipt(j,false);assert.equal(j.receive(result).ok,true);
 assert.deepEqual(Object.fromEntries(f.stock),{Bread:12,Coal:3,'Legacy Relic':2});
 assert.equal(j.receive(result).ok,false);
});
test('quota failure before reservation never mutates stock or emits a request',()=>{
 const f=fixture();f.fail(k=>k===key);
 assert.equal(f.j.begin('store','Bread',4).ok,false);assert.equal(f.stock.get('Bread'),10);assert.equal(f.j.message(),null);
});
test('crash/failure after intent but before stock write resumes debit exactly once',()=>{
 const f=fixture();f.fail(k=>k===stockKey);
 assert.equal(f.j.begin('store','Bread',4).ok,false);assert.equal(f.j.locked,true);assert.equal(f.j.message(),null);
 assert.equal(f.stock.get('Bread'),10);const j=f.reload();assert.equal(j.reconcile().ok,true);
 assert.equal(f.stock.get('Bread'),6);assert.equal(j.message().seq,1);
});
test('failure after debit before journal advancement is recovered from exact persisted bytes',()=>{
 const f=fixture();f.fail((k,v)=>k===key&&JSON.parse(v).pending?.phase==='await');
 assert.equal(f.j.begin('store','Bread',4).ok,false);assert.equal(f.j.locked,true);assert.equal(f.j.message(),null);
 assert.equal(new Map(JSON.parse(f.data.get(stockKey))).get('Bread'),6);
 const j=f.reload();assert.equal(j.reconcile().ok,true);assert.equal(f.stock.get('Bread'),6);assert.equal(j.message().seq,1);
});
test('withdrawal crash after credit but before clearing journal does not credit twice',()=>{
 const f=fixture();f.j.begin('take','Bread',4);
 f.fail((k,v)=>k===key&&JSON.parse(v).pending===null);const result=receipt(f.j);
 assert.equal(f.j.receive(result).ok,false);assert.equal(f.j.locked,true);
 assert.equal(new Map(JSON.parse(f.data.get(stockKey))).get('Bread'),14);
 const j=f.reload();assert.equal(j.reconcile().ok,true);assert.equal(f.stock.get('Bread'),14);assert.equal(j.receive(result).ok,false);
});
test('withdrawal crash before credit and rejected deposit refund are recoverable',()=>{
 const f=fixture();f.j.begin('take','Bread',4);f.fail(k=>k===stockKey);
 assert.equal(f.j.receive(receipt(f.j)).ok,false);assert.equal(f.j.locked,true);
 assert.equal(f.reload().reconcile().ok,true);assert.equal(f.stock.get('Bread'),14);
 f.j.begin('store','Bread',3);f.fail(k=>k===stockKey);assert.equal(f.j.receive(receipt(f.j,false)).ok,false);
 assert.equal(f.reload().reconcile().ok,true);assert.equal(f.stock.get('Bread'),14);
});
test('unknown receipts, invalid stacks, and conflicting locally modified stock fail closed',()=>{
 const f=fixture(),j=f.j;
 assert.equal(j.begin('store','Iron Pickaxe',1).ok,false);assert.equal(j.begin('store','Bread',11).ok,false);
 assert.equal(j.begin('store','Bread',1).ok,true);
 assert.equal(j.receive({...receipt(j),amount:2}).ok,false);assert.equal(j.message().amount,1);
 const f2=fixture();f2.fail(k=>k===stockKey);f2.j.begin('store','Bread',3);f2.storage.setItem(stockKey,JSON.stringify([['Bread',99]]));
 assert.equal(f2.reload().reconcile().ok,false);assert.equal(f2.stock.get('Bread'),99);assert.equal(f2.j.message(),null);
});
test('explicit uncommitted capacity refusal refunds without advancing sequence; ambiguous reply never refunds',()=>{
 const f=fixture(),j=f.j;j.begin('store','Bread',3);
 assert.equal(j.refuse({seq:1,error:'Unknown sequence',retry:false}),false);assert.equal(f.stock.get('Bread'),7);assert.ok(j.pending);
 assert.equal(j.refuse({seq:1,error:'Room locker device limit reached',retry:false,uncommitted:true}),true);
 assert.equal(f.stock.get('Bread'),10);j.begin('store','Bread',1);assert.equal(j.message().seq,1);
});
test('unreadable journal is preserved and unavailable rather than replaced',()=>{
 const f=fixture();f.data.set(key,'bad');const j=f.reload();assert.equal(j.disabled,true);
 assert.equal(j.begin('store','Bread',1).ok,false);assert.equal(f.data.get(key),'bad');
});
