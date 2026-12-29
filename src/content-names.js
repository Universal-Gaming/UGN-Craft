import {slabStateFromName} from './slab-state.js';
import {canonicalName,facingFromName,facingNames} from './build-direction.js';
// Player-facing UGN names. Canonical legacy identifiers remain unchanged for
// old local saves, recipe keys and mixed-version network compatibility.
const exact={
 'Rabbit Stew':'Woodland Stew','Dried Kelp Block':'Pressed Glowfern','Cooked Salmon':'Grilled River Trout','Cooked Cod':'Grilled Silverfin','Blaze Rod':'Ember Wand','Sculk':'Echo Moss','Sculk Catalyst':'Echo Heart','Crimson Nylium':'Ember Loam','Warped Nylium':'Twilight Loam','Warped Wart Block':'Twilight Bulb',
 'Glowstone':'Dawnstone','Glowstone Dust':'Dawnstone Powder',
 'Netherrack':'Searstone','Nether Bricks':'Searstone Bricks','Red Nether Bricks':'Crimson Searstone Bricks',
 'End Stone':'Pale Riftstone','Purpur Block':'Amethyst Tessera',
 'Redstone Ore':'Fluxstone Ore','Redstone Block':'Fluxstone Block','Redstone Dust':'Flux Powder','Redstone Torch':'Flux Torch',
 'Soul Sand':'Wisp Sand','Soul Soil':'Wisp Soil','Soul Torch':'Wisp Torch','Soul Lantern':'Wisp Lantern',
 'Nether Wart Block':'Cinderroot Block','Nether Wart Crop':'Cinderroot Crop',
 'Ancient Debris':'Relic Alloy Ore','Shroomlight':'Lumen Fungus',
 'Froglight Ochre':'Amber Lumina','Froglight Verdant':'Verdant Lumina','Froglight Pearlescent':'Pearl Lumina',
 'Ender Pearl':'Rift Orb'
};
export function displayName(name){if(typeof name!=='string')return '';const turn=facingFromName(name),base=canonicalName(name);return (exact[base]??base.replace(/^Netherite(?= |$)/,'Voidsteel'))+(turn===null?'':' · '+facingNames[turn])+(slabStateFromName(name)==='upper'?' · Upper half':slabStateFromName(name)==='joined'?' · Joined':'');}
export function nameMatches(name,query){const q=String(query||'').toLowerCase();return displayName(name).toLowerCase().includes(q)||String(name).toLowerCase().includes(q);}
