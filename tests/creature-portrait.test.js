import test from 'node:test';
import assert from 'node:assert/strict';
import {portraitFaces} from '../src/creature-portrait.js';
import {species,speciesGroup} from '../src/sightings.js';
test('every existing species has an original, finite, bounded portrait from its world geometry',()=>{
 const names=species({frontier:true,wild:true,vault:true});
 assert.ok(names.length>10);
 for(const kind of names){
  const faces=portraitFaces(kind);assert.ok(faces.length>10&&faces.length<2000,kind+' '+faces.length);
  assert.ok(faces.every(f=>f.points.every(p=>p.every(Number.isFinite))&&/^#[0-9a-f]{6}$/.test(f.color)));
  assert.ok(faces.every((f,i)=>i===0||faces[i-1].depth<=f.depth));
  assert.ok(['Wildlife','Threats','Guardians'].includes(speciesGroup(kind)));
 }
 assert.deepEqual(portraitFaces('Unknown'),[]);
 assert.equal(speciesGroup('Strider'),'Threats');assert.equal(speciesGroup('Vesper Knight'),'Guardians');
});
