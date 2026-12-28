// Original 16px UGN frontier materials. All patterns are authored from
// deterministic arithmetic; identifiers, geometry and resource drops stay intact.
const clamp=v=>Math.min(255,Math.max(0,Math.round(v)));
const rgb=(r,g,b)=>(clamp(r)<<16)|(clamp(g)<<8)|clamp(b);
const shade=(c,f)=>rgb((c>>16&255)*f,(c>>8&255)*f,(c&255)*f);
const mix=(a,b,t)=>rgb((a>>16&255)*(1-t)+(b>>16&255)*t,(a>>8&255)*(1-t)+(b>>8&255)*t,(a&255)*(1-t)+(b&255)*t);
const wrap=(n,m)=>((n%m)+m)%m;
function hash(x,y,seed){
 let h=(Math.imul(x+31,0x45d9f3b)^Math.imul(y+79,0x27d4eb2d)^Math.imul(seed+1,0x165667b1))>>>0;
 h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;return ((h^(h>>>16))>>>0)/4294967295;
}
const smooth=t=>t*t*(3-2*t);
function noise(x,y,cells,seed){
 const a=x*cells/16,b=y*cells/16,i=Math.floor(a),j=Math.floor(b),u=smooth(a-i),v=smooth(b-j);
 const get=(i,j)=>hash(wrap(i,cells),wrap(j,cells),seed),l=(a,b,t)=>a+(b-a)*t;
 return l(l(get(i,j),get(i+1,j),u),l(get(i,j+1),get(i+1,j+1),u),v);
}
const modDistance=(a,b)=>wrap(a-b+8,16)-8;
const solids=new Set(['strata','vein','moss','inlay','mosaic','woven']);
export function frontierTile(type,color){
 if(!solids.has(type))return null;
 const seed=(color^(color>>>8))&255;
 const points=[[3,4],[11,3],[7,12],[14,12]].map(([x,y],i)=>[wrap(x+Math.floor(hash(i,2,seed)*3)-1,16),wrap(y+Math.floor(hash(i,5,seed)*3)-1,16)]);
 const stone=mix(0x454d62,color,.23),dark=mix(color,0x263448,.32);
 const pixels=[];
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const fine=hash(x,y,seed),broad=noise(x,y,4,seed+7),grain=.55*broad+.30*noise(x,y,8,seed+3)+.15*fine;
  let c;
  if(type==='strata'){
   const fold=1.2*Math.sin(x*Math.PI/8+seed*.12)+.55*Math.sin(x*Math.PI/4+.6);
   const line=wrap(y+fold+(broad-.5)*1.35,8);
   const tone=.77+grain*.42+(line<.75?-.18:line<1.65?.13:line>6.9?-.06:0);
   c=shade(mix(color,dark,broad*.18),tone);
  }else if(type==='vein'){
   c=shade(stone,.80+grain*.39);
   for(let i=0;i<points.length;i++){
    const [px,py]=points[i],dx=modDistance(x,px),dy=modDistance(y,py);
    const shape=Math.abs(dx+.34*dy)/(2.1+i%2*.45)+Math.abs(dy)/(1.8+i%2*.5);
    if(shape<1.36)c=shade(stone,.66+fine*.12);
    if(shape<1){
     const facet=dx+dy<-.7?1.23:dy>0&&dx>0?.74:1.0;
     c=shade(color,facet+(fine-.5)*.12);
    }
    if(shape<.37&&fine>.43)c=mix(color,0xfff7e1,.38);
   }
  }else if(type==='moss'){
   const growth=.68*broad+.32*noise(x,y,8,seed+17);
   c=growth>.44?shade(color,.70+grain*.50+(growth>.67?.11:0)):shade(dark,.66+grain*.29);
   if(growth>.54&&fine>.88)c=mix(color,0xd2eece,.23);
  }else if(type==='inlay'){
   const edge=Math.min(x,y,15-x,15-y),a=Math.abs(x-7.5),b=Math.abs(y-7.5),d=a+b;
   c=shade(dark,.72+grain*.30);
   if(edge===0)c=shade(dark,.50);else if(edge===1)c=shade(color,.72);else if(edge===2)c=shade(color,1.12);
   if(d>=5&&d<6.6)c=shade(color,x+y<15?1.22:.83);
   if(d<3)c=mix(color,0xe0f9f0,.42+fine*.15);
   if((x===4||x===11)&&(y===4||y===11))c=shade(color,1.28);
  }else if(type==='mosaic'){
   const row=Math.floor(y/4),v=y%4,u=wrap(x+(row%2)*4,8),index=Math.floor((x+(row%2)*4)/8);
   const tile=hash(index%2,row,seed+21),base=mix(color,dark,tile*.5);
   c=shade(base,.82+grain*.27+(u===1||v===1?.14:u===7||v===3?-.14:0));
   if(u===0||v===0)c=shade(dark,.53+grain*.16);
   if(u===4&&v===2)c=mix(base,0xc2ebdf,.22);
  }else{
   const over=(Math.floor(x/4)+Math.floor(y/4))%2===0,u=x%4,v=y%4;
   const line=over?v:u,grainAxis=over?x:y;
   c=shade(mix(color,dark,over?.14:.31),.77+grain*.2+(line===0?-.22:line===1?.15:line===3?-.08:0)+(grainAxis%2===0?.045:0));
  }
  pixels.push(c);
 }
 return pixels;
}

export function drawFrontier(ctx,type,color){
 const tile=frontierTile(type,color);
 if(tile){for(let i=0;i<tile.length;i++){ctx.fillStyle='#'+tile[i].toString(16).padStart(6,'0');ctx.fillRect(i%16,Math.floor(i/16),1,1);}return true;}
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
