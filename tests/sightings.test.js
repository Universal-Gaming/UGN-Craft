import test from 'node:test';
import assert from 'node:assert/strict';
import {species,sightings,notes} from '../src/sightings.js';
test('guide counts only reachable species and unlocks a page once per world',()=>{
 const book=sightings({},['Cow','Cow','Fincrest','unknown']);
 assert.equal(book.names.length,7);assert.equal(book.seen.size,1);
 assert.equal(book.observe('Cow'),false);assert.equal(book.observe('Chicken'),true);
 assert.equal(book.observe('Fincrest'),false);
 assert.equal(sightings({},[...book.seen]).seen.size,2);
});
test('wild and guardian pages use current feeding, harvest and vault rules',()=>{
 const all=species({frontier:true,wild:true,vault:true});
 assert.equal(all.length,16);
 for(const kind of all)assert.doesNotMatch(notes(kind),/undefined/);
 assert.match(notes('Fincrest'),/Tideglass Fen.*Mist Reed.*Crest Scale/);
 assert.match(notes('Vesper Knight'),/Sunken Court.*Tide Sigil/);
});
