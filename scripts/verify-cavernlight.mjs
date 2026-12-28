import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await server.listen();
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:800,height:430}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' @ '+m.location().url)});
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/scripts/cavernlight-gallery.html');
 await page.waitForFunction(()=>window.fixtureStats);const s=await page.evaluate(()=>window.fixtureStats);
 const lum=rgb=>.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
 assert.ok(lum(s.shaded[1])<lum(s.shaded[0])*.8,JSON.stringify(s));
 assert.ok(lum(s.torchlit[1])>lum(s.shaded[1])*1.15,JSON.stringify(s));
 assert.ok(Math.abs(lum(s.open[1])-lum(s.open[0]))<3,JSON.stringify(s));
 assert.deepEqual(errors,[]);assert.equal(s.draws,1);
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/cavernlight.png'});
 console.log('PASS real WebGL cave shade, intact point light, removed roof restores brightness, one draw',s);
}finally{await browser.close();await server.close()}
