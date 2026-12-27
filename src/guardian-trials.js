import {vaults,vaultFor} from './vaults.js';

export function trials(saved){
 const best=new Map();
 for(const {boss} of vaults){
  const n=saved?.[boss];
  if(Number.isSafeInteger(n)&&n>0&&n<=86400000)best.set(boss,n);
 }
 let run=null;
 return {
  best,
  get current(){return run},
  snapshot:()=>Object.fromEntries(best),
  update(dt,player,mobs,dead){
   if(dead){run=null;return}
   if(!(dt>0))return;
   const mob=mobs.find(m=>{
    const v=vaultFor(m);
    return v&&Math.max(Math.abs(player.x-v.x),Math.abs(player.z-v.z))<7&&Math.abs(player.y-m.y)<4;
   });
   if(!mob){run=null;return}
   if(run?.id!==mob.id||run?.boss!==mob.kind){
    run=mob.hp===vaultFor(mob).hp?{id:mob.id,boss:mob.kind,seconds:0}:null;
   }
   if(run)run.seconds+=dt;
  },
  finish(boss){
   if(!run||run.boss!==boss)return null;
   const ms=Math.max(1,Math.round(run.seconds*1000));
   run=null;
   const record=ms<(best.get(boss)??Infinity);
   if(record)best.set(boss,ms);
   return {ms,record};
  }
 };
}

export const targets=[15000,22000,30000];
export const medals=book=>vaults.filter((v,i)=>book?.best.get(v.boss)<=targets[i]).length;
export function soloTrials(profile){
 const key=profile.key('ugncraft-trials-v1');
 let raw;
 try{raw=JSON.parse(localStorage.getItem(key))}catch{}
 const book=trials(raw);
 function victory(boss){
  const r=book.finish(boss);
  if(!r)return '';
  const time=(r.ms/1000).toFixed(2)+'s';
  if(r.record){
   try{localStorage.setItem(key,JSON.stringify(book.snapshot()))}
   catch{return ' · '+time+' (unsaved)'}
  }
  return ' · '+time+(r.record?' personal best':'');
 }
 function mount(){
  const panel=document.createElement('details');
  panel.id='ugn-trials';
  panel.innerHTML='<summary></summary><p>Enter against a full-health guardian and stay inside the arena. Pauses stop the game clock. Leaving, dying or reloading ends the attempt. Beat all three time targets to earn the Pulsar trail color.</p><div></div>';
  document.querySelector('#ugn-perks').after(panel);
  function refresh(){
   panel.querySelector('summary').textContent='Guardian trials · '+medals(book)+'/3';
   const list=panel.querySelector('div');list.replaceChildren();
   vaults.forEach(({name,boss},i)=>{
    const line=document.createElement('p'),title=document.createElement('strong');
    const best=book.best.get(boss);
    title.textContent=(best<=targets[i]?'✓ ':'')+boss+' · '+name;
    line.append(title,document.createElement('br'),'Best '+(best?(best/1000).toFixed(2)+'s':'—')+' · Target '+targets[i]/1000+'s');
    list.append(line);
   });
  }
  refresh();panel.ontoggle=refresh;
  new MutationObserver(refresh).observe(panel.closest('dialog'),{attributes:true,attributeFilter:['open']});
 }
 return {book,victory,mount};
}
