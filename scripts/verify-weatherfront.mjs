import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import fs from 'node:fs';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const shots=process.env.UGN_UI_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
 const errors=[];
 async function world(covered,day=.49){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(90000);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
  await page.addInitScript(({covered,day})=>{
   localStorage.setItem('ugncraft-graphics','0');
   localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:0,day}));
   const edits=[];
   // Build a predictable test site in an isolated local-browser save only.
   for(let x=-3;x<=3;x++)for(let z=7;z<=13;z++)for(let y=15;y<=30;y++)edits.push([[x,y,z].join(','),y===15?'Stone':covered&&y===22?'Glass':null]);
   localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(edits));
  },{covered,day});
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
  const expected=covered?'Plains · Rain shower · Sheltered':day===.1?'Plains · Clear':'Plains · Rain shower';
  await page.waitForFunction(()=>Boolean(document.querySelector('#ugn-border-status')?.textContent));
  const actual=await page.locator('#ugn-border-status').textContent();
  assert.equal(actual,expected);
  assert.ok(await page.locator('canvas').count());
  if(shots)await page.screenshot({path:shots+'/'+(covered?'sheltered':day===.1?'clear':'rain')+'.png',timeout:90000});
  assert.deepEqual(errors,[]);console.log('PASS actual mobile WebGL world:',expected);
  await page.close();
 }
 await world(false);await world(true);await world(false,.1);
}finally{await browser.close();await server.close()}
