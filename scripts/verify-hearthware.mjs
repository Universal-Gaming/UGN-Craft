import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
import fs from 'node:fs';
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await server.listen();
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1000,height:1100}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' @ '+m.location().url)});
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/scripts/hearthware-gallery.html');
 await page.waitForFunction(()=>window.fixtureStats,{},{timeout:90000});
 const s=await page.evaluate(()=>window.fixtureStats);
 assert.equal(s.details.length,32);assert.equal(s.draws,32);assert.ok(s.triangles<=12800);
 for(const d of s.details){assert.ok(d.visible>50,JSON.stringify(d));assert.ok(d.opacity>30,JSON.stringify(d));assert.equal(d.cache,true,d.name);assert.ok(d.triangles<=400,d.name)}
 assert.equal(s.pickupSharesGeometry,true);assert.deepEqual(s.collected,['Bread']);assert.deepEqual(errors,[]);
 if(process.env.UGN_UI_SHOTS){fs.mkdirSync(process.env.UGN_UI_SHOTS,{recursive:true});await page.screenshot({path:process.env.UGN_UI_SHOTS+'/hearthware.png',fullPage:true})}
 console.log('PASS 32 original provision WebGL silhouettes and cached matching icons, exact geometry shared by collectible food',s.details.map(d=>d.name).join(', '),{draws:s.draws,triangles:s.triangles,minVisible:Math.min(...s.details.map(d=>d.visible)),minOpacity:Math.min(...s.details.map(d=>d.opacity))});
}finally{await browser.close();await server.close()}
