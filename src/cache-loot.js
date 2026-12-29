import {structureLayout} from './structures.js';
import {generateChunk,blocks} from './world.js';

const bundles={
 Cabin:[[['Carrot',3],['Wheat',3]],[['Glass',1],['Copper Ingot',2]],[['String',3],['Feather',3]]],
 Ruin:[[['Arrow',8],['Flint',2]],[['Copper Ingot',3],['Glass',2]],[['Arrow',4],['String',3]]],
 'Reed Lodge':[[['Mist Reed',3],['Wheat',4]],[['String',3],['Glowfern',2]],[['Carrot',3],['Sunspike',2]]],
 'Prism Lookout':[[['Glass',3],['Copper Ingot',2]],[['Star-Iron Fragment',1],['Glowfern',2]],[['Torch',4],['Lumicrystal Shard',1]]],
 'Harvest Depot':[[['Wheat',5],['Carrot',3]],[['Beetroot',3],['Egg',2]],[['Brown Mushroom',3],['Sweet Berries',4]]]
};
export function cacheLoot(seed,pos,preset,looted){
 if(looted.has(pos))return null;
 const [x,,z]=pos.split(',').map(Number),cx=Math.floor(x/16),cz=Math.floor(z/16);
 const site=structureLayout(seed,cx,cz,preset);
 if(!site||x!==site.x+2||z!==site.z-2)return null;
 if(blocks[generateChunk(seed,cx,cz,preset).get(pos)]?.name!=='Chest')return null;
 const roll=(Math.imul(cx,97)^Math.imul(cz,137)^seed)>>>0;
 const extra=bundles[site.kind][roll%bundles[site.kind].length];
 return [['Bread',3],['Coal',4],['Iron Ingot',2],['Torch',4],...extra];
}

export function takeAll(store,pos,chest,stock){
 let moved=0;
 for(const [name,n] of chest){
  if(!Number.isSafeInteger((stock.get(name)||0)+n))continue;
  if(store.transfer(pos,name,n,chest,stock))moved+=n;
 }
 return moved;
}
