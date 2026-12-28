import * as T from 'three';
import {skyDetails} from '../src/sky.js';
import {horizonSky} from '../src/horizon-sky.js';
import {lightCycle} from '../src/wildlight.js';
const stats=[];
for(const [i,day] of [.25,.485].entries()){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(85,innerWidth/2/innerHeight,.1,128);
 const light=lightCycle(day);
 scene.background=new T.Color(0x263957).lerp(new T.Color(0xa0d5ed),light.daylight).lerp(new T.Color(0xf0ad8b),light.twilight*.35);
 scene.fog=new T.Fog(scene.background,30,100);
 cam.position.set(0,18,10);cam.lookAt(0,49,-62);
 const sky=skyDetails(scene,cam,42),horizon=horizonSky(scene,cam);
 horizon(light);sky.update(0,light.daylight,day);
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(innerWidth/2,innerHeight);document.querySelectorAll('section')[i].append(renderer.domElement);renderer.render(scene,cam);
 const cloud=scene.children.find(o=>o.isInstancedMesh);
 stats.push({clouds:cloud.count,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles});
 sky.update(0,light.daylight,day,true);if(cloud.visible)throw Error('Immersed clouds remained visible');
}
window.fixtureStats=stats;
