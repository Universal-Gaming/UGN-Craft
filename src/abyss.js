// Original subterranean halls, exclusively in the opt-in Abyssal Reach
// generator. Every write is clipped to its chunk, including the approach.
import {climateMap} from './climate.js';
export const deepHostiles=['Basalt Lurker','Echo Warden'];
export const abyssCourts=[
 {name:'Basalt Reliquary',x:40,z:-24,floor:-13,stone:'Slate',trim:'Deepslate Tiles',lamp:'Stellar Lantern',kind:deepHostiles[0]},
 {name:'Echo Archive',x:-56,z:40,floor:-16,stone:'Deepslate Bricks',trim:'Star-Iron Inlay',lamp:'Twilight Pearl Beacon',kind:deepHostiles[1]}
];
export function abyssSites(seed){
 const sample=climateMap(seed);
 return abyssCourts.map(v=>{
  // A long, stepped ramp links the chamber to daylight. Entry sits at
  // the greater of nearby ground and sea level; top landing is open.
  let top=4; while(top<55&&top<sample(v.x+6+top-v.floor+1,v.z).h)top++;
  const entryX=v.x+6+top-v.floor;
  return {...v,top,entryX,entrance:{name:v.name+' entrance',x:entryX,z:v.z,y:top+2.12}};
 });
}
export function buildAbyss(area,seed,cx,cz,ids){
 const sample=climateMap(seed),x0=cx*16,z0=cz*16,inside=(x,z)=>x>=x0&&x<x0+16&&z>=z0&&z<z0+16;
 for(const v of abyssSites(seed)){
  const set=(x,y,z,n)=>{if(inside(x,z)){const id=ids.get(n);if(id!==undefined)area.set([x,y,z].join(','),id)}};
  const clear=(x,y,z)=>{if(inside(x,z))area.delete([x,y,z].join(','))};
  if(x0>v.entryX+2||x0+15<v.x-6||z0>v.z+6||z0+15<v.z-6)continue;
  for(let x=-6;x<=6;x++)for(let z=-6;z<=6;z++){
   const X=v.x+x,Z=v.z+z,edge=Math.max(Math.abs(x),Math.abs(z));
   set(X,v.floor,Z,(x===0||z===0||edge===4)?v.trim:v.stone);
   set(X,v.floor+5,Z,v.stone);
   for(let h=1;h<=4;h++){if(edge===6&&!(x===6&&Math.abs(z)<=1))set(X,v.floor+h,Z,v.stone);else clear(X,v.floor+h,Z)}
   if(edge===5&&Math.abs(x)===5&&Math.abs(z)===5){set(X,v.floor+1,Z,v.trim);set(X,v.floor+2,Z,v.lamp)}
   if(x===-4&&Math.abs(z)===3)set(X,v.floor+1,Z,'Vault Cache');
  }
  for(let x=v.x+6;x<=v.entryX;x++){
   const floor=v.floor+x-v.x-6;
   for(let dz=-2;dz<=2;dz++){
    const z=v.z+dz;set(x,floor,z,dz===0?v.trim:v.stone);
    for(let h=1;h<=4;h++){
     if(Math.abs(dz)===2&&x!==v.entryX)set(x,floor+h,z,h===2&&x%6===0?v.lamp:v.stone);
     else clear(x,floor+h,z);
    }
    if(x>=v.entryX-1&&Math.abs(dz)<=1)for(let y=floor+1;y<=55;y++)clear(x,y,z);
   }
  }
  // Connect the open mouth to the adjacent ground, even on uneven terrain.
  for(let x=v.entryX+1;x<=v.entryX+2;x++)for(let dz=-1;dz<=1;dz++){
   const z=v.z+dz,y=Math.max(4,sample(x,z).h);
   set(x,y,z,v.stone);for(let h=1;h<=4;h++)clear(x,y+h,z);
  }
  // An illuminated landing gives the surface approach a visible marker.
  for(const z of [v.z-2,v.z+2]){set(v.entryX,v.top+1,z,v.trim);set(v.entryX,v.top+2,z,v.lamp)}
 }
}
export const deepGround=(read,x,z,hint)=>{
 if(!Number.isFinite(hint))return null;
 const top=Math.floor(hint+.45);
 for(let y=top;y>=top-2;y--){const b=read(x,y,z);if(!b||b.shape)continue;
  if(/Water|Lava|Log|Leaves/.test(b.name)||b.fluid)return null;
  if(read(x,y+1,z)&&!read(x,y+1,z).shape||read(x,y+2,z)&&!read(x,y+2,z).shape)continue;
  return y+.5;
 }
 return null;
};
