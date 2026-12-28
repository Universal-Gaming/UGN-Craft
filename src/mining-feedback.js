// Presentation only: these profiles never change mining hardness or loot.
export function impactProfile(block){
 const name=block?.name??'';
 if(block?.fluid||name==='Water'||name==='Lava')return 'liquid';
 if(/Glass|Ice|Crystal|Amethyst/.test(name)&&!/ Ore$/.test(name))return 'glass';
 if(/ Ore$|Stone|Bricks|Cobble|Obsidian|Granite|Diorite|Andesite|Slate/.test(name))return 'stone';
 if(/Leaves|Grass$|Flower|Sapling|Moss|Reed|Fern|Crop|Bush|Wheat|Petal/.test(name)&&name!=='Grass')return 'foliage';
 if(/Log|Wood|Planks|Chest|Fence|Door|Barrel|Crafting Table/.test(name))return 'wood';
 if(/Dirt|Grass|Sand|Gravel|Clay|Snow|Farmland|Mud/.test(name))return 'soil';
 return 'stone';
}
export const impactSounds=Object.freeze({
 stone:{filter:1450,breakFilter:2100,duration:.09,volume:.16},
 wood:{filter:680,breakFilter:1050,duration:.12,volume:.17},
 soil:{filter:430,breakFilter:620,duration:.11,volume:.14},
 foliage:{filter:2450,breakFilter:3200,duration:.08,volume:.10},
 glass:{filter:4200,breakFilter:5500,duration:.12,volume:.13},
 liquid:{filter:380,breakFilter:800,duration:.14,volume:.09}
});
const palette={stone:[.72,1,1.22],wood:[.60,.9,1.25],soil:[.67,.91,1.17],foliage:[.74,1,1.25],glass:[.93,1.15,1.45],liquid:[.92,1.13,1.3]};
export const debrisLimit=96;
// World-space surface impact. Place each chip just beyond the struck face and
// give it an outward impulse. The final fracture is wider but still directional.
export function impactChips(point,normal,block,broken=false,random=Math.random){
 if(!point?.every(Number.isFinite)||point.length!==3||!normal?.every(Number.isFinite)||normal.length!==3)return [];
 const len=Math.hypot(...normal);if(len<.01)return [];
 const n=normal.map(v=>v/len),kind=impactProfile(block),shades=palette[kind],count=broken?16:5;
 const color=Number.isFinite(block?.color)?block.color:0x888888;
 return Array.from({length:count},(_,i)=>{
  const j=()=>random()-.5,offset=broken?.25:.12;
  const position=point.map((v,k)=>v+n[k]*.045+j()*offset*(1-Math.abs(n[k])));
  const strength=(broken?1.1:.6)+random()*(broken?1.7:.8);
  const velocity=n.map((v,k)=>v*strength+j()*(broken?2.1:1.2)+(k===1?.55:0));
  const life=(broken?.34:.20)+random()*(broken?.36:.22);
  return {position,velocity,life,age:0,size:(broken?.065:.038)+random()*(broken?.065:.045),spin:j()*11,angle:random()*Math.PI,color,shade:shades[i%shades.length]};
 });
}
export function advanceChips(chips,dt){
 if(!Number.isFinite(dt)||dt<=0)return;
 for(let i=chips.length-1;i>=0;i--){
  const p=chips[i];p.age+=dt;if(p.age>=p.life){chips.splice(i,1);continue;}
  p.velocity[1]-=dt*8;for(let k=0;k<3;k++)p.position[k]+=p.velocity[k]*dt;p.angle+=p.spin*dt;
 }
}
export function appendChips(chips,added){
 chips.push(...added);if(chips.length>debrisLimit)chips.splice(0,chips.length-debrisLimit);
}
