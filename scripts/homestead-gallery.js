import * as T from 'three';
import {furnitureArt,furnitureIcon,furnitureParts} from '../src/furniture-art.js';
const art=furnitureArt(),stats=[];
for(const name of Object.keys(furnitureParts)){
 const section=document.createElement('section'),label=document.createElement('strong'),icon=new Image();label.textContent=name;icon.src=furnitureIcon(name);section.append(label,icon);document.body.append(section);
 const scene=new T.Scene();scene.background=new T.Color(0x25344e);const camera=new T.PerspectiveCamera(35,innerWidth/4/innerHeight,.1,20);
 camera.position.set(2,2,3.3);camera.lookAt(0,-.08,0);
 const model=art(name),mesh=new T.Mesh(model.geometry,model.material);scene.add(mesh);const floor=new T.Mesh(new T.BoxGeometry(1.35,.12,1.35),new T.MeshLambertMaterial({color:0x485772}));floor.position.y=-.57;scene.add(floor);
 scene.add(new T.HemisphereLight(0xffe4ce,0x526c94,2));const sun=new T.DirectionalLight(0xfff2d8,1.7);sun.position.set(3,5,4);scene.add(sun);
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(innerWidth/4,innerHeight);section.append(renderer.domElement);renderer.render(scene,camera);
 stats.push({name,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles});
}
window.fixtureStats=stats;
