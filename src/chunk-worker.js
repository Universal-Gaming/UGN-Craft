import {generateChunk} from './world.js';
self.onmessage=({data:{seed,x,z}})=>{try{self.postMessage({x,z,entries:[...generateChunk(seed,x,z)]});}catch(error){self.postMessage({x,z,error:String(error)});}};
