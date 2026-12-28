const degrees=180/Math.PI;
const wrap=n=>(n%360+360)%360;
const signed=n=>wrap(n+180)-180;
const cardinals=['N','NE','E','SE','S','SW','W','NW'];
export function compassFrame(yaw,position,target){
 const heading=wrap(-(Number.isFinite(yaw)?yaw:0)*degrees),facing=cardinals[Math.round(heading/45)%8];
 const ticks=[];
 const first=Math.ceil((heading-75)/15)*15,last=Math.floor((heading+75)/15)*15;
 for(let n=first;n<=last;n+=15)ticks.push({offset:n-heading,label:n%45===0?cardinals[Math.round(wrap(n)/45)%8]:''});
 let mark=null;
 if(target&&[position?.x,position?.z,target.x,target.z].every(Number.isFinite)){
  const dx=target.x-position.x,dz=target.z-position.z,distance=Math.hypot(dx,dz);
  const offset=distance<2?0:signed(Math.atan2(dx,-dz)*degrees-heading);
  mark={offset:Math.max(-70,Math.min(70,offset)),edge:Math.abs(offset)>70?Math.sign(offset):0,here:distance<2,distance:Math.round(distance)};
 }
 return {heading:Math.round(heading)%360,facing,ticks,mark};
}
export function mountWayfinder(root){
 const panel=document.createElement('div');panel.className='ugn-wayfinder';panel.setAttribute('role','img');
 const ribbon=document.createElement('div');ribbon.className='ugn-wayfinder-ribbon';
 const needle=document.createElement('span');needle.className='ugn-wayfinder-needle';needle.textContent='▾';
 const marker=document.createElement('span');marker.className='ugn-wayfinder-marker';marker.hidden=true;
 const readout=document.createElement('span');readout.className='ugn-wayfinder-readout';panel.append(ribbon,needle,readout);root.prepend(panel);
 let key='',clock=0;
 return (dt,camera,target,enabled=true)=>{
  if(panel.hidden===enabled)panel.hidden=!enabled;
  if(!enabled)return;
  clock-=dt;if(clock>0)return;clock=.08;
  const f=compassFrame(camera.rotation.y,camera.position,target);
  const next=f.heading+'|'+f.mark?.offset.toFixed(0)+'|'+f.mark?.distance;
  if(next===key)return;key=next;
  // A compact ruler, not an overlay across the playable center of the view.
  ribbon.replaceChildren();
  for(const tick of f.ticks){
   const n=document.createElement('span');n.style.left=(50+tick.offset/1.5)+'%';n.textContent=tick.label;n.classList.toggle('minor',!tick.label);ribbon.append(n);
  }
  ribbon.append(marker);marker.hidden=!f.mark;
  if(f.mark){marker.style.left=(50+f.mark.offset/1.5)+'%';marker.textContent=f.mark.edge===-1?'‹':f.mark.edge===1?'›':'◆';marker.classList.toggle('here',f.mark.here)}
  readout.textContent=f.facing+' '+f.heading+'°';
  panel.setAttribute('aria-label','Facing '+f.facing+' '+f.heading+' degrees'+(f.mark?'; tracked destination '+(f.mark.here?'nearby':f.mark.distance+' metres '+(f.mark.edge<0?'left':f.mark.edge>0?'right':'ahead')):''));
 };
}
