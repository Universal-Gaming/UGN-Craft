import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  if(sessionStorage.getItem('clearview-fixture'))return;sessionStorage.setItem('clearview-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:3,hunger:17}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.05,day:.25}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Iron Pickaxe',1],['Bread',3]]));
  localStorage.setItem('ugncraft-survival-stock:42:wear',JSON.stringify([['Iron Pickaxe',230]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Iron Pickaxe',...Array(8).fill(null)]}));
  const terrain=[];for(let x=-3;x<=3;x++)for(let z=5;z<=12;z++)for(let y=15;y<=22;y++)terrain.push([[x,y,z].join(','),y===15?'Stone':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 const meter=page.locator('.ugn-meters'),menu=page.locator('#ugn-pause-toggle');
 await meter.waitFor();const before=await meter.evaluate(e=>parseFloat(getComputedStyle(e).fontSize));
 await menu.tap();await page.getByText('Camera, visibility & touch controls',{exact:true}).tap();
 const slider=page.getByRole('slider',{name:'HUD text size'}),contrast=page.getByRole('button',{name:'High contrast HUD'});
 assert.equal(await slider.inputValue(),'100');assert.equal(await contrast.getAttribute('aria-pressed'),'false');
 await slider.focus();await slider.press('End');assert.equal(await slider.inputValue(),'140');await contrast.tap();
 assert.equal(await contrast.getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'Resume game',exact:true}).tap();
 const inspect=()=>page.evaluate(()=>{
  const hud=document.querySelector('#hud'),meter=document.querySelector('.ugn-meters'),cross=document.querySelector('#cross'),r=hud.getBoundingClientRect(),c=cross.getBoundingClientRect();
  return {scale:document.body.style.getPropertyValue('--ugn-hud-text'),contrast:document.body.classList.contains('ugn-hud-contrast'),background:getComputedStyle(hud).backgroundColor,font:parseFloat(getComputedStyle(meter).fontSize),hud:{x:r.x,y:r.y,right:r.right,bottom:r.bottom},cross:{x:c.x,y:c.y,right:c.right,bottom:c.bottom},meters:[...meter.children].map(e=>({inside:e.scrollWidth<=e.clientWidth+1,text:e.textContent})),prefs:JSON.parse(localStorage.getItem('ugncraft-look-v1'))};
 });
 let result=await inspect();assert.equal(result.scale,'1.4');assert.ok(result.font>before);assert.equal(result.contrast,true);assert.match(result.background,/8, 15, 32/);
 for(const [width,height,scale] of [[320,640,'1.15'],[844,390,'1.15'],[390,844,'1.4']]){
  await page.setViewportSize({width,height});await page.waitForFunction(s=>document.body.style.getPropertyValue('--ugn-hud-text')===s,scale);
  result=await inspect();assert.equal(result.prefs.hudScale,140);assert.equal(result.prefs.hudContrast,true);assert.ok(result.meters.every(m=>m.inside),JSON.stringify(result));
  const a=result.hud,b=result.cross;assert.ok(a.right<=width+1&&a.bottom<=height+1&&!(a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y),JSON.stringify(result));
  console.log('HUD fit',width,height,result.scale,result.font);
 }
 await page.reload();await meter.waitFor();result=await inspect();assert.equal(result.scale,'1.4');assert.equal(result.contrast,true);
 await menu.tap();await page.getByText('Camera, visibility & touch controls',{exact:true}).tap();
 await page.getByRole('button',{name:'Reset controls',exact:true}).tap();assert.equal(await slider.inputValue(),'100');assert.equal(await contrast.getAttribute('aria-pressed'),'false');
 await page.getByRole('button',{name:'Resume game',exact:true}).tap();result=await inspect();assert.equal(result.scale,'1');assert.equal(result.contrast,false);assert.equal(result.font,before);
 assert.deepEqual(errors,[]);console.log('PASS mobile HUD text size and contrast, no reticle overlap across orientations, persisted settings and default reset');
}finally{await browser.close();await server.close()}
