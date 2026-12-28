import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer,preview} from 'vite';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const gallery=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await gallery.listen();const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const errors=[],track=p=>p.on('pageerror',e=>errors.push(e.message)),shots=process.env.UGN_UI_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
 const art=await browser.newPage({viewport:{width:1100,height:800}});track(art);await art.goto('http://127.0.0.1:'+gallery.httpServer.address().port+'/scripts/portrait-gallery.html');
 await art.waitForFunction(()=>window.galleryResult);const stats=await art.evaluate(()=>window.galleryResult);
 await art.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth===96));
 assert.ok(stats.count>10);assert.equal(stats.contexts,0);assert.deepEqual(errors,[]);
 if(shots)await art.screenshot({path:shots+'/gallery.png'});console.log('PASS all canonical portraits render through 2D canvas',stats);await art.close();
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);track(page);
 await page.addInitScript(()=>{
  if(localStorage.getItem('wildbook-fixture'))return;localStorage.setItem('wildbook-fixture','yes');
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-sightings-v1:42',JSON.stringify(['Strider']));
  localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[{id:1,kind:'Cow',hp:10,x:0,y:15.5,z:7,yaw:0,turn:90,graze:90}]}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.30,day:.25}));
 });
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';
 await page.goto(url,{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Strike',exact:true}).waitFor();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('ugncraft-sightings-v1:42')).includes('Cow'));
 async function open(){await page.getByRole('button',{name:'Open game menu'}).tap();await page.locator('#ugn-field-guide summary').tap();await page.locator('#ugn-field-guide .journal-cards').waitFor()}
 await open();const journal=page.locator('#ugn-field-guide'),cards=journal.locator('.journal-card');
 assert.equal(await cards.count(),7);assert.equal(await journal.locator('.journal-card[data-known=true] img').count(),2);assert.equal(await journal.locator('.journal-card[data-known=false] img').count(),0);
 await journal.getByRole('button',{name:'Seen',exact:true}).tap();assert.equal(await cards.count(),2);await journal.getByRole('button',{name:'Threats',exact:true}).tap();assert.equal(await cards.count(),3);
 await journal.getByRole('button',{name:'Unseen',exact:true}).tap();assert.equal(await cards.count(),5);
 await journal.getByRole('button',{name:'Seen',exact:true}).tap();await page.waitForFunction(()=>[...document.querySelectorAll('#ugn-field-guide .journal-card[data-known=true] img')].every(i=>!i.hidden&&i.complete&&i.naturalWidth===96));if(shots){await cards.last().scrollIntoViewIfNeeded();await page.screenshot({path:shots+'/mobile.png',timeout:90000})}
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-sightings-v1:42')).sort()),['Cow','Strider']);
 await page.reload({waitUntil:'domcontentloaded'});await open();assert.equal(await journal.locator('.journal-card[data-known=true] img').count(),2);
 assert.deepEqual(errors,[]);console.log('PASS actual mobile sighting adds Cow, old Strider remains, known/unknown filters and discovery survive reload');
}finally{await browser.close();await server.close();await gallery.close()}
