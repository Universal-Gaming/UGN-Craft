import {provisionArt} from './provision-art.js';
import {gearArt} from './gear-art.js';
import {resourceArt} from './resource-art.js';
// One canonical solid model for the same item on every rendering surface.
export const itemSolidArt=name=>provisionArt(name)??resourceArt(name)??gearArt(name);
