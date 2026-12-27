import {Group} from 'three';
import {wilds} from './wilds.js';

export function wildModel(scene,m,part){
 const w=wilds.find(v=>v.animal===m.kind);if(!w)return;
 const g=new Group(),legs=[],ears=[],tails=[];
 const hare=m.kind==='Gloam Hare',fin=m.kind==='Fincrest',kit=m.kind==='Cinderkit';
 const body=hare?0x9784be:fin?0x3b9e9b:kit?0xd75d43:0xba7948;
 const pale=hare?0xe7d4ff:fin?0xa4f0e2:0xffdea2;
 const h=hare?.42:fin?.38:kit?.5:.86;
 const box=(...args)=>part(g,...args);
 box(body,0,h,0,.68,.56,1.03);
 box(pale,0,h-.17,.17,.55,.29,.72);
 box(body,0,h+.25,.63,.55,.52,.5);
 box(pale,0,h+.16,.94,.36,.22,.23);
 box(0x272039,0,h+.22,1.06,.14,.1,.05);
 for(const s of [-1,1]){
  box(0x1b2033,s*.18,h+.31,.89,.088,.12,.045);
  box(0xffffff,s*.19,h+.34,.916,.036,.043,.012);
  for(const z of [-.33,.33]){
   const length=h-.08;
   legs.push(box(z<0&&hare?pale:body,s*.235,length/2,z,hare&&z<0?.24:.16,length,hare&&z<0?.32:.18));
   box(pale,s*.235,.055,z+.04,.18,.11,hare?.35:.23);
  }
  if(fin){
   const flap=box(w.bloom,s*.42,h,.05,.23,.1,.62);flap.rotation.z=s*.35;
  }else{
   const ear=box(body,s*.18,h+(hare?.81:.58),.65,.16,hare?.71:.29,.16);
   ear.rotation.z=-s*.19;ears.push(ear);
   if(hare)box(w.bloom,s*.2,h+.82,.74,.08,.46,.03).rotation.z=-s*.19;
  }
  if(!hare&&!kit&&!fin){
   box(0x4b3044,s*.24,h+.78,.58,.08,.67,.09).rotation.z=-s*.24;
   box(w.bloom,s*.35,h+1.12,.58,.1,.22,.1);
   box(w.bloom,s*.17,h+.94,.58,.08,.34,.08).rotation.z=s*.68;
  }
  if(kit)box(0x623449,s*.245,h+.12,.72,.15,.14,.35);
 }
 if(fin)for(let i=0;i<5;i++)box(w.bloom,0,h+.33,.42-i*.21,.13,.22+.19*Math.sin(i*.8),.18);
 if(hare)box(pale,0,h+.09,-.59,.31,.3,.26);
 else for(let i=0;i<(kit?2:1);i++){
  const tail=new Group();tail.position.set(i?.12:-.06,h,-.44);g.add(tail);
  part(tail,body,0,.1,-.26,.23,.25,.6);
  part(tail,w.bloom,0,.12,-.61,.21,.22,.18);tails.push(tail);
 }
 g.position.set(m.x,m.y,m.z);g.scale.setScalar((hare?.72:fin?.84:kit?.89:1)*(m.baby?.5:1));scene.add(g);
 return {g,legs,tails,ears,headHeight:h+.17};
}
