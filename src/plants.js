export function drawPlant(ctx,name,color){
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};const tint='#'+color.toString(16).padStart(6,'0');const green='#427b35',light='#73a84c',dark='#285a2d';
const stem=(x,y=5)=>{rect(x,y,1,16-y,green);rect(x-2,11,2,2,light);rect(x+1,9,3,2,dark);};
if(/Mushroom/.test(name)){rect(7,8,3,7,'#c9b998');rect(3,5,10,5,tint);rect(5,3,6,2,tint);if(/Red/.test(name)){rect(5,5,2,2,'#eee2cb');rect(10,7,2,1,'#eee2cb');}return;}
if(/Grass|Fern|Bush|Sapling|Propagule/.test(name)){for(let i=0;i<5;i++){const x=2+i*3;const h=4+(i*7%9);rect(x,16-h,1,h,/Dead/.test(name)?'#88613b':green);rect(Math.max(0,x-2),17-h,3,2,tint);rect(x,19-h,3,1,light);}if(/Sapling|Propagule/.test(name)){rect(7,6,2,10,'#795338');rect(3,3,10,6,tint);rect(5,1,6,3,tint);}if(/Berry/.test(name)){rect(4,8,2,2,'#b72e3b');rect(10,5,2,2,'#b72e3b');}return;}
if(/Crop/.test(name)){for(let i=0;i<4;i++){const x=2+i*4;stem(x,3+i%2*2);for(let y=3+i%2*2;y<10;y+=3){rect(x-1,y,3,2,tint);}}return;}
stem(7);if(/Tulip/.test(name)){rect(4,3,8,4,tint);rect(5,7,6,2,tint);rect(4,2,2,2,tint);rect(10,2,2,2,tint);return;}
if(/Orchid|Lily/.test(name)){rect(4,3,4,3,tint);rect(9,5,4,3,tint);rect(6,7,4,2,tint);return;}
rect(5,2,6,2,tint);rect(3,4,10,4,tint);rect(5,8,6,2,tint);rect(6,5,4,2,/Poppy|Rose/.test(name)?'#542c30':'#e7bd45');
}
