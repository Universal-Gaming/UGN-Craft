import {homesteadFauna} from './homestead-fauna.js';
import {wilds} from './wilds.js';
export const animalFood={...Object.fromEntries(Object.entries(homesteadFauna).map(([kind,v])=>[kind,v.food])),...Object.fromEntries(wilds.map(w=>[w.animal,w.plant])),Cow:'Wheat',Sheep:'Wheat',Pig:'Carrot',Chicken:'Wheat',Glintback:'Glowfern',Bristlewing:'Rift Bloom'};
export function canBreed(a,b){return a!==b&&a.spec.name===b.spec.name&&!a.baby&&!b.baby&&a.love>0&&b.love>0&&a.g.position.distanceToSquared(b.g.position)<16}
