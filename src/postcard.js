// Keep the full frame, including tall phones, without allocating an unbounded image.
export function frameSize(w,h){
 const scale=Math.min(1,2048/Math.max(w,h));
 return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))];
}
export function paintCard(source,region,style){
 const canvas=document.createElement('canvas');
 [canvas.width,canvas.height]=frameSize(source.width,source.height);
 const {width:w,height:h}=canvas;
 const ctx=canvas.getContext('2d');
 ctx.drawImage(source,0,0,w,h);
 if(style==='clean')return canvas;
 const scale=Math.min(w,h)/380;
 ctx.translate(0,h);ctx.scale(scale,scale);
 const width=w/scale;
 const fade=ctx.createLinearGradient(0,-130,0,0);
 fade.addColorStop(0,'#0b102500');fade.addColorStop(1,'#080e24fa');
 ctx.fillStyle=fade;ctx.fillRect(0,-130,width,130);
 ctx.fillStyle='#85fae2';ctx.fillRect(18,-69,4,47);
 ctx.font='bold 11px system-ui';ctx.fillText('UGN STUDIOS    /    UGN CRAFT',33,-57);
 ctx.fillStyle='#ffffff';ctx.font='bold 24px system-ui';
 ctx.fillText(region||'The wilds',33,-25,width-50);
 return canvas;
}
