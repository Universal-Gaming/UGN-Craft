// Original Wildlight flora, in the existing transparent 16x16 tile contract.
// Each silhouette is hand-authored from small pixel strokes, not an asset import.
const hex=n=>n.toString(16).padStart(6,'0');
const tone=(base,f)=>'#'+[16,8,0].map(s=>Math.max(0,Math.min(255,Math.round((base>>s&255)*f))).toString(16).padStart(2,'0')).join('');
export function drawPlant(ctx,name,color){
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const ink='#'+hex(color),shade=tone(color,.68),mid=tone(color,.88),highlight=tone(color,1.23);
 const green='#537e48',light='#91b46a',dark='#315740',twig='#745342';
 const pix=(x,y,c)=>rect(x,y,1,1,c);
 const stem=(x,y,leaves=true)=>{
  rect(x,y,1,16-y,green);rect(x+1,y+2,1,14-y,dark);
  if(leaves){rect(x-3,11,3,1,green);rect(x-4,10,3,1,light);rect(x+2,12,3,1,green);rect(x+3,11,2,1,light)}
 };
 function tuft(x,h,lean,c){
  for(let k=0;k<h;k++){const dx=Math.round(lean*(k/h)**1.5);pix(x+dx,15-k,k>h*.67?light:c);if(k<2)pix(x+dx+1,15-k,dark)}
 }
 if(name==='Short Grass'){
  for(const [x,h,lean] of [[3,5,-2],[5,8,-2],[7,6,0],[9,9,2],[11,5,3],[12,4,1]])tuft(x,h,lean,ink);
  return;
 }
 if(name==='Fern'){
  stem(7,4,false);
  for(let i=0;i<4;i++){const y=7+i*2,w=2+i;rect(7-w,y,w,1,mid);rect(7-w,y-1,2,1,highlight);rect(8,y+1,w,1,shade);rect(8+w-2,y,2,1,ink)}
  pix(7,3,highlight);pix(8,5,ink);return;
 }
 if(name==='Dead Bush'){
  rect(7,6,1,10,twig);
  for(const [x,y] of [[6,12],[5,11],[4,10],[3,9],[4,8],[5,7],[8,10],[9,9],[10,8],[11,7],[10,6],[7,5],[6,4],[8,3]])pix(x,y,mid);
  rect(7,13,2,3,shade);return;
 }
 if(/Sapling|Propagule/.test(name)){
  rect(7,7,2,9,twig);rect(6,12,2,1,dark);rect(9,10,2,1,twig);
  if(/Spruce/.test(name)){
   for(let i=0;i<3;i++){const w=3+i*2,y=2+i*3;rect(8-Math.floor(w/2),y,w,2,ink);rect(8-Math.floor(w/2),y,w,1,highlight);rect(7-i,y+2,3+i*2,1,shade)}
  }else{
   rect(6,3,4,2,highlight);rect(3,5,9,3,ink);rect(5,8,9,2,mid);rect(4,7,2,2,highlight);rect(10,6,3,2,shade);rect(6,10,5,1,shade);pix(9,4,highlight);
  }return;
 }
 if(/Berry Bush/.test(name)){
  rect(7,13,2,3,twig);
  for(const [x,y,w,h] of [[3,10,10,4],[4,7,8,3],[6,5,5,2],[2,12,12,3]])rect(x,y,w,h,mid);
  rect(4,9,3,2,highlight);rect(9,7,2,2,ink);rect(9,12,4,2,shade);
  for(const [x,y] of [[5,11],[10,9],[8,6],[11,13]]){rect(x,y,2,2,'#a54052');pix(x,y,'#e98f84')}
  return;
 }
 if(/Mushroom/.test(name)){
  rect(7,10,3,6,'#b8ac94');rect(7,11,1,5,'#e4d9ba');rect(5,14,2,1,dark);
  rect(4,6,8,2,highlight);rect(2,8,12,3,ink);rect(3,11,10,1,shade);rect(4,8,3,1,highlight);
  if(/Red/.test(name)){rect(5,7,2,2,'#eee2cb');rect(10,9,2,1,'#eee2cb');pix(4,10,'#eee2cb')}
  else{pix(9,7,mid);rect(9,10,4,1,mid)}return;
 }
 if(/Crop/.test(name)){
  for(const [x,y] of [[3,7],[7,3],[11,5]]){
   stem(x,y,false);
   if(/Wheat/.test(name)){for(let i=0;i<3;i++){rect(x-1,y+i*2,3,1,i===0?highlight:ink);pix(x+1,y+i*2+1,shade)}}
   else if(/Wart/.test(name)){rect(x-2,y,5,3,ink);rect(x-1,y,2,1,highlight);rect(x,y+3,3,1,shade)}
   else{for(let i=0;i<3;i++){rect(x-2,y+i*2,2,1,highlight);rect(x+1,y+i*2+1,2,1,mid)}}
  }return;
 }
 // Several small blooms give a meadow recognizable silhouettes rather than
 // identical oversized squares. All plants still use the same block shape.
 if(/Tulip/.test(name)){
  stem(7,8);rect(4,5,2,4,mid);rect(7,6,2,3,ink);rect(10,5,2,4,highlight);
  rect(5,8,6,2,ink);rect(6,10,4,1,shade);pix(5,5,highlight);return;
 }
 if(/Orchid|Lily/.test(name)){
  stem(7,5);
  rect(4,6,3,2,mid);rect(8,4,3,3,ink);rect(10,5,2,1,highlight);
  rect(5,9,3,2,ink);pix(5,9,highlight);rect(9,8,3,2,shade);
  pix(10,8,highlight);return;
 }
 if(/Allium|Bluet/.test(name)){
  stem(7,7);
  for(const [x,y] of [[6,3],[9,4],[4,5],[7,6],[10,7],[5,8]]){rect(x,y,2,2,ink);pix(x,y,highlight);pix(x+1,y+1,shade)}
  return;
 }
 if(/Dandelion/.test(name)){
  stem(7,9);rect(5,6,6,2,ink);rect(4,8,8,2,mid);rect(6,10,4,1,shade);
  rect(6,5,2,2,highlight);pix(10,6,highlight);pix(7,8,highlight);return;
 }
 if(/Cornflower/.test(name)){
  stem(7,8);for(const [x,y] of [[7,3],[4,5],[10,5],[5,8],[9,8]]){rect(x,y,2,2,ink);pix(x,y,highlight)}
  rect(6,6,4,3,mid);pix(7,6,'#c2d6e8');pix(8,7,shade);return;
 }
 if(/Torchflower/.test(name)){
  stem(7,8);rect(7,3,2,2,highlight);rect(5,5,6,3,ink);rect(6,8,4,2,shade);pix(8,5,'#f0db79');return;
 }
 stem(7,8);
 rect(5,4,5,2,ink);rect(3,6,10,3,ink);rect(5,9,6,1,shade);
 rect(4,6,2,1,highlight);rect(10,6,2,1,highlight);rect(6,7,4,2,/Poppy|Rose/.test(name)?'#553840':'#d8b05a');
 pix(6,7,/Poppy|Rose/.test(name)?'#94725a':'#f1d484');
}
