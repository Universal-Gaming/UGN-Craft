export function drawAtlas(canvas,chart,sample,camera,step,landmarks,limit,path=[]){
 const c=canvas.getContext('2d'),p=camera.position,u=canvas.width/2,v=canvas.height/2;
 const project=q=>[u+(q.x-p.x)*step,v+(q.z-p.z)*step];
 c.fillStyle='#0d1830';c.fillRect(0,0,u*2,v*2);
 for(const k of chart.seen){
  const [ix,iz]=k.split(',').map(Number);
  const x=ix*8,z=iz*8,[a,b]=project({x,z});
  if(a>2*u||a+8*step<0||b>2*v||b+8*step<0||limit&&(Math.abs(x+4)>limit||Math.abs(z+4)>limit))continue;
  for(let i=0;i<8;i+=2)for(let j=0;j<8;j+=2){
   const t=sample(x+i,z+j);c.fillStyle=t.color;
   c.globalAlpha=Math.min(1,.52+Math.max(0,t.h)*.024);
   c.fillRect(Math.floor(a+i*step),Math.floor(b+j*step),2*step+1,2*step+1);
   if(t.wood&&step>=4){c.fillStyle='#143539';c.fillRect(a+i*step+1,b+j*step+1,step,step);}
   if(t.h>3&&t.h%4===0){c.fillStyle='#ffffff23';c.fillRect(a+i*step,b+j*step,2*step,step);}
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
 for(const q of [...landmarks,...chart.pins]){
  const [a,b]=project(q);
  c.fillStyle=q.boss?'#f2bc6e':'#83fff1';c.strokeStyle='#13243a';c.lineWidth=3;
  c.beginPath();c.arc(a,b,8,0,Math.PI*2);c.fill();c.stroke();
 }
 if(chart.target){
  c.strokeStyle='#fff8d4';c.lineWidth=3;c.setLineDash([6,7]);c.beginPath();c.moveTo(u,v);c.lineTo(...project(chart.target));c.stroke();c.setLineDash([]);
  const [tx,tz]=project(chart.target);
  if(tx>=0&&tx<=2*u&&tz>=0&&tz<=2*v){
   c.fillStyle='#fff9ad';c.strokeStyle='#30244a';c.lineWidth=3;
   c.beginPath();c.moveTo(tx,tz-12);c.lineTo(tx+10,tz);c.lineTo(tx,tz+12);c.lineTo(tx-10,tz);c.closePath();c.fill();c.stroke();
  }
 }
 c.save();c.translate(u,v);c.rotate(-camera.rotation.y);c.beginPath();c.moveTo(0,-17);c.lineTo(-11,11);c.lineTo(0,6);c.lineTo(11,11);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle='#131c40';c.stroke();c.restore();
 c.fillStyle='#0a1235ce';c.fillRect(8,8,54,36);c.fillRect(8,v*2-44,125,36);
 c.fillStyle='#fff';c.font='bold 21px system-ui';c.fillText('N ↑',15,34);c.fillText((2*u/step)+' m wide',15,2*v-18);
}
