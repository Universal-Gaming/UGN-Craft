import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLook} from '../src/look.js';
import {readabilityLayout,applyReadability} from '../src/readability.js';

test('HUD readability preferences are opt-in, bounded, and safe on legacy settings',()=>{
 assert.equal(normalizeLook().hudScale,100);
 assert.equal(normalizeLook().hudContrast,false);
 assert.equal(normalizeLook({hudScale:900,hudContrast:'yes'}).hudScale,140);
 assert.equal(normalizeLook({hudScale:0,hudContrast:'yes'}).hudContrast,false);
 assert.equal(normalizeLook({hudScale:'120'}).hudScale,100);
});
test('readability respects portrait and short landscape without overwriting the preference',()=>{
 const prefs=normalizeLook({hudScale:140,hudContrast:true});
 assert.deepEqual(readabilityLayout(prefs,390,844),{applied:140,contrast:true});
 assert.equal(readabilityLayout(prefs,320,640).applied,115);
 assert.equal(readabilityLayout(prefs,844,390).applied,115);
 assert.equal(readabilityLayout(prefs,640,270).applied,110);
 assert.equal(prefs.hudScale,140);
 const css=new Map(),classes=new Map(),body={style:{setProperty:(k,v)=>css.set(k,v)},classList:{toggle:(k,v)=>classes.set(k,v)}};
 applyReadability(body,prefs,390,844);assert.equal(css.get('--ugn-hud-text'),'1.4');assert.equal(classes.get('ugn-hud-contrast'),true);
 applyReadability(body,{},390,844);assert.equal(css.get('--ugn-hud-text'),'1');assert.equal(classes.get('ugn-hud-enlarged'),false);assert.equal(classes.get('ugn-hud-contrast'),false);
});
