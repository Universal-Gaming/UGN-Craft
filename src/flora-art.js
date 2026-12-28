import {BoxGeometry,BufferAttribute,BufferGeometry,Color,DoubleSide,MeshLambertMaterial,PlaneGeometry} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {hash} from './frontier.js';

// Deterministic, cell-bounded art only. The block position, collision, harvest,
// crop stage and saved terrain identity never change.
export function floraPose(seed,x,y,z,name,edited=false){
 if(edited||/ Crop$/.test(name))return {yaw:0,width:1,height:1,x:0,z:0,light:1};
 const sample=n=>hash(seed,x+y*19,z-y*11,n);
 const height=(name==='Short Grass'?.66:.82)+(name==='Short Grass'?.34:.18)*sample(761);
 return {yaw:Math.PI*2*sample(762),width:.78+.22*sample(763),height,x:(sample(764)-.5)*.08,z:(sample(765)-.5)*.08,light:.91+.17*sample(766)};
}
export function plantMatrix(array,o,x,y,z,pose){
 const c=Math.cos(pose.yaw)*pose.width,s=Math.sin(pose.yaw)*pose.width;
 array[o]=c;array[o+2]=-s;array[o+5]=pose.height;array[o+8]=s;array[o+10]=c;array[o+12]=x+pose.x;array[o+13]=y-(1-pose.height)/2;array[o+14]=z+pose.z;array[o+15]=1;
}

