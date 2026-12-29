export function drawAtlas(canvas,chart,sample,camera,view,landmarks,limit,path=[],circuit=null){
 const c=canvas.getContext('2d'),p=camera.position,u=canvas.width/2,v=canvas.height/2,step=view.scale;
 const project=view.project;
 c.fillStyle='#0d1830';c.fillRect(0,0,u*2,v*2);
 for(const k of chart.seen){
  const [ix,iz]=k.split(',').map(Number);
  const x=ix*8,z=iz*8,[a,b]=project({x,z});
  if(a>2*u||a+8*step<0||b>2*v||b+8*step<0||limit&&(Math.abs(x+4)>limit||Math.abs(z+4)>limit))continue;
  const stride=step<=1?8:2;
  for(let i=0;i<8;i+=stride)for(let j=0;j<8;j+=stride){
   const t=sample(x+i+(stride===8?4:0),z+j+(stride===8?4:0));c.fillStyle=t.color;
   c.globalAlpha=Math.min(1,.52+Math.max(0,t.h)*.024);
   c.fillRect(Math.floor(a+i*step),Math.floor(b+j*step),stride*step+1,stride*step+1);
   if(t.wood&&step>=4){c.fillStyle='#143539';c.fillRect(a+i*step+1,b+j*step+1,step,step);}
   if(stride===2&&t.h>3&&t.h%4===0){c.fillStyle='#ffffff23';c.fillRect(a+i*step,b+j*step,2*step,step);}
  }
 }
 c.globalAlpha=1;c.fillStyle='#bddfff22';
 for(let i=0;i<2*u;i+=32)c.fillRect(i,0,1,2*v);
 for(let i=0;i<2*v;i+=32)c.fillRect(0,i,2*u,1);
 if(path.length){
  c.save();c.lineJoin='round';c.beginPath();c.moveTo(...project(path[0]));
  for(const q of path)c.lineTo(...project(q));
  c.strokeStyle='#151332';c.lineWidth=8;c.stroke();
  c.strokeStyle='#ffbf73';c.lineWidth=4;c.stroke();
  c.fillStyle='#ffdfa3';c.beginPath();c.arc(...project(path[0]),7,0,Math.PI*2);c.fill();c.restore();
 }
 if(circuit?.stops?.length){
  c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(...project(circuit.stops[0]));
  for(const q of circuit.stops.slice(1))c.lineTo(...project(q));
  c.strokeStyle='#101b32';c.lineWidth=10;c.stroke();
  c.strokeStyle='#bd99ff';c.lineWidth=4;c.setLineDash([9,5]);c.stroke();c.setLineDash([]);c.restore();
 }
 for(const q of [...landmarks,...chart.pins]){
  const [a,b]=project(q);
  c.fillStyle=q.boss?'#f2bc6e':q.camp?'#c4a7ff':q.deep?'#d5b4ff':q.survey?'#ffd27e':'#83fff1';c.strokeStyle='#13243a';c.lineWidth=3;
  c.beginPath();
  if(q.camp){c.moveTo(a-10,b);c.lineTo(a,b-10);c.lineTo(a+10,b);c.lineTo(a+8,b);c.lineTo(a+8,b+9);c.lineTo(a-8,b+9);c.lineTo(a-8,b);c.closePath()}
  else if(q.survey){c.moveTo(a-7,b-7);c.lineTo(a+7,b-7);c.lineTo(a+7,b+7);c.lineTo(a-7,b+7);c.closePath()}
  else if(q.deep){c.moveTo(a,b-9);c.lineTo(a+9,b);c.lineTo(a,b+9);c.lineTo(a-9,b);c.closePath()}
  else c.arc(a,b,8,0,Math.PI*2);
  c.fill();c.stroke();
 }
 if(circuit?.stops?.length){
  c.save();c.font='bold 13px system-ui';c.textAlign='center';c.textBaseline='middle';
  circuit.stops.forEach((q,i)=>{
   const [x,y]=project(q);if(x<-15||x>2*u+15||y<-15||y>2*v+15)return;
   c.fillStyle=i<circuit.index?'#82ebca':circuit.mode==='active'&&i===circuit.index?'#ffe3a4':'#c9adff';c.strokeStyle='#17223a';c.lineWidth=3;
   c.beginPath();c.arc(x,y,11,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#18233a';c.fillText(String(i+1),x,y);
  });c.restore();
 }
 const target=circuit?.mode==='active'?circuit.stops[circuit.index]:chart.target;
 if(target){
  c.strokeStyle='#fff8d4';c.lineWidth=3;c.setLineDash([6,7]);c.beginPath();c.moveTo(...project(p));c.lineTo(...project(target));c.stroke();c.setLineDash([]);
  const [tx,tz]=project(target);
  if(tx>=0&&tx<=2*u&&tz>=0&&tz<=2*v){
   c.fillStyle='#fff9ad';c.strokeStyle='#30244a';c.lineWidth=3;
   c.beginPath();c.moveTo(tx,tz-12);c.lineTo(tx+10,tz);c.lineTo(tx,tz+12);c.lineTo(tx-10,tz);c.closePath();c.fill();c.stroke();
  }
 }
 // At a distant map center, keep an edge indicator for the player.
 const [px,pz]=project(p),outside=!view.visible(p,0);
 const markerX=Math.max(22,Math.min(2*u-22,px)),markerY=Math.max(22,Math.min(2*v-22,pz));
 c.save();c.translate(markerX,markerY);c.rotate(outside?Math.atan2(px-markerX,-(pz-markerY)):-camera.rotation.y);
 c.beginPath();c.moveTo(0,-17);c.lineTo(-11,11);c.lineTo(0,6);c.lineTo(11,11);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle='#131c40';c.stroke();c.restore();
 if(outside){const labelY=markerY>2*v-45?markerY-35:markerY+13;c.fillStyle='#131c40';c.fillRect(markerX-20,labelY,40,20);c.fillStyle='#fff';c.font='bold 13px system-ui';c.fillText('YOU',markerX-13,labelY+14)}
 c.strokeStyle='#e0eafa83';c.lineWidth=2;c.beginPath();c.moveTo(u-6,v);c.lineTo(u+6,v);c.moveTo(u,v-6);c.lineTo(u,v+6);c.stroke();
 c.fillStyle='#0a1235ce';c.fillRect(8,8,54,36);c.fillRect(8,v*2-44,166,36);
 c.fillStyle='#fff';c.font='bold 21px system-ui';c.fillText('N ↑',15,34);c.fillText((2*u/step)+' m wide',15,2*v-18);
}
