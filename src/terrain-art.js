// Original UGN Fieldwork material tiles. All colors are generated locally;
// no third-party texture files. The 16-pixel contract is retained for
// baked cube faces, held items, inventory icons and existing shaders.
export const TILE_SIZE=16;
const clamp=v=>Math.min(255,Math.max(0,Math.round(v)));
const rgb=(r,g,b)=>(clamp(r)<<16)|(clamp(g)<<8)|clamp(b);
const color=(base,tone=1,warm=0)=>rgb((base>>16&255)*tone+warm,(base>>8&255)*tone,(base&255)*tone-warm);
const hash=(x,y,seed=0)=>{
 let h=(Math.imul(x+123,0x45d9f3b)^Math.imul(y+543,0x27d4eb2d)^Math.imul(seed+1,0x165667b1))>>>0;
 h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;return ((h^(h>>>16))>>>0)/4294967295;
};
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const wrap=(n,m)=>((n%m)+m)%m;
function noise(x,y,cells,seed){
 const a=x*cells/16,b=y*cells/16,i=Math.floor(a),j=Math.floor(b),fx=smooth(a-i),fy=smooth(b-j);
 const get=(u,v)=>hash(wrap(u,cells),wrap(v,cells),seed);
 return mix(mix(get(i,j),get(i+1,j),fx),mix(get(i,j+1),get(i+1,j+1),fx),fy);
}
const shades=(x,y,seed)=>.55*noise(x,y,4,seed)+.31*noise(x,y,8,seed+7)+.14*hash(x,y,seed+13);
const steps=(v,n)=>Math.round(v*n)/n;
const barkColors={'Wood':0x755434,'Oak Log':0x775b3c,'Birch Log':0xd1c8b5,'Spruce Log':0x5c4439,'Dark Oak Log':0x514036,'Jungle Log':0x8b5e40,'Acacia Log':0x827b6c,'Cherry Log':0x725163};
const foliageColors={'Leaves':0x537a49,'Oak Leaves':0x527a45,'Birch Leaves':0x819854,'Spruce Leaves':0x416956,'Dark Oak Leaves':0x345b49,'Jungle Leaves':0x477e56,'Acacia Leaves':0x879052,'Cherry Leaves':0xbd7292};
const fieldGrass=0x789751,fieldDirt=0x8b6549;
function earth(x,y){const n=shades(x,y,4),speck=hash(x,y,18);return color(speck>.96?0xaca089:fieldDirt,.75+steps(n,6)*.49,(speck-.5)*8)}
function turf(x,y){
 const n=.27*noise(x,y,4,9)+.43*noise(x,y,8,17)+.30*hash(x,y,31),fine=hash(x,y,32);
 const palette=n<.3?0x66884e:n>.72?0x89a458:fieldGrass;
 return color(palette,.94+(n-.5)*.19+(fine>.92?.075:fine<.08?-.065:0),(fine-.5)*5);
}
function stratum(x,y,base,seed=18){const n=shades(x,y,seed),line=noise(x,y,4,seed+25);const seam= Math.abs(line-.52)<.025 && n<.49;return color(base,.77+steps(n,7)*.4-(seam?.13:0),(n-.5)*9)}
const grain=(x,y,base,seed)=>color(base,.88+steps(shades(x,y,seed),5)*.21+(hash(x,y,seed+4)>.95?.08:0),(noise(x,y,4,seed)-.5)*4);
function woodSide(x,y,name){
 const base=barkColors[name]??0x765335,drift=Math.round((noise(x,y,2,41)-.5)*3),r=wrap(x+drift,5),n=shades(x,y,28);
 if(name==='Birch Log'){
  const notch=noise(x,y,8,43)>.62&&wrap(y+Math.floor(x/5),6)<2;
  return color(notch?0x65584c:base,.84+steps(n,5)*.25)
 }
 return color(base,.73+steps(n,5)*.24+(r===0?-.17:r===1?.09:0),(n-.5)*8);
}
function endgrain(x,y,base){
 const a=x-7.5,b=y-7.5,r=Math.sqrt(a*a*.86+b*b*1.12)+(noise(x,y,4,27)-.5)*.8;
 if(x===0||x===15||y===0||y===15||r>9)return color(base,.62+shades(x,y,2)*.25);
 const ring=wrap(Math.floor(r*1.12),3),heart=color(base,1.23,14);
 return color(heart,(ring===0?.78:ring===1?1.05:.95)+steps(shades(x,y,32),5)*.08);
}
function board(x,y,base){
 const row=Math.floor(y/4),local=y%4;
 const joint=wrap(x+row*5,16)===0, n=shades(x,Math.floor(y/2),51+row);
 if(local===0||joint)return color(base,.54+(n-.5)*.10);
 const knot=local===2&&wrap(x+row*3,13)===3;
 return color(base,.85+steps(n,5)*.22+(local===1?.14:local===3?-.07:0)-(knot?.18:0),(n-.5)*6);
}
function masonry(x,y,base){
 const row=Math.floor(y/5),h=y%5,j=wrap(x+row*5,8),n=shades(x,y,75);
 if(h===0||j===0)return color(base,.55+steps(n,4)*.15);
 const facet=h===1||j===1?.11:h===4||j===7?-.11:0;
 return color(base,.83+steps(n,5)*.29+facet,(n-.5)*6);
}
function leaf(x,y,name){
 const n=shades(x,y,83),detail=hash(x,y,89),cluster=noise(x,y,4,87),base=foliageColors[name]??0x52774a;
 if(cluster<.24&&detail<.38)return null;
 const vein=wrap(x+2*y,5)===0&&n>.55;
 return color(base,.68+steps(n,6)*.61+(vein?.11:0),name==='Cherry Leaves'?4:(cluster-.5)*10);
}
function chest(x,y,face){
 const wood=board(x,y,0xa17a50);
 if(face==='top'){
  const rim=x===0||x===15||y===0||y===15;
  return rim?color(0x4a5361,.82+shades(x,y,55)*.30):wood;
 }
 const rail=y===4||y===5;
 const brace=x===1||x===14;
 const rivet=brace&&(y===2||y===12);
 if(face==='front'&&x>=6&&x<=9&&y>=3&&y<=8){
  if((x===6||x===9||y===3||y===8))return 0x7f6946;
  return y===6?0x413942:y===4?0xe1c58a:0xb5a16a;
 }
 if(rivet)return 0xb0a66f;
 if(rail||brace)return color(0x555969,.77+shades(x,y,91)*.38);
 return wood;
}
const stoneTypes=new Set(['Stone','Granite','Diorite','Andesite','Slate','Bedrock','Obsidian','Sandstone','Red Sandstone']);
const grains=new Set(['Sand','Red Sand','Clay','Gravel','Snow']);
export function terrainTile(name,face='all',base=0x888888){
 let draw;
 if(name==='Grass'){
  draw=(x,y)=>face==='bottom'?earth(x,y):face==='side'?(y<Math.round(3+noise(x,0,8,11)*3)?turf(x,y):earth(x,y)):turf(x,y);
 }else if(name==='Dirt')draw=earth;
 else if(stoneTypes.has(name))draw=(x,y)=>stratum(x,y,name==='Stone'?0x81868b:base);
 else if(grains.has(name))draw=(x,y)=>grain(x,y,name==='Sand'?0xd6be90:name==='Snow'?0xdce9eb:base,19);
 else if(name==='Wood'||/ Log$/.test(name))draw=(x,y)=>face==='top'?endgrain(x,y,barkColors[name]??base):woodSide(x,y,name);
 else if(name==='Leaves'||/ Leaves$/.test(name))draw=(x,y)=>leaf(x,y,name);
 else if(name==='Planks'||/ Planks$/.test(name))draw=(x,y)=>board(x,y,name==='Planks'?0xb89462:base);
 else if(name==='Cobble'||name==='Stone Bricks'||name==='Red Bricks')draw=(x,y)=>masonry(x,y,name==='Cobble'?0x80858a:base);
 else if(/ Ore$/.test(name))draw=(x,y)=>{
  const field=noise(x,y,4,103),fissure=noise(x,y,8,107),n=shades(x,y,101);
  return field>.64&&fissure>.43?color(base,.70+steps(n,6)*.56+(fissure>.7?.16:0)):stratum(x,y,0x7d8288);
 };
 else if(name==='Chest')draw=(x,y)=>chest(x,y,face);
 else return null;
 return Array.from({length:256},(_,i)=>draw(i%16,Math.floor(i/16)));
}
export function drawTerrain(ctx,name,face,color){
 const tile=terrainTile(name,face,color);if(!tile)return false;
 for(let i=0;i<tile.length;i++){const pixel=tile[i];if(pixel===null)continue;ctx.fillStyle='#'+pixel.toString(16).padStart(6,'0');ctx.fillRect(i%16,Math.floor(i/16),1,1)}
 return true;
}
