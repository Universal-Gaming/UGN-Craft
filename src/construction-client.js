// One in-flight construction mutation per room client. A reconnect requests
// its receipt, never resends the mutation. A timeout triggers resynchronization.
export function constructionClient({send,newId,settled=()=>{},retry,now=Date.now,timeout=5000}){
 let pending=null,deadline=0;
 const finish=m=>{const action=pending;if(!action)return;pending=null;deadline=0;action.callback(m);settled(m)};
 return {
  get pending(){return Boolean(pending)},
  start(edit,callback){
   if(pending)return false;
   let id;try{id=newId()}catch{return false}
   pending={id,callback};deadline=now()+timeout;
   if(!send({type:'build-edit',id,...edit})){pending=null;deadline=0;return false}
   return true;
  },
  ready(supported){
   if(!pending)return;
   if(!supported){finish({id:pending.id,status:'unknown',reason:'Room construction capability changed'});return}
   deadline=now()+timeout;send({type:'build-status',id:pending.id});
  },
  receive(m){if(pending&&m.id===pending.id&&['accepted','rejected','unknown'].includes(m.status))finish(m)},
  tick(connected){if(pending&&connected&&now()>=deadline){deadline=now()+timeout;retry()}}
 };
}
