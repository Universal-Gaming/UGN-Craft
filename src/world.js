import {extraBlocks} from './registry.js';
export const blocks=[{name:'Grass',color:0x659b42},{name:'Dirt',color:0x795338},{name:'Stone',color:0x888e99},{name:'Sand',color:0xd9c38b},{name:'Wood',color:0x9b7046},{name:'Leaves',color:0x397d35},{name:'Planks',color:0xc39b63},{name:'Cobble',color:0x777980},{name:'Water',color:0x397dbd}];
blocks.push(...extraBlocks);
export function generate(seed=42,size=64){
const world=new Map();const put=(x,y,z,id)=>world.set([x,y,z].join(','),id);const hash=(x,z)=>{const v=Math.sin(x*127.1+z*311.7+seed*19.3)*43758.5453;return v-Math.floor(v);};const trees=[];
for(let x=-size/2;x<size/2;x++)for(let z=-size/2;z<size/2;z++){
const h=Math.floor(4+3*Math.sin(x*.10+seed)+3*Math.cos(z*.12+seed)+1.4*Math.sin((x+z)*.23));
for(let y=-3;y<=h;y++)put(x,y,z,y===h?(h<=2?3:0):y>=h-2?(h<=2?3:1):2);
for(let y=h+1;y<=1;y++)put(x,y,z,8);
if(h>3&&hash(x,z)>.984&&Math.abs(x)<size/2-3&&Math.abs(z)<size/2-3&&Math.hypot(x,z-10)>5)trees.push([x,h,z]);
}
for(const [x,h,z] of trees){const height=4+Math.floor(hash(x+3,z)*2);for(let y=1;y<=height;y++)put(x,h+y,z,4);for(let dy=-2;dy<=1;dy++)for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){if(Math.abs(dx)+Math.abs(dz)> (dy===1?1:3))continue;const key=[x+dx,h+height+dy,z+dz].join(',');if(!world.has(key))world.set(key,5);}}
return world;
}
export const neighbors=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
export function exposed(world,x,y,z){return neighbors.some(([a,b,c])=>{const v=world.get([x+a,y+b,z+c].join(','));return v===undefined||v===8;});}
