import test from 'node:test';
import assert from 'node:assert/strict';
import {frameSize} from '../src/postcard.js';
test('full portrait and landscape captures fit a bounded export canvas',()=>{
 assert.deepEqual(frameSize(390,844),[390,844]);
 assert.deepEqual(frameSize(4096,2160),[2048,1080]);
 assert.deepEqual(frameSize(2160,4096),[1080,2048]);
});
