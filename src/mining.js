import {slabPieces} from './slab-state.js';
import {canonicalName} from './build-direction.js';
import {wilds} from './wilds.js';
const crystals=Object.fromEntries(wilds.map(w=>[w.ore,w.gem]));
const tiers={Wooden:0,Stone:1,Iron:2,Golden:0,Diamond:3,Netherite:4};
export function miningRule(block,item){const name=canonicalName(block?.name)||'',kind=item?.kind||'',tier=tiers[item?.name?.split(' ')[0]]??-1;if(name==='Vault Cache')return {hits:kind==='Pickaxe'?2:4,drop:'Iron Ingot'};if(name==='Bedrock')return {hits:Infinity,drop:null};const rock=/Stone|Cobble|Ore|Granite|Diorite|Andesite|Slate|Obsidian|Bricks|Aetherstone|Verdigris Shale|Sunscar Basalt|Frostglass Stone/.test(name);const wood=/Log|Planks|Wood/.test(name);const soil=/Dirt|Grass|Sand|Gravel|Clay|Snow/.test(name);const correct=rock?kind==='Pickaxe':wood?kind==='Axe':soil?kind==='Shovel':false;const required=pickTier(name);const drops={...crystals,'Lapis Ore':'Lapis Lazuli','Beetroot Crop':'Beetroot','Sweet Berry Bush':'Sweet Berries','Melon':'Melon Slice','Budding Amethyst':'Amethyst Shard','Star-Iron Ore':'Star-Iron Fragment','Lumicrystal Ore':'Lumicrystal Shard','Farmland':'Dirt','Stone':'Cobble','Coal Ore':'Coal','Iron Ore':'Raw Iron','Copper Ore':'Raw Copper','Gold Ore':'Raw Gold','Diamond Ore':'Diamond','Redstone Ore':'Redstone Dust','Emerald Ore':'Emerald'};return {hits:correct?Math.max(1,4-tier):rock?8:wood?4:2,drop:rock&&(!correct||tier<required)?null:drops[name]||name,...(slabPieces(block)===2?{count:2}:{})};}

// Supplemental harvests preserve the ordinary block drop.
export function forageDrops(block,random=Math.random){if(block?.name==='Vault Cache')return ['Bread','Torch','Arrow',random()<.25?'Diamond':'Iron Ingot'];const name=block?.name||'';if(name==='Gravel'&&random()<.35)return ['Flint'];
if(/Leaves$/.test(name)){const roll=random();if(roll<.15)return ['Apple'];if(roll<.35){const wood=name.slice(0,-7)||'Oak';if(wood==='Mangrove')return ['Mangrove Propagule'];if(['Oak','Birch','Spruce','Cherry','Pale Oak'].includes(wood))return [wood+' Sapling'];}
}if(name==='Short Grass'){const roll=random();if(roll<.35)return ['Wheat'];if(roll<.39)return ['Carrot'];if(roll<.43)return ['Potato'];}return []}


function pickTier(name){
 return /Star-Iron Ore|Lumicrystal Ore/.test(name)?1:/Diamond Ore|Gold Ore|Redstone Ore/.test(name)?2:/Iron Ore|Copper Ore/.test(name)?1:name==='Obsidian'?3:0;
}

// Only protect scarce deposits. Ordinary stone remains breakable by hand
// so a player without tools can always dig out.
export function oreHint(block,rule,override=false){
 const name=block?.name;
 if(!rule||!name||(!/ Ore$/.test(name)&&name!=='Obsidian'))return null;
 if(rule.drop)return {locked:false,text:'Drops '+rule.drop};
 const pick=['Wooden','Stone','Iron','Diamond'][pickTier(name)]+' Pickaxe';
 return override?{locked:false,text:'No drop · release Edge / Ctrl to protect'}:
  {locked:true,text:pick+' needed · Edge / Ctrl to discard'};
}
