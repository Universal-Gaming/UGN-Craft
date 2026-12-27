import {wildRegion} from './wilds.js';
import {hash} from './frontier.js';

// Broad patches share a hue while crown tips catch a little more light.
const palettes={
 'Sunveil Steppe':[0x9aaf48,0xbdb443,0xe8b74b],
 'Mooncap Hollow':[0x58679e,0x8765a9,0xb078c3],
 'Tideglass Fen':[0x237269,0x26897a,0x52b18b],
 'Rosefire Grove':[0xa34c46,0xd26654,0xeb8a61]
};
export function canopy(seed,x,y,z,exposed){
 const region=wildRegion(seed,x,z);
 const patch=hash(seed,Math.floor(x/3),Math.floor(z/3),61);
 const variation=hash(seed,x,z,y);
 const band=exposed?(patch>.55?2:1):patch>.65?1:0;
 return {color:palettes[region.name][band],light:(exposed?1.05:.8)+.18*variation};
}
