import {extraBlocks} from './registry.js';
export const blocks=[{name:'Grass',color:0x659b42},{name:'Dirt',color:0x795338},{name:'Stone',color:0x888e99},{name:'Sand',color:0xd9c38b},{name:'Wood',color:0x9b7046},{name:'Leaves',color:0x397d35},{name:'Planks',color:0xc39b63},{name:'Cobble',color:0x777980},{name:'Water',color:0x397dbd}];
blocks.push(...extraBlocks);
const blockIds=new Map(blocks.map((b,i)=>[b.name,i]));
export function generate(seed=42,size=96,ox=0,oz=0,stream=false){
const world=new Map();const put=(x,y,z,id)=>world.set([x,y,z].join(','),id);const id=n=>blockIds.get(n)??-1;const hash=(x,z,s=0)=>{const v=Math.sin(x*127.1+z*311.7+(seed+s)*19.3)*43758.5453;return v-Math.floor(v);};
function noise(x,z,scale,s=0){x/=scale;z/=scale;const a=Math.floor(x),b=Math.floor(z);let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(a,b,s)*(1-u)+hash(a+1,b,s)*u)*(1-v)+(hash(a,b+1,s)*(1-u)+hash(a+1,b+1,s)*u)*v;}
const trees=[],plants=[];const snow=id('Snow'),sand=id('Sand'),gravel=id('Gravel'),clay=id('Clay'),bedrock=id('Bedrock'),oreNames=['Coal Ore','Iron Ore','Copper Ore','Gold Ore','Diamond Ore','Redstone Ore'];const ores=oreNames.map(id);const plantIds=['Short Grass','Dandelion','Poppy','Fern','Cornflower'].map(id);
for(let x=ox-size/2;x<ox+size/2;x++)for(let z=oz-size/2;z<oz+size/2;z++){
const climate=noise(x,z,40,7),wet=noise(x,z,30,9),mountain=Math.max(0,noise(x,z,45,3)-.48)*34;
const continental=noise(x,z,180,31),ridge=1-Math.abs(noise(x,z,70,33)*2-1),river=Math.max(0,1-Math.abs(noise(x,z,65,5)-.5)*18);const inland=Math.max(0,(continental-.43)*2);const h=Math.floor(Math.max(-7,2+noise(x,z,28)*8+noise(x,z,9,2)*3+mountain+inland*ridge*15-Math.max(0,.48-continental)*48-river*7));const desert=climate>.68&&wet<.48,cold=climate<.32||h>17;const biome=cold?'taiga':desert?'desert':climate>.65&&wet>.68?'jungle':climate>.59&&wet<.55?'savanna':wet>.76?'dark forest':climate>.43&&climate<.58&&wet>.58&&wet<.68?'cherry grove':wet>.55?'forest':'plains';
for(let y=-10;y<=h;y++){let type=y===-10?bedrock:y===h?(h<0?(wet>.65?clay:gravel):h<=3||desert?sand:cold?snow:0):y>=h-2?(h<=3||desert?sand:1):2;if(type===2&&y<h-3){const cave=Math.sin(x*.19+y*.27+seed)+Math.cos(z*.21-y*.31)+Math.sin((x+z)*.12+y*.35);if(y>-10&&cave>2.25)continue;const q=hash(x+y*13,z-y*7,19);if(q>.985)type=ores[y< -5?3+Math.floor(hash(x,z,y)*3):Math.floor(hash(x,z,y)*3)];}put(x,y,z,type);}
for(let y=h+1;y<=3;y++)put(x,y,z,8);
if(h>3&&!desert&&(stream||Math.abs(x-ox)<size/2-3&&Math.abs(z-oz)<size/2-3)&&Math.hypot(x,z-10)>4){const q=hash(x,z,11);const threshold=biome==='jungle'?.95:biome==='dark forest'?.96:biome==='savanna'?.989:biome==='plains'?.996:wet>.55?.965:.992;if(q>threshold)trees.push([x,h,z,biome==='taiga'?'Spruce':biome==='jungle'?'Jungle':biome==='savanna'?'Acacia':biome==='dark forest'?'Dark Oak':biome==='cherry grove'?'Cherry':wet>.7?'Birch':'Oak']);else if(!cold&&q<.075)plants.push([x,h+1,z,plantIds[Math.floor(hash(x,z,13)*plantIds.length)]]);}
}
for(const [x,h,z,kind] of trees){const height=kind==='Jungle'?8+Math.floor(hash(x+3,z)*3):kind==='Spruce'?6:kind==='Dark Oak'?5:4+Math.floor(hash(x+3,z)*2);const log=id(kind+' Log'),leaf=id(kind+' Leaves');for(let y=1;y<=height;y++)put(x,h+y,z,log);for(let dy=-3;dy<=1;dy++)for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const radius=kind==='Spruce'?Math.max(1,Math.floor((2-dy)/2)):dy===1?1:3;if(Math.abs(dx)+Math.abs(dz)>radius)continue;const key=[x+dx,h+height+dy,z+dz].join(',');if(!world.has(key))world.set(key,leaf);}}
for(const [x,y,z,type] of plants)if(!world.has([x,y,z].join(',')))put(x,y,z,type);
return world;
}
export const neighbors=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
export function exposed(world,x,y,z){const self=world.get([x,y,z].join(','));return neighbors.some(([a,b,c])=>{const v=world.get([x+a,y+b,z+c].join(','));if(self===8)return v===undefined||!!blocks[v]?.shape;return v===undefined||v===8||!!blocks[v]?.shape||/Leaves$|Glass/.test(blocks[v]?.name||'');});}

export function generateChunk(seed,cx,cz){const x0=cx*16,z0=cz*16;const area=generate(seed,24,x0+8,z0+8,true);for(const key of area.keys()){const [x,y,z]=key.split(',').map(Number);if(x<x0||x>=x0+16||z<z0||z>=z0+16)area.delete(key);}return area;}
