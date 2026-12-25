export const blocks = [{name:'Grass',color:0x659b42},{name:'Dirt',color:0x795338},{name:'Stone',color:0x888e99},{name:'Sand',color:0xd9c38b},{name:'Wood',color:0x9b7046}];
export function generate(seed=42,size=48){
const world=new Map();
const put=(x,y,z,id)=>world.set([x,y,z].join(','),id);
for(let x=-size/2;x<size/2;x++)for(let z=-size/2;z<size/2;z++){
const h=Math.floor(4+2*Math.sin(x*.16+seed)+2*Math.cos(z*.18+seed)+Math.sin((x+z)*.31));
for(let y=-2;y<=h;y++)put(x,y,z,y===h?0:y>=h-2?1:2);
}
return world;
}
export const neighbors=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
export function exposed(world,x,y,z){return neighbors.some(([a,b,c])=>!world.has([x+a,y+b,z+c].join(',')));}
