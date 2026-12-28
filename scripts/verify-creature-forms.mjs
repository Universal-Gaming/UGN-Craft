import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await server.listen();
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1200,height:650}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/scripts/creature-gallery.html');
 await page.waitForFunction(()=>window.fixtureStats,{},{timeout:90000});
 const stats=await page.evaluate(()=>window.fixtureStats);
 assert.equal(stats.models,9);assert.ok(stats.draws>9&&stats.draws<90,JSON.stringify(stats));assert.deepEqual(errors,[]);
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/living-forms.png',timeout:90000});
 console.log('PASS original creature gallery',stats);
}finally{await browser.close();await server.close()}
