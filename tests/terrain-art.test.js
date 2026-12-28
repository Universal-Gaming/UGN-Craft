import test from 'node:test';
import assert from 'node:assert/strict';
import {terrainTile,TILE_SIZE,drawTerrain} from '../src/terrain-art.js';

test('Fieldwork tiles are original deterministic sixteen-pixel tiles with valid color values',()=>{
 const names=['Grass','Dirt','Stone','Sand','Snow','Oak Log','Birch Log','Oak Leaves','Cherry Leaves','Planks','Cobble','Iron Ore','Chest'];
 for(const name of names){
  const pixels=terrainTile(name,'all',0x8f886a);
  assert.equal(pixels.length,TILE_SIZE*TILE_SIZE,name);
  assert.deepEqual(pixels,terrainTile(name,'all',0x8f886a));
  assert.ok(new Set(pixels).size>=5,name);
  assert.ok(pixels.every(p=>p===null||Number.isInteger(p)&&p>=0&&p<=0xffffff),name);
  if(!name.endsWith('Leaves'))assert.ok(pixels.every(p=>p!==null),name);
 }
 assert.equal(terrainTile('Unknown UGN block'),null);
});
test('Grass and timber faces honor top, side and bottom material identity',()=>{
 assert.deepEqual(terrainTile('Grass','bottom'),terrainTile('Dirt'));
 assert.notDeepEqual(terrainTile('Grass','side'),terrainTile('Grass','top'));
 assert.notDeepEqual(terrainTile('Oak Log','side'),terrainTile('Oak Log','top'));
 assert.notDeepEqual(terrainTile('Chest','front'),terrainTile('Chest','side'));
 assert.notDeepEqual(terrainTile('Chest','side'),terrainTile('Chest','top'));
});
test('Leaf art has controlled alpha cutouts and ore pigments remain distinct',()=>{
 for(const name of ['Oak Leaves','Spruce Leaves','Cherry Leaves']){
  const tile=terrainTile(name),holes=tile.filter(p=>p===null).length;
  assert.ok(holes>=1&&holes<=64,name+' holes: '+holes);
 }
 assert.notDeepEqual(terrainTile('Iron Ore','all',0xcab49f),terrainTile('Copper Ore','all',0xc87048));
});
test('Canvas painter preserves transparent brush holes, does not draw unhandled tiles',()=>{
 const calls=[],ctx={fillStyle:null,fillRect(x,y,w,h){calls.push([x,y,w,h,this.fillStyle])}};
 const tile=terrainTile('Oak Leaves');
 assert.equal(drawTerrain(ctx,'Oak Leaves','all',0x537a49),true);
 assert.equal(calls.length,tile.filter(p=>p!==null).length);
 assert.ok(calls.every(([x,y,w,h,c])=>x>=0&&x<16&&y>=0&&y<16&&w===1&&h===1&&/^#[0-9a-f]{6}$/.test(c)));
 assert.equal(drawTerrain(ctx,'Water','all',0x397dbd),false);
});
