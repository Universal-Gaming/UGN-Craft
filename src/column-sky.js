// Small wrapping sky-height field for rendered terrain. A slot belongs to
// one chunk, so a delayed unload after a teleport cannot erase a new chunk.
export const SKY_SIZE=160;
const wrap=(n,m)=>((n%m)+m)%m;
export const encodedHeight=y=>Math.max(1,Math.min(255,Math.floor(y)+32));
export function skyBlocking(block){
 return !!block&&!block.shape&&!/Leaves$|Glass|Water|Lava|Ice/.test(block.name);
}
export function skyColumns(size=SKY_SIZE){
 if(!Number.isInteger(size)||size<16||size%16)throw Error('Invalid sky field size');
 const bytes=new Uint8Array(size*size),owners=new Map(),slots=size/16;
 const slot=(x,z)=>wrap(x,slots)+','+wrap(z,slots);
 const at=(x,z)=>wrap(x,size)+wrap(z,size)*size;
 const clear=(cx,cz)=>{
  for(let x=cx*16;x<cx*16+16;x++)for(let z=cz*16;z<cz*16+16;z++)bytes[at(x,z)]=0;
 };
 return {bytes,size,
  update(cx,cz,batch,blocks){
   clear(cx,cz);owners.set(slot(cx,cz),cx+','+cz);
   for(const [id,list] of batch){
    if(!skyBlocking(blocks[id]))continue;
    for(const [x,y,z] of list){
     if(Math.floor(x/16)!==cx||Math.floor(z/16)!==cz)continue;
     const i=at(x,z);bytes[i]=Math.max(bytes[i],encodedHeight(y));
    }
   }
  },
  remove(cx,cz){
   const key=slot(cx,cz);if(owners.get(key)!==cx+','+cz)return false;
   clear(cx,cz);owners.delete(key);return true;
  },
  height(x,z){const n=bytes[at(x,z)];return n?n-32:null}
 };
}
// Mirror the shader's intentionally approximate column-based skylight.
export function caveSkyFactor(roofHeight,pointY){
 if(roofHeight===null)return 1;
 const t=Math.max(0,Math.min(1,(roofHeight+.5-pointY-1.1)/3.4));
 return 1-.62*t*t*(3-2*t);
}
