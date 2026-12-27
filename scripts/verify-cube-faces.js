import * as T from 'three';
import {terrainFaces} from '../src/cube-faces.js';
import {makeMaterials} from '../src/textures.js';
import {blocks} from '../src/world.js';
const r=new T.WebGLRenderer({antialias:false}),cube=new T.BoxGeometry(),pack=terrainFaces(cube);
r.setSize(64,64);
const scene=new T.Scene(),cam=new T.OrthographicCamera(-.5,.5,.5,-.5,.01,10);
scene.add(new T.AmbientLight(0xffffff,2));
const gl=r.getContext();
function render(geometry,material){
 const m=new T.InstancedMesh(geometry,material,1);
 scene.add(m);r.render(scene,cam);
 const pixels=new Uint8Array(64*64*4);
 gl.readPixels(0,0,64,64,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
 scene.remove(m);m.dispose();return {calls:r.info.render.calls,pixels};
}
let count=0,before=0,after=0,diff=0;
const mats=makeMaterials(blocks);
for(let i=0;i<blocks.length;i++){
 if(!Array.isArray(mats[i])||blocks[i].shape)continue;
 const packed=pack(mats[i]);
 for(let f=0;f<6;f++){
  cam.position.set(0,0,0).setComponent(f>>1,f%2?-2:2);
  cam.up.set(0,1,0);if(f>>1===1)cam.up.set(0,0,1);
  cam.lookAt(0,0,0);
  const a=render(cube,mats[i]),b=render(packed.geometry,packed.material);
  before+=a.calls;after+=b.calls;count++;
  diff+=a.pixels.reduce((v,x,j)=>v+Number(x!==b.pixels[j]),0);
 }
}
window.result={count,before,after,diff};
const ok=count>0&&diff===0&&before===after*6;
document.querySelector('output').textContent=(ok?'PASS':'FAIL')+' '+JSON.stringify(window.result);
r.dispose();
if(!ok)throw Error('Terrain material regression');
