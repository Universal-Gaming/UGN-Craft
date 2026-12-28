import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera,HemisphereLight,DirectionalLight,Fog,Color} from 'three';
import {opaqueBlock,roofExposure,caveTarget,caveBlend,lightVisible} from '../src/cave-light.js';
import {caveView} from '../src/cave-view.js';
import {lighting} from '../src/lighting.js';
const blocks=[{name:'Stone'},{name:'Glass'},{name:'Oak Leaves'},{name:'Torch',shape:'torch'},{name:'Water',fluid:true}];
function roof(thickness,id=0){const map=new Map();for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)for(let y=2;y<2+thickness;y++)map.set([x,y,z].join(','),id);return map}
const p={x:0,y:0,z:0};
test('open sky and transparent blocks do not darken a player; thick roof is stronger than a house ceiling',()=>{
 assert.equal(caveTarget(roofExposure(new Map(),blocks,p),10).shade,0);
 for(const id of [1,2,3,4])assert.equal(opaqueBlock(blocks[id]),false);
 const ceiling=caveTarget(roofExposure(roof(1),blocks,p),10),cave=caveTarget(roofExposure(roof(5),blocks,p),10);
 assert.ok(ceiling.shade>0&&ceiling.shade<.5);assert.equal(ceiling.underground,false);
 assert.equal(cave.shade,1);assert.equal(cave.underground,true);
 const open=roof(5);for(let y=2;y<7;y++)open.delete([0,y,0].join(','));
 assert.ok(caveTarget(roofExposure(open,blocks,p),10).shade<1);
 assert.ok(caveBlend(0,1,.1)>0&&caveBlend(0,1,.1)<1);assert.equal(caveBlend(.2,1,0),.2);
});
test('cave view dims ambient and fog, accessibility remains useful, sky returns on exit',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),ambient=new HemisphereLight(),sun=new DirectionalLight(),world=roof(5);
 scene.background=new Color(0x90c4e8);scene.fog=new Fog(0x90c4e8,18,42);
 const cave=caveView(scene,world,blocks,camera,42);
 const reset=()=>{scene.background.setHex(0x90c4e8);scene.fog.near=18;scene.fog.far=42;ambient.intensity=2;sun.intensity=2;ambient.color.setHex(0xffffff);ambient.groundColor.setHex(0x777777)};
 reset();const a=cave(.1,0,ambient,sun,null,0);assert.equal(a.shade,1);assert.ok(ambient.intensity<.25);assert.ok(sun.intensity<.1);assert.equal(scene.fog.far,22);
 reset();cave(.1,0,ambient,sun,null,100);assert.ok(ambient.intensity>.3);
 reset();cave(.1,0,ambient,sun,'water',100);assert.equal(scene.fog.far,42);
 world.clear();for(let i=0;i<20;i++){reset();cave(.2,0,ambient,sun,null,35)}
 assert.equal(ambient.intensity,2);assert.equal(sun.intensity,2);assert.equal(scene.fog.far,42);
});
test('placed lights behind stone are excluded, glass and torch do not occlude',()=>{
 const world=new Map([['4,0,0',3],['2,0,0',0]]);
 assert.equal(lightVisible(world,blocks,p,{x:4,y:0,z:0}),false);
 const scene=new Scene(),camera=new PerspectiveCamera(),lamps=lighting(scene,world,blocks,camera);
 lamps.update(0,null);assert.equal(scene.children.filter(l=>l.intensity>0).length,0);
 world.set('2,0,0',1);lamps.update(.3,null);
 assert.equal(scene.children.filter(l=>l.intensity>0).length,1);
 assert.equal(lightVisible(world,blocks,p,{x:4,y:0,z:0}),true);
 lamps.update(0,3);assert.ok(scene.children.at(-1).intensity>0);
});
