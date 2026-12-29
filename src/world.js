import {buildAbyss} from './abyss.js';
import {extendUnderdeep} from './underdeep.js';
import {fluidKind,fluidFaces} from './fluid-surface.js';
import {buildVault,buildPassage,riftVaults,crownVaults} from './vaults.js';
import {scatterWilds} from './wilds.js';
import {climateMap} from './climate.js';
import {enrich} from './living.js';
import {decorateFrontier,frontierRegion,hash} from './frontier.js';
import {structureLayout,structureBlocks} from './structures.js';
import {buildHomesteadSite} from './homestead-sites.js';
import {extraBlocks} from './registry.js';
export const blocks=[{name:'Grass',color:0x659b42},{name:'Dirt',color:0x795338},{name:'Stone',color:0x888e99},{name:'Sand',color:0xd9c38b},{name:'Wood',color:0x9b7046},{name:'Leaves',color:0x397d35},{name:'Planks',color:0xc39b63},{name:'Cobble',color:0x777980},{name:'Water',color:0x397dbd}];
blocks.push(...extraBlocks);
const blockIds=new Map(blocks.map((b,i)=>[b.name,i]));
export function generate(seed=42,size=96,ox=0,oz=0,stream=false){
const world=new Map();const put=(x,y,z,id)=>world.set([x,y,z].join(','),id);const id=n=>blockIds.get(n)??-1;const hash=(x,z,s=0)=>{const v=Math.sin(x*127.1+z*311.7+(seed+s)*19.3)*43758.5453;return v-Math.floor(v);};
const sample=climateMap(seed);
const trees=[],plants=[],decorations=[];const snow=id('Snow'),sand=id('Sand'),gravel=id('Gravel'),clay=id('Clay'),bedrock=id('Bedrock'),oreNames=['Coal Ore','Iron Ore','Copper Ore','Gold Ore','Diamond Ore','Redstone Ore'];const ores=oreNames.map(id);const rockTypes=['Granite','Diorite','Andesite','Slate'].map(id);const plantIds=['Short Grass','Dandelion','Poppy','Fern','Cornflower'].map(id);
for(let x=ox-size/2;x<ox+size/2;x++)for(let z=oz-size/2;z<oz+size/2;z++){
const {wet,h,cold,desert,biome}=sample(x,z);
for(let y=-10;y<=h;y++){let type=y===-10?bedrock:y===h?(h<0?(wet>.65?clay:gravel):h<=3||desert?sand:cold?snow:0):y>=h-2?(h<=3||desert?sand:1):2;if(type===2&&y<h-3){const cave=Math.sin(x*.19+y*.27+seed)+Math.cos(z*.21-y*.31)+Math.sin((x+z)*.12+y*.35);const tunnel=Math.abs(Math.sin(x*.11+Math.sin(z*.08)*2+y*.19+seed))+Math.abs(Math.cos(z*.13+y*.24+Math.sin(x*.09)));if(y>-9&&h>4&&(cave>2.05||tunnel<.24))continue;const q=hash(x+y*13,z-y*7,19);const vein=Math.sin(x*.38+y*.31+seed)*Math.cos(z*.32-y*.27);if(vein>.78&&q>.48)type=ores[y<-5?3+Math.floor(hash(Math.floor(x/5),Math.floor(z/5),Math.floor(y/4))*3):Math.floor(hash(Math.floor(x/5),Math.floor(z/5),Math.floor(y/4))*3)];else if(q>.995)type=ores[y<-5?3:0];else if(vein<-.65)type=rockTypes[Math.floor(hash(Math.floor(x/8),Math.floor(z/8),Math.floor(y/5))*rockTypes.length)];}put(x,y,z,type);}
for(let y=h+1;y<=3;y++)put(x,y,z,8);
if(h>4&&Math.hypot(x,z-10)>6){const d=hash(x,z,71);if(desert&&d>.997&&id('Cactus')>=0)decorations.push([x,h+1,z,id('Cactus'),2+Math.floor(hash(x,z,72)*2)]);else if(!desert&&d>.998)decorations.push([x,h+1,z,id('Cobble')>=0?id('Cobble'):7,1]);}
if(h>3&&!desert&&(stream||Math.abs(x-ox)<size/2-3&&Math.abs(z-oz)<size/2-3)&&Math.hypot(x,z-10)>4){const q=hash(x,z,11);const threshold=biome==='jungle'?.95:biome==='dark forest'?.96:biome==='savanna'?.989:biome==='plains'?.996:wet>.55?.965:.992;if(q>threshold)trees.push([x,h,z,biome==='taiga'?'Spruce':biome==='jungle'?'Jungle':biome==='savanna'?'Acacia':biome==='dark forest'?'Dark Oak':biome==='cherry grove'?'Cherry':wet>.7?'Birch':'Oak']);else if(!cold&&q<.075)plants.push([x,h+1,z,plantIds[Math.floor(hash(x,z,13)*plantIds.length)]]);}
}
for(const [x,h,z,kind] of trees){const height=kind==='Jungle'?8+Math.floor(hash(x+3,z)*3):kind==='Spruce'?6:kind==='Dark Oak'?5:4+Math.floor(hash(x+3,z)*2);const log=id(kind+' Log'),leaf=id(kind+' Leaves');for(let y=1;y<=height;y++)put(x,h+y,z,log);for(let dy=-3;dy<=1;dy++)for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const radius=kind==='Spruce'?Math.max(0,Math.floor((2-dy)/2)):kind==='Acacia'?(dy<-1?0:dy===1?2:4):kind==='Cherry'?(dy<-2?1:dy===1?2:4):kind==='Jungle'?(dy<-2?1:dy===1?2:4):dy===1?1:3;if(Math.abs(dx)+Math.abs(dz)>radius||kind==='Acacia'&&dy<-1||kind==='Cherry'&&dy===1&&hash(x+dx,z+dz,27)<.25)continue;const key=[x+dx,h+height+dy,z+dz].join(',');if(!world.has(key))world.set(key,leaf);}}
for(const [x,y,z,type] of plants)if(!world.has([x,y,z].join(',')))put(x,y,z,type);
for(const [x,y,z,type,height] of decorations)for(let dy=0;dy<height;dy++){const k=[x,y+dy,z].join(',');if(!world.has(k))world.set(k,type);}
return world;
}
export const neighbors=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
export function exposed(world,x,y,z){const self=world.get([x,y,z].join(','));if(fluidKind(blocks[self]))return fluidFaces(world,blocks,x,y,z).length>0;return neighbors.some(([a,b,c])=>{const v=world.get([x+a,y+b,z+c].join(','));return v===undefined||fluidKind(blocks[v])==='water'||!!blocks[v]?.shape||/Leaves$|Glass/.test(blocks[v]?.name||'');});}

