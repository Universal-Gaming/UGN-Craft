import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {previewLabel} from '../src/home-screen.js';

test('the title derives its release label from the shipped game page, not a stale hardcoded version',()=>{
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const health=readFileSync(new URL('../public/connection-check.html',import.meta.url),'utf8');
 const label=index.match(/<span id="ugn-preview-label">(Preview \d+(?:\.\d+)+)<\/span>/)?.[1];
 assert.ok(label,'release label must be present in the shipped game page');
 assert.ok(health.includes(label),'connection-check version must match the shipped game page');
 assert.equal(previewLabel({getElementById:id=>id==='ugn-preview-label'?{textContent:label}:null}),label.toUpperCase());
 assert.equal(previewLabel({getElementById:()=>({textContent:'Preview 99.8'})}),'PREVIEW 99.8');
 assert.equal(previewLabel({getElementById:()=>null}),'PREVIEW');
 const source=readFileSync(new URL('../src/home-screen.js',import.meta.url),'utf8');
 assert.ok(!/PREVIEW \d/i.test(source),'the menu cannot contain a separate release number');
});
