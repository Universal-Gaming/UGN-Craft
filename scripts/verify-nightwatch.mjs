import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-look-v1',JSON.stringify({nightVisibility:100}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.05,day:.75}));
  localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:20,hunger:16}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Shield',1],['Stone',1]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Shield','Stone',...Array(7).fill(null)]}));
  localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[{id:1,kind:'Strider',hp:16,x:0,y:15.5,z:8.25,yaw:0,turn:90,cool:0}]}));
  const terrain=[];for(let x=-3;x<=3;x++)for(let z=5;z<=12;z++)for(let y=15;y<=19;y++)terrain.push([[x,y,z].join(','),y===15?'Stone':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
  window.__impacts=[];const record=()=>{const node=document.querySelector('.ugn-defense-impact');if(node&&!node.hidden&&node.textContent!==window.__impacts.at(-1))window.__impacts.push(node.textContent)};
  new MutationObserver(record).observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden']});
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 const block=page.getByRole('button',{name:'Block',exact:true});await block.waitFor();await page.getByText('Shield ready · Block',{exact:true}).waitFor();
 await page.waitForFunction(()=>window.__impacts.includes('Creature hit · −4 HP'));
 console.log('PASS unguarded actual Strider attack reports 4 HP');
 await block.tap();await page.locator('.ugn-defense-guard.active').waitFor();const meter=page.getByLabel('Shield guard time');assert.ok(await meter.evaluate(n=>n.value>0&&n.value<=n.max));
 for(let i=0;i<30;i++){
  if(await page.evaluate(()=>window.__impacts.includes('Guarded hit · −1.4 HP')))break;
  await block.tap();await page.waitForTimeout(250);
 }
 assert.ok(await page.evaluate(()=>window.__impacts.includes('Guarded hit · −1.4 HP')));
 console.log('PASS actual shield-reduced Strider hit reports 1.4 HP, active countdown visible');
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/guard.png',timeout:90000});
 await page.getByText('Shield ready · Block',{exact:true}).waitFor();
 assert.equal(await meter.isVisible(),false);
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('ugncraft-vitals:42')||'{}').health<16);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-vitals:42')));
 assert.ok(saved.health>0&&saved.health<16);assert.deepEqual(errors,[]);
 console.log('PASS guard expired, actual vitals persisted and no graphics errors',saved.health);
}finally{await browser.close();await server.close()}
