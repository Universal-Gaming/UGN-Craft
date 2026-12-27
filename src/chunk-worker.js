import {generateChunk} from './world.js';
self.onmessage=({data:{seed,x,z,preset}})=>{try{self.postMessage({x,z,entries:[...generateChunk(seed,x,z,preset)]});}catch(error){self.postMessage({x,z,error:String(error)});}};
