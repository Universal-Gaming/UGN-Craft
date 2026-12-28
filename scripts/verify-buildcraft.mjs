import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:0,day:.25}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Cobble',3],['String',1]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Cobble','String',...Array(7).fill(null)]}));
  const terrain=[];for(let x=-1;x<=1;x++)for(let z=7;z<=10;z++)for(let y=15;y<=19;y++)terrain.push([[x,y,z].join(','),y===15||x===0&&z===7&&y===17?'Stone':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 const guide=page.locator('#ugn-placement'),place=page.getByRole('button',{name:'Place',exact:true});
 const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))));
 await page.getByText('Place Cobble',{exact:true}).waitFor();assert.equal(await guide.getAttribute('data-valid'),'true');
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/preview.png',timeout:90000});
 await place.tap();await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,8']==='Cobble',{}, {timeout:90000});
 await page.locator('#ugn-target').getByText('Cobble',{exact:true}).waitFor();assert.equal(await guide.getAttribute('data-valid'),'true');
 await place.tap();await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,9']==='Cobble',{}, {timeout:90000});
 await page.getByText('Too close to you',{exact:true}).waitFor();assert.equal(await guide.getAttribute('data-valid'),'false');
 assert.equal((await stock()).Cobble,1);
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/blocked.png',timeout:90000});
 await place.tap();assert.equal((await stock()).Cobble,1);assert.equal(await page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,10']),null);
 await page.locator('#hotbar .ugn-slot').nth(1).tap();await guide.waitFor({state:'hidden'});await page.locator('#hotbar .ugn-slot').first().tap();await guide.waitFor();
 console.log('PASS placed two blocks and blocked overlap without consuming the last block; item selection hides guide');
 await page.getByRole('button',{name:'Open game menu',exact:true}).tap();const look=page.locator('#ugn-pause .ugn-look');if(!await look.evaluate(el=>el.open))await look.locator('summary').tap();const pref=look.getByRole('button',{name:/Block placement guide/});assert.equal(await pref.getAttribute('aria-pressed'),'true');await pref.tap();assert.equal(await pref.getAttribute('aria-pressed'),'false');
 await page.getByRole('button',{name:'Resume game',exact:true}).tap();await guide.waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-look-v1')).placementGuide),false);
 assert.deepEqual(errors,[]);console.log('PASS actual mobile guide matches both placed cells, prevents self-collision without consuming stock, hides for items and saves preference');
}finally{await browser.close();await server.close()}
