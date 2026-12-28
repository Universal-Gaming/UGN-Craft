import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('the in-world HUD, title screen and connection checker advertise the same preview',()=>{
 const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
 const label=(file,pattern)=>{const found=read(file).match(pattern);assert.ok(found,file+' must expose a preview label');return found[1]};
 const version=label('index.html',/Preview (\d+\.\d+) · Survival & Creative/);
 assert.equal(label('src/home-screen.js',/PREVIEW (\d+\.\d+)/),version);
 assert.equal(label('public/connection-check.html',/Room Integrity · Preview (\d+\.\d+)/),version);
});
