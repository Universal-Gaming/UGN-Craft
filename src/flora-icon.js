import {Color,Vector3} from 'three';
const view=new Vector3(2.7,1.8,3.2).normalize(),right=new Vector3().crossVectors(new Vector3(0,1,0),view).normalize(),up=new Vector3().crossVectors(view,right),light=new Vector3(-.2,.9,.5).normalize();
const cache=new WeakMap();
// Project the very same plant geometry shown in the world. A small 2D
// canvas keeps the inventory icon consistent without another WebGL canvas.
export function floraIcon(geometry){
 if(!geometry?.attributes.color)return null;
 if(cache.has(geometry))return cache.get(geometry);
 const {position,color}=geometry.attributes,faces=[];
 for(let i=0;i<position.count;i+=3){
  const pts=[0,1,2].map(n=>new Vector3().fromBufferAttribute(position,i+n));
  const normal=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize();
  if(normal.dot(view)<0)normal.negate();
  const tint=new Color().setRGB(color.getX(i),color.getY(i),color.getZ(i)).multiplyScalar(.73+.27*Math.max(0,normal.dot(light)));
  faces.push({pts:pts.map(p=>[p.dot(right),p.dot(up)]),depth:pts.reduce((n,p)=>n+p.dot(view),0)/3,fill:'#'+tint.getHexString()});
 }
 if(!faces.length)return null;
 const all=faces.flatMap(f=>f.pts),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),cx=(minX+maxX)/2,cy=(minY+maxY)/2,s=39/Math.max(maxX-minX,maxY-minY);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 for(const f of faces.sort((a,b)=>a.depth-b.depth)){
  ctx.beginPath();f.pts.forEach(([x,y],i)=>{const a=24+(x-cx)*s,b=24-(y-cy)*s;i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.closePath();ctx.fillStyle=ctx.strokeStyle=f.fill;ctx.lineWidth=.32;ctx.fill();ctx.stroke();
 }
 const icon=canvas.toDataURL();cache.set(geometry,icon);return icon;
}
