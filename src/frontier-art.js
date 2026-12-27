// Original 16px UGN texture tiles, generated entirely from geometry and palette.
export function drawFrontier(ctx,type,color){
 const shade=f=>'#'+[16,8,0].map(s=>Math.min(255,Math.round((color>>s&255)*f)).toString(16).padStart(2,'0')).join('');
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const lo=shade(.52),mid=shade(.93),hi=shade(1.32),glow=shade(1.6);
 if(['fern','star','bell'].includes(type)){
  r(7,6,2,10,'#375e66');r(6,12,4,2,'#467e73');
  if(type==='fern'){for(let k=0;k<4;k++){const y=4+k*3,w=3+k%2;r(7-w,y,w,2,mid);r(9,y+1,w,2,hi);r(7-w,y,2,1,glow);}r(7,2,2,4,hi);}
  else if(type==='star'){r(7,1,2,9,mid);r(3,5,10,2,mid);r(5,3,6,6,hi);r(7,5,2,2,'#f0fff4');r(4,3,2,2,lo);r(10,8,2,2,lo);}
  else {r(4,4,8,2,hi);r(3,6,10,4,mid);r(4,10,2,2,glow);r(7,10,2,2,glow);r(10,10,2,2,glow);r(7,3,2,2,lo);}
  return true;
 }
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
   const stripe=(x+Math.floor(y/3))%7,grain=(Math.imul(x+13,1789)^Math.imul(y+7,733))>>>0;
   let c=grain%7===0?hi:grain%5===0?lo:mid;
   if(type==='strata')c=(y+Math.floor(x/5))%6===0?lo:grain%6===0?hi:mid;
   if(type==='vein'){const line=(x+2*y)%13;c=line<2?hi:line===2?glow:grain%5===0?'#45475a':'#6a6b7c';}
   if(type==='moss')c=(x+y*3)%7<2?hi:grain%4===0?'#425d60':mid;
   if(type==='inlay'){const a=Math.abs(x-7.5)+Math.abs(y-7.5);c=a>9?lo:a>6?mid:a>3?hi:'#e2fcf4';}
   if(type==='mosaic'){const a=Math.abs((x%8)-3.5)+Math.abs((y%8)-3.5);c=a>4?lo:a>2?mid:hi;}
   if(type==='woven')c=y%4===0||x%4===0?lo:(x+y)%4===1?hi:mid;
   r(x,y,1,1,c);
 }
 return true;
}
