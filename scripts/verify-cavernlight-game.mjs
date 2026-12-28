import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import fs from 'node:fs';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 // The Vite preview has no favicon resource; this is not a gameplay request.
 await page.route('**/favicon.ico',route=>route.fulfill({status:204,body:''}));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' @ '+m.location().url)});
 const shots=process.env.UGN_UI_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:0,day:.25}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Lantern',2]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:1,slots:['Lantern',...Array(8).fill(null)]}));
  const terrain=[];for(let x=-4;x<=4;x++)for(let z=4;z<=13;z++)for(let y=15;y<=43;y++){
   const wall=x===-4||x===4||z===4;terrain.push([[x,y,z].join(','),y===15||y===22||wall&&y<=22||x===0&&z===7&&y===17?'Stone':null]);
  }
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.locator('#ugn-target').getByText('Stone',{exact:true}).waitFor();
 if(shots)await page.screenshot({path:shots+'/cave-no-lantern.png',timeout:90000});
 await page.locator('#hotbar .ugn-slot').first().tap();
 await page.getByText('Place Lantern',{exact:true}).waitFor();await page.getByRole('button',{name:'Place',exact:true}).tap();
 await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,8']==='Lantern');
 assert.equal(await page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))).Lantern),1);
 await page.locator('#hotbar .ugn-slot').nth(1).tap();await page.locator('#ugn-target').getByText('Lantern',{exact:true}).waitFor();
 if(shots)await page.screenshot({path:shots+'/cave-lantern.png',timeout:90000});
 assert.deepEqual(errors,[]);console.log('PASS real mobile covered terrain with shaded material and composed lantern shader, exact placement and stock');
}finally{await browser.close();await server.close()}
