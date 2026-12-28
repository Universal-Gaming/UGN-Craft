import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import {touchLayout} from '../src/touch-layout.js';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.05,day:.25}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Iron Pickaxe',1],['Cobble',7],['Bread',3]]));
  localStorage.setItem('ugncraft-survival-stock:42:wear',JSON.stringify([['Iron Pickaxe',230]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Iron Pickaxe','Cobble',...Array(7).fill(null)],layout:'A',reserve:{active:0,slots:['Bread',...Array(8).fill(null)]}}));
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';await page.goto(url,{waitUntil:'domcontentloaded'});
 const belt=page.locator('.ugn-toolbelt-info'),swap=page.locator('#ugn-bar-swap');
 await belt.getByText('8% condition · 20/250 uses',{exact:true}).waitFor();
 assert.ok(await belt.getByText('Iron Pickaxe',{exact:true}).isVisible());
 await page.locator('#hotbar').getByRole('button',{name:'Slot 2: Cobble',exact:true}).tap();
 await belt.getByText('7 carried',{exact:true}).waitFor();
 await swap.tap();await belt.getByText('3 carried · +5 food',{exact:true}).waitFor();assert.ok(await belt.getByText('Bread',{exact:true}).isVisible());
 await swap.tap();await belt.getByText('7 carried',{exact:true}).waitFor();assert.ok(await belt.getByText('Cobble',{exact:true}).isVisible());
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-survival-bar:42')));assert.equal(saved.layout,'A');assert.equal(saved.active,1);assert.equal(saved.reserve.slots[0],'Bread');
 const stock=await page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))));assert.deepEqual(stock,{'Iron Pickaxe':1,Cobble:7,Bread:3});
 for(const [width,height] of [[320,640],[390,844],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForFunction(({width,bottom})=>innerWidth===width&&document.body.style.getPropertyValue('--ugn-touch-bottom')===bottom+'px',{width,bottom:touchLayout({},width,height).bottom});const b=await swap.boundingBox(),pad=await page.locator('.ugn-touch-pad').boundingBox(),actions=await page.locator('.ugn-touch-actions').boundingBox(),bar=await page.locator('#hotbar').boundingBox();
  const overlaps=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
  assert.ok(b.width>=44&&b.height>=44&&!overlaps(b,pad)&&!overlaps(b,actions)&&!overlaps(b,bar),JSON.stringify({width,height,b,pad,actions,bar}));
 }
 await page.setViewportSize({width:390,height:844});if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/toolbelt.png',timeout:90000});
 await page.getByRole('button',{name:'Open inventory',exact:true}).tap();await swap.waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);console.log('PASS real touch A/B switching restores selected slots and exact stock, tool condition and overlay-safe placement at 320/390/844 widths');
}finally{await browser.close();await server.close()}
