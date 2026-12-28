import test from 'node:test';
import assert from 'node:assert/strict';
import {frontierTile,drawFrontier} from '../src/frontier-art.js';
import {blocks} from '../src/world.js';
const types=new Set(['strata','vein','moss','inlay','mosaic','woven']);
const solids=blocks.filter(b=>types.has(b.texture));
test('every existing frontier solid has stable original opaque sixteen-pixel artwork',()=>{
 assert.ok(solids.length>=25);
 for(const b of solids){const tile=frontierTile(b.texture,b.color);assert.equal(tile.length,256,b.name);assert.deepEqual(tile,frontierTile(b.texture,b.color));assert.ok(new Set(tile).size>=8,b.name);assert.ok(tile.every(p=>Number.isInteger(p)&&p>=0&&p<=0xffffff),b.name);}
 assert.equal(frontierTile('fern',0xffffff),null);
});
test('natural minerals have scattered faceted pigment rather than regular full-width stripes',()=>{
 const color=0x6df4e3,tile=frontierTile('vein',color);
 const bright=p=>(p>>8&255)>145&&(p&255)>145;
 const covered=tile.filter(bright).length;
 assert.ok(covered>=12&&covered<=90,covered);
 for(let y=0;y<16;y++)assert.ok(tile.slice(y*16,y*16+16).filter(bright).length<13);
 assert.notDeepEqual(tile,frontierTile('vein',0xe49e48));
});
test('frontier texture drawing keeps the exact canvas pixel contract',()=>{
 const calls=[],ctx={fillStyle:null,fillRect(x,y,w,h){calls.push([x,y,w,h,this.fillStyle])}};
 const tile=frontierTile('strata',0x507977);
 assert.equal(drawFrontier(ctx,'strata',0x507977),true);assert.equal(calls.length,256);
 for(let i=0;i<256;i++)assert.deepEqual(calls[i],[i%16,Math.floor(i/16),1,1,'#'+tile[i].toString(16).padStart(6,'0')]);
});
