import test from 'node:test';
import assert from 'node:assert/strict';
import {nearbyWindup,selectWindup,threatBearing} from '../src/hostile-warning.js';
import {describeCreature} from '../src/creature-focus.js';
const m={kind:'Strider',id:1,x:0,y:0,z:0,yaw:0,wind:.65,hp:16};
const player={x:0,y:1.62,z:1.8};
test('ordinary warning reflects existing reach, locked heading and wind-up timing',()=>{
 const cue=nearbyWindup(m,player);assert.equal(cue.label,'Heavy swing');assert.equal(cue.remaining,.65);assert.equal(cue.duration,1.05);assert.equal(cue.inReach,true);
 assert.equal(nearbyWindup(m,{...player,z:2.5}).inReach,false);
 assert.equal(nearbyWindup(m,{...player,z:-1}),null);
 assert.equal(nearbyWindup(m,{...player,y:5}),null);
 assert.equal(nearbyWindup({...m,wind:0},player),null);
 assert.equal(nearbyWindup({...m,kind:'Cow'},player),null);
});
test('occluded and far enemies do not warn; first imminent in-range wind-up wins',()=>{
 assert.equal(nearbyWindup(m,player,(_x,_y,z)=>z===1),null);
 assert.equal(nearbyWindup(m,{...player,z:12}),null);
 const faster={...m,id:2,wind:.16};
 const outside={...m,id:3,z:-.6,wind:.02};
 assert.equal(selectWindup([m,outside,faster],player).id,2);
 assert.equal(selectWindup([m],player,()=>true),null);
});
test('bearing relative to the camera orientation indicates the attack source',()=>{
 assert.equal(threatBearing({x:0,z:0},0,{x:0,z:-1}),'↑');
 assert.equal(threatBearing({x:0,z:0},0,{x:1,z:0}),'→');
 assert.equal(threatBearing({x:0,z:0},Math.PI/2,{x:0,z:-1}),'→');
});
test('target readout shows wind-up, recovery and wildlife state',()=>{
 assert.match(describeCreature(m,true).hint,/Heavy swing.*Dodge/);
 assert.equal(describeCreature({...m,wind:0,strike:.2,cool:1},true).hint,'Striking');
 assert.equal(describeCreature({...m,wind:0,cool:1},true).hint,'Recovering');
 assert.match(describeCreature({...m,kind:'Cow',wind:0,graze:1},true).hint,/Grazing/);
 assert.match(describeCreature({...m,kind:'Cow',wind:0,flee:1},true).hint,/Startled/);
});
