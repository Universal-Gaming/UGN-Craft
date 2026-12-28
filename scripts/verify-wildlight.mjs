// Actual production WebGL, isolated local browser, fixed saved camera and
// time of day. No server or production save access is needed.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 for(const [label,day,q] of [['day-low',.25,0],['night-low',.75,0],['night-high',.75,2]].filter(([label])=>!process.env.UGN_LIGHT_CASE||label===process.env.UGN_LIGHT_CASE)){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
  await page.addInitScript(({day,q})=>{
   localStorage.setItem('ugncraft-checkpoint-v1:42:creative',JSON.stringify({position:[0,17.2,10],yaw:0,pitch:-.12,day}));
   localStorage.setItem('ugncraft-graphics',String(q));
   localStorage.setItem('ugncraft-diagnostics','1');
  },{day,q});
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=creative&play=local&touch=1',{waitUntil:'domcontentloaded'});
  await page.locator('.ugn-touch-pad').waitFor({timeout:90000});
  await page.waitForFunction(()=>/FPS/.test(document.querySelector('#ugn-perf-status')?.textContent),{},{timeout:90000});
  // Allow one additional rendered frame without manipulating gameplay.
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert.deepEqual(errors,[],label);
  const canvas=await page.locator('body > canvas').first().boundingBox();
  assert.ok(Math.abs(canvas.width-390)<1&&Math.abs(canvas.height-844)<1);
  if(process.env.UGN_UI_SHOTS)await page.screenshot({path:join(process.env.UGN_UI_SHOTS,label+'.png'),timeout:90000});
  console.log('PASS',label,await page.locator('#ugn-perf-status').innerText());
  if(label==='night-low'){
   await page.getByRole('button',{name:'Open inventory',exact:true}).tap({timeout:90000});
   await page.getByRole('heading',{name:/Creative catalog|Field inventory|Creative/i}).first().waitFor({timeout:90000});
   assert.deepEqual(errors,[]);
  }
  await page.close();
 }
}finally{await browser.close();await server.close();}
