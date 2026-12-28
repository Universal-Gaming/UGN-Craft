// Mobile settings, persisted values and reset smoke against production Vite output.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 page.setDefaultTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=creative&play=local&touch=1',{waitUntil:'domcontentloaded'});
 const pad=page.locator('.ugn-touch-pad'),actions=page.locator('.ugn-touch-actions'),place=actions.locator('button').last(),look=page.locator('.ugn-look');
 await pad.waitFor();await actions.waitFor();
 const geometry=async()=>({
  p:await pad.boundingBox(),a:await actions.boundingBox(),b:await place.boundingBox(),
  opacity:await place.evaluate(el=>getComputedStyle(el).opacity),background:await place.evaluate(el=>getComputedStyle(el).backgroundColor)
 });
 const checkFit=async()=>{const {p,a,b}=await geometry(),v=await page.evaluate(()=>({width:innerWidth,height:innerHeight,visual:visualViewport.width}));assert.ok(p.x+p.width<=a.x||a.x+a.width<=p.x,'control clusters overlap');assert.ok(b.width>=44&&b.height>=44);assert.ok(p.x>=0&&a.x>=0&&p.x+p.width<=v.width+1&&a.x+a.width<=v.width+1,JSON.stringify({p,a,v,inner:await page.evaluate(()=>({w:innerWidth,h:innerHeight,visual:visualViewport.width}))}));assert.ok(p.y>=0&&a.y>=0);};
 const open=async()=>{await page.getByRole('button',{name:'Open game menu'}).tap();if(!await look.evaluate(el=>el.open))await look.locator('summary').tap();};
 const resume=()=>page.getByRole('button',{name:'Resume game'}).tap();
 const before=await geometry();assert.equal(Math.round(before.p.width),116);assert.equal(Math.round(before.b.height),54);
 await open();
 await look.getByRole('slider',{name:'Touch control size'}).fill('140');
 await look.getByRole('slider',{name:'Touch background visibility'}).fill('50');
 await look.getByRole('slider',{name:'Raise touch controls'}).fill('40');
 await look.getByRole('button',{name:'Left-handed layout'}).tap();
 await look.getByText(/preferred size is saved/).waitFor();
 await resume();
 const customized=await geometry();assert.ok(customized.p.width>before.p.width);assert.ok(customized.p.x>customized.a.x);assert.ok(customized.a.y<before.a.y);assert.equal(customized.opacity,'1');
 assert.match(customized.background,/0\.425|0\.424|0\.427/);await checkFit();
 console.log('PASS size, visibility, height and left-handed layout immediately update touch controls and preserve readable labels');
 await page.reload({waitUntil:'domcontentloaded'});await pad.waitFor();await actions.waitFor();
 await open();assert.equal(await look.getByRole('slider',{name:'Touch control size'}).inputValue(),'140');assert.equal(await look.getByRole('slider',{name:'Raise touch controls'}).inputValue(),'40');assert.equal(await look.getByRole('button',{name:'Left-handed layout'}).getAttribute('aria-pressed'),'true');
 await look.getByRole('button',{name:'Reset controls'}).tap();await resume();
 const reset=await geometry();assert.equal(Math.round(reset.p.width),116);assert.equal(Math.round(reset.b.height),54);assert.ok(reset.p.x<reset.a.x);assert.deepEqual(errors,[]);
 console.log('PASS device preferences survive reload and reset restores default geometry');
}finally{await browser.close();await server.close();}