// Three original, small, angular flower profiles; flat petals remain cheap,
// but unlike crossed sprites they have a real top, stem and leaf silhouette.
const flowerKinds={
 Dandelion:{petals:8,reach:.176,width:.066,rim:.025,center:0xe3a847},
 Poppy:{petals:4,reach:.225,width:.108,rim:.031,center:0x60373f},
 Cornflower:{petals:6,reach:.195,width:.058,rim:.065,center:0x9fbbec},
 'Blue Orchid':{petals:5,reach:.235,width:.105,rim:.075,center:0xe1d6a3},
 Allium:{petals:9,reach:.165,width:.05,rim:.095,center:0x684877},
 'Azure Bluet':{petals:4,reach:.153,width:.066,rim:.018,center:0xe4b65c},
 'Oxeye Daisy':{petals:9,reach:.214,width:.06,rim:.02,center:0xd6a34d},
 'Wither Rose':{petals:5,reach:.199,width:.092,rim:.055,center:0x8f647d},
 'Rift Bloom':{petals:6,reach:.24,width:.07,rim:.115,center:0x73e4d9},
 'Frostbell':{petals:5,reach:.17,width:.07,rim:.13,center:0x729abe},
 'Dusk Orchid':{petals:5,reach:.25,width:.105,rim:.082,center:0xcb77ba},
 'Flare Lily':{petals:7,reach:.243,width:.075,rim:.045,center:0xffdb87}
};
function colored(geometry,color){
 const out=geometry.index?geometry.toNonIndexed():geometry;if(out!==geometry)geometry.dispose();
 out.deleteAttribute('uv');
 const tint=new Color(color),a=new Float32Array(out.attributes.position.count*3);
 for(let i=0;i<a.length;i+=3){a[i]=tint.r;a[i+1]=tint.g;a[i+2]=tint.b}
 out.setAttribute('color',new BufferAttribute(a,3));return out;
}
function merge(pieces){const g=mergeGeometries(pieces);for(const piece of pieces)piece.dispose();return g;}
function box(color,x,y,z,w,h,d){return colored(new BoxGeometry(w,h,d).translate(x,y,z),color)}
function poly(points,color){
 const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(points.flat()),3));g.computeVertexNormals();return colored(g,color);
}
export function flowerGeometry(name,color){
 const info=flowerKinds[name];if(!info)return null;
 const pieces=[box(0x426c35,0,-.225,0,.043,.55,.043),box(info.center,0,.075,0,.12,.055,.12)];
 for(const d of [-1,1]){
  const root=[0,-.30,0],tip=[d*.185,-.19,.025],front=[d*.09,-.225,.052],rear=[d*.09,-.225,-.054];
  pieces.push(poly([root,front,tip,root,tip,rear],0x6c984d));
 }
 const at=(angle,r,y)=>[Math.cos(angle)*r,y,Math.sin(angle)*r];
 for(let i=0;i<info.petals;i++){
  const a=i*Math.PI*2/info.petals,root=at(a,.038,.07),tip=at(a,info.reach,.09+info.rim);
  const l=at(a-.6,info.width+.09,.079),r=at(a+.6,info.width+.09,.079),middle=at(a,info.reach*.67,.115);
  const tint=new Color(color).multiplyScalar(i%2?.91:1.04),rim=new Color(color).multiplyScalar(i%2?1.16:1.04);
  pieces.push(poly([root,middle,l,root,r,middle],tint),poly([l,middle,tip,middle,r,tip],rim));
 }
 return merge(pieces);
}
export function mushroomGeometry(name,color){
 const cap=new Color(color),shadow=cap.clone().multiplyScalar(.65),top=cap.clone().multiplyScalar(1.14);
 const parts=[
  box(0xc0ad91,0,-.32,0,.16,.36,.16),
  box(0xd7c5a9,.022,-.29,-.024,.09,.32,.09),
  box(0x977e67,0,-.14,0,.40,.075,.40),
  box(shadow,0,-.035,0,.49,.13,.49),
  box(cap,0,.06,0,.44,.12,.44),
  box(top,0,.14,0,.32,.045,.32)
 ];
 const fleck=name==='Red Mushroom'?0xe1d5bc:name==='Mooncap'?0xb7fff0:cap.clone().multiplyScalar(.88);
 parts.push(box(fleck,-.077,.169,.048,.057,.015,.071),box(fleck,.09,.126,-.12,.069,.015,.047));
 return merge(parts);
}
// All remaining flora use low-poly leaf and stem shapes, not billboards.
// Coordinate bounds are deliberately inside the original voxel cell.
const at=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
function leaf(parts,color,a,rootRadius,rootY,tipRadius,tipY,width){
 const root=at(a,rootRadius,rootY),tip=at(a,tipRadius,tipY),mid=at(a,(rootRadius+tipRadius)*.5,(rootY+tipY)*.5+.035);
 const perpendicular=[-Math.sin(a)*width,0,Math.cos(a)*width];
 const l=mid.map((v,i)=>v+perpendicular[i]),r=mid.map((v,i)=>v-perpendicular[i]);
 parts.push(poly([root,l,mid,root,mid,r,l,tip,mid,mid,tip,r],color));
}
function stalkFlower(name,color){
 const parts=[box(0x537c42,0,-.21,0,.045,.58,.045)];
 for(const a of [0,2.5,4.7])leaf(parts,0x709552,a,0,-.26,.20,-.12,.045);
 const ink=new Color(color),light=ink.clone().multiplyScalar(1.14),dark=ink.clone().multiplyScalar(.75);
 if(name.includes('Tulip')){
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3,c=i%2?ink:light;
   const root=at(a,.025,.065),l=at(a-.46,.106,.145),r=at(a+.46,.106,.145),tip=at(a,.14,.24);
   parts.push(poly([root,l,r,l,tip,r],c));
  }
  parts.push(box(dark,0,.085,0,.12,.06,.12));
 }else if(name==='Lily of the Valley'){
  for(let i=0;i<3;i++){
   const a=i*2.4,y=.19-i*.087,x=Math.cos(a)*.112,z=Math.sin(a)*.112;
   leaf(parts,0x709552,a,0,y-.025,.13,y+.025,.021);
   parts.push(box(light,x,y-.045,z,.104,.085,.103),box(dark,x,y-.09,z,.075,.025,.075));
  }
 }else{
  for(let i=0;i<4;i++){
   const w=.19-i*.032,y=.03+i*.087;
   parts.push(box(i%2?ink:dark,0,y,0,w,.089,w));
   parts.push(box(light,.02,y+.04,0,w*.68,.025,w*.7));
  }
 }
 return merge(parts);
}
function blades(name,color){
 const parts=[],ink=new Color(color),bright=ink.clone().multiplyScalar(1.17);
 if(name==='Fern'||name==='Glowfern'){
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5+.15;
   leaf(parts,ink,a,0,-.49,.30,-.035,.035);
   for(let j=1;j<=3;j++){
    const r=.035+j*.066,y=-.48+j*.119;
    for(const s of [-1,1]){
     const t=a+s*.66;const root=at(a,r,y),tip=at(t,r+.10,y+.045),mid=at((a+t)*.5,r+.065,y+.026);
     const l=[mid[0]-.018,mid[1]+.016,mid[2]+.02],q=[mid[0]+.018,mid[1]-.016,mid[2]-.02];
     parts.push(poly([root,l,tip,root,tip,q],j===3?bright:ink));
    }
   }
  }
 }else{
  const n=name==='Mist Reed'?5:7;
  for(let i=0;i<n;i++){
   const a=i*2.39996,r=.025+(i%3)*.035,h=(name==='Mist Reed'?.33:.20)-(i%3)*.09;
   leaf(parts,i%3?ink:bright,a,r,-.50,.18+(i%3)*.036,h,name==='Mist Reed'?.023:.038);
   if(name==='Mist Reed')parts.push(box(bright,...at(a,.18+(i%3)*.036,h-.025),.055,.087,.055));
  }
 }
 return merge(parts);
}
function woodyPlant(name,color){
 const parts=[],ink=new Color(color),hi=ink.clone().multiplyScalar(1.16),lo=ink.clone().multiplyScalar(.68);
 if(name==='Dead Bush'){
  parts.push(box(0x6e5139,0,-.31,0,.065,.38,.065));
  for(let i=0;i<6;i++){
   const a=i*2.4;leaf(parts,i%2?ink:lo,a,0,-.38,.25,-.03+(i%3)*.12,.022);
   leaf(parts,ink,a,.13,-.10,.28,.22,.014);
  }
 }else if(name==='Sweet Berry Bush'){
  parts.push(box(0x725137,0,-.32,0,.065,.35,.065),box(lo,0,-.15,0,.43,.33,.43),box(ink,0,.025,0,.37,.22,.37),box(hi,0,.16,0,.23,.09,.23));
  for(let i=0;i<5;i++){const a=i*2.39996;parts.push(box(0xc44a5b,...at(a,.23,-.13+(i%3)*.10),.076,.072,.076))}
 }else{
  parts.push(box(0x81583f,0,-.19,0,.065,.62,.065));
  if(name==='Spruce Sapling'){
   for(let i=0;i<3;i++)parts.push(box(i%2?ink:lo,0,-.19+i*.16,0,.42-i*.105,.16,.42-i*.105));
   parts.push(box(hi,0,.30,0,.10,.13,.10));
  }else if(name==='Mangrove Propagule'){
   for(let i=0;i<3;i++)leaf(parts,ink,i*2.094,0,.10,.19,.32,.055);
   parts.push(box(hi,0,.23,0,.08,.23,.08));
  }else{
   parts.push(box(lo,0,-.04,0,.35,.20,.35),box(ink,0,.12,0,.42,.22,.40),box(hi,.04,.26,-.04,.27,.10,.27));
   for(const a of [0,2.094,4.188])parts.push(box(ink,...at(a,.18,.045),.15,.15,.15));
  }
 }
 return merge(parts);
}
function cropArt(name,color){
 const parts=[],ink=new Color(color),hi=ink.clone().multiplyScalar(1.15),base=0x668f43;
 for(let i=0;i<3;i++){
  const a=i*2.094,x=Math.cos(a)*.12,z=Math.sin(a)*.12;
  if(name==='Wheat Crop'){
   parts.push(box(base,x,-.22,z,.026,.56,.026),box(ink,x,.10,z,.09,.24,.075),box(hi,x,.22,z,.047,.026,.047));
  }else if(name==='Nether Wart Crop'){
   parts.push(box(0x67392f,x,-.28,z,.052,.4,.052),box(ink,x,-.035,z,.15,.14,.14),box(hi,x,.045,z,.095,.046,.095));
  }else{
   const greens=name==='Beetroot Crop'?0x568456:color;
   parts.push(box(base,x,-.37,z,.043,.25,.046));
   for(let j=0;j<3;j++){
    const angle=a+j*2.094,r=.26,y=-.09+(j%2)*.17;
    leaf(parts,greens,angle,.04,-.40,r,y,.047);
   }
  }
 }
 return merge(parts);
}
export function speciesGeometry(name,color){
 const flower=flowerGeometry(name,color);if(flower)return flower;
 if(/^(Brown Mushroom|Red Mushroom|Mooncap)$/.test(name))return mushroomGeometry(name,color);
 if(/Tulip|Lily of the Valley|Torchflower|Sunspike/.test(name))return stalkFlower(name,color);
 if(/^(Short Grass|Fern|Glowfern|Ember Tuft|Mist Reed)$/.test(name))return blades(name,color);
 if(/Sapling|Propagule|Dead Bush|Sweet Berry Bush/.test(name))return woodyPlant(name,color);
 if(/ Crop$/.test(name))return cropArt(name,color);
 return null;
}
export function floraArt(blocks,materials,base){
 const radial=mergeGeometries([0,Math.PI/3,2*Math.PI/3].map(a=>new PlaneGeometry(.88,1).rotateY(a)));
 const models=new Map(),material=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
 return id=>{
  if(models.has(id))return models.get(id);
  const b=blocks[id];if(b.shape!=='plant')return null;
  const geometry=speciesGeometry(b.name,b.color);
  const art=geometry?{geometry,material}:{geometry:/ Crop$/.test(b.name)?base:radial,material:materials[id]};
  models.set(id,art);return art;
 };
}
