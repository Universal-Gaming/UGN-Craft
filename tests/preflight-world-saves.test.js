import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {inspectWorldSaves} from '../scripts/preflight-world-saves.mjs';
test('rollout preflight counts valid legacy terrain and population without modifying bytes',()=>{
 const d=mkdtempSync(join(tmpdir(),'ugn-preflight-'));
 try{
  const terrain=JSON.stringify([['0,0,0',null],['2,5,8','Legacy Block']]);
  writeFileSync(join(d,'wilds.42.room.json'),terrain);
  mkdirSync(join(d,'.populations'));
  writeFileSync(join(d,'.populations','wilds.42.room.json'),JSON.stringify({seed:42,mobs:[],clears:[]}));
  assert.deepEqual(inspectWorldSaves(d),{terrainFiles:1,terrainEdits:2,populationFiles:1,invalidTerrain:0,invalidPopulation:0,temporaryFiles:0});
  assert.equal(readFileSync(join(d,'wilds.42.room.json'),'utf8'),terrain);
 }finally{rmSync(d,{recursive:true,force:true});}
});
test('rollout preflight reports malformed, duplicate, linked and unfinished data without repairing it',()=>{
 const d=mkdtempSync(join(tmpdir(),'ugn-preflight-'));
 try{
  writeFileSync(join(d,'bad.json'),'broken');
  writeFileSync(join(d,'duplicate.json'),JSON.stringify([['0,0,0',null],['0,0,0','Stone']]));
  symlinkSync(join(d,'bad.json'),join(d,'linked.json'));
  writeFileSync(join(d,'pending.json.tmp'),'nothing');
  mkdirSync(join(d,'.populations'));
  writeFileSync(join(d,'.populations','room.json'),'{}');
  assert.deepEqual(inspectWorldSaves(d),{terrainFiles:0,terrainEdits:0,populationFiles:0,invalidTerrain:3,invalidPopulation:1,temporaryFiles:1});
  assert.equal(readFileSync(join(d,'bad.json'),'utf8'),'broken');
 }finally{rmSync(d,{recursive:true,force:true});}
});
