import * as T from 'three';
import {furnitureArt,furnitureIcon} from '../src/furniture-art.js';
import {lampParts} from '../src/lamp-forms.js';
import {displayName} from '../src/content-names.js';
const art=furnitureArt(),stats=[];
for(const name of Object.keys(lampParts)){
 const section=document.createElement('section'),label=document.createElement('strong'),icon=new Image();label.textContent=displayName(name);icon.src=furnitureIcon(name);section.append(label,icon);document.body.append(section);
 const scene=new T.Scene();scene.background=new T.Color(0x121b30);const width=innerWidth/6,height=innerHeight,camera=new T.PerspectiveCamera(34,width/height,.1,20);
 camera.position.set(1.2,1.05,2.3);camera.lookAt(0,-.18,0);
 const model=art(name);scene.add(new T.Mesh(model.geometry,model.material));
 const floor=new T.Mesh(new T.BoxGeometry(.72,.08,.72),new T.MeshLambertMaterial({color:0x485772}));floor.position.y=-.54;scene.add(floor);
 scene.add(new T.HemisphereLight(0x8aaacf,0x526c94,.45));const sun=new T.DirectionalLight(0xcee3ff,.3);sun.position.set(3,5,4);scene.add(sun);
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(width,height);section.append(renderer.domElement);renderer.render(scene,camera);
 const gl=renderer.getContext(),pixel=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
 let bright=0;for(let i=0;i<pixel.length;i+=4)if(Math.max(pixel[i],pixel[i+1],pixel[i+2])>185)bright++;
 stats.push({name,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,bright});
}
window.fixtureStats=stats;