export function generateChunk(seed,cx,cz,preset='classic'){const isCrown=preset==='crownlands',isRift=preset==='riftlands',isVault=preset==='vaults';if(isVault)preset='wilds';const x0=cx*16,z0=cz*16;const area=generate(seed,24,x0+8,z0+8,true);for(const key of area.keys()){const [x,y,z]=key.split(',').map(Number);if(x<x0||x>=x0+16||z<z0||z>=z0+16)area.delete(key);}if(preset==='underdeep'||preset==='abyss')extendUnderdeep(area,seed,cx,cz,blockIds);const structure=structureLayout(seed,cx,cz,preset);if(structure&&preset==='homestead'){buildHomesteadSite(area,structure,blocks,blockIds,climateMap(seed))}else if(structure){const {x,z,kind}=structure;let y=null;for(let h=55;h>=4;h--){const b=area.get([x,h,z].join(','));if(b!==undefined&&b!==8&&!blocks[b]?.shape&&!/Log|Leaves/.test(blocks[b]?.name||'')){y=h;break;}}if(y!==null){for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)for(let dy=1;dy<=5;dy++)area.delete([x+dx,y+dy,z+dz].join(','));for(const [dx,dy,dz,name] of structureBlocks(kind)){const id=blockIds.get(name);if(id!==undefined)area.set([x+dx,y+dy,z+dz].join(','),id);}}}if(preset!=='classic'&&['wilds','frontier','living','homestead','riftlands','crownlands'].includes(preset))decorateFrontier(area,seed,cx,cz,blocks,blockIds);
if(preset==='wilds'||preset==='homestead'||isRift||isCrown)scatterWilds(area,seed,cx,cz,blocks,blockIds,isCrown?'crownlands':isRift);
if(preset==='living')enrich(area,seed,cx,cz,blocks,blockIds,frontierRegion,hash);
if(preset==='abyss')buildAbyss(area,seed,cx,cz,blockIds);
if(isCrown){buildVault(area,seed,cx,cz,blockIds,crownVaults);buildPassage(area,seed,cx,cz,blockIds,crownVaults)}
if(isRift){buildVault(area,seed,cx,cz,blockIds,riftVaults);buildPassage(area,seed,cx,cz,blockIds,riftVaults)}
if(isVault){buildVault(area,seed,cx,cz,blockIds);buildPassage(area,seed,cx,cz,blockIds)}
return area;}
