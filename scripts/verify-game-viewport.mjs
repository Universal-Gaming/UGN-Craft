// Check that the actual WebGL drawing surface does not cause mobile zoom on resize.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=creative&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.locator('.ugn-touch-pad').waitFor({timeout:90000});
 for(const v of [{width:320,height:640},{width:640,height:280},{width:390,height:844}]){
  await page.setViewportSize(v);
  await page.waitForFunction(v=>innerWidth===v.width&&Math.abs(visualViewport.scale-1)<.01,v,{timeout:30000});
  const canvas=await page.locator('body > canvas').first().boundingBox();
  assert.ok(Math.abs(canvas.width-v.width)<1);assert.ok(Math.abs(canvas.height-v.height)<1);
  console.log('PASS real WebGL viewport resizes at scale 1',v.width,v.height);
 }
}finally{await browser.close();await server.close();}
