import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const errors=[];for(const blocked of [false,true]){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
  await page.addInitScript(blocked=>{
   localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.38,day:.75}));
   localStorage.setItem('ugncraft-bed:42',JSON.stringify([8,19.5,8]));
   const terrain=[];for(let x=-1;x<=1;x++)for(let z=5;z<=10;z++)for(let y=15;y<=19;y++)terrain.push([[x,y,z].join(','),y===15?'Stone':x===0&&z===7&&y===16?'Red Bed':blocked&&x===0&&z===7&&y===18?'Stone':null]);
   localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
  },blocked);
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
  await page.locator('#ugn-target').getByText('Red Bed',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Rest',exact:true}).tap();
  const label=blocked?'Camp blocked · Clear space above the bed':'Camp registered · Rested until dawn';
  await page.getByText(label,{exact:true}).waitFor();
  const bed=await page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-bed:42')));
  assert.deepEqual(bed,blocked?[8,19.5,8]:[0,18.5,7]);
  const checkpoint=await page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-checkpoint-v1:42:survival')));
  assert.ok(blocked?checkpoint.day>.5:checkpoint.day<.5);
  if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/'+(blocked?'blocked':'rest')+'.png',timeout:90000});
  assert.deepEqual(errors,[]);console.log('PASS actual mobile',blocked?'obstructed camp preserves old spawn and night':'rest saves legacy camp coordinates and advances solo night to dawn');await page.close();
 }
}finally{await browser.close();await server.close()}
