import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
import fs from 'node:fs';
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await server.listen();
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1000,height:1100}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' @ '+m.location().url)});
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/scripts/kitfoundry-gallery.html');
 await page.waitForFunction(()=>window.fixtureStats,{},{timeout:90000});
 const s=await page.evaluate(()=>window.fixtureStats);
 assert.equal(s.details.length,45);assert.equal(s.draws,45);assert.ok(s.triangles<=18000);
 for(const d of s.details){assert.ok(d.visible>50,JSON.stringify(d));assert.ok(d.opacity>30,JSON.stringify(d));assert.equal(d.cache,true,d.name);assert.ok(d.triangles<=400,d.name)}
 assert.equal(s.pickupSharesGeometry,true);assert.deepEqual(s.collected,['String']);assert.equal(s.sharedDisposals,0);assert.ok(s.heldTriangles.every(n=>n>100));assert.equal(s.heldTriangles[0],s.heldTriangles[2]);assert.deepEqual(errors,[]);
 if(process.env.UGN_UI_SHOTS){fs.mkdirSync(process.env.UGN_UI_SHOTS,{recursive:true});await page.screenshot({path:process.env.UGN_UI_SHOTS+'/kitfoundry.png',fullPage:true})}
 console.log('PASS 45 original resource WebGL silhouettes and cached matching icons, exact geometry shared by collectible resource; held swaps leave shared geometry intact',s.details.map(d=>d.name).join(', '),{draws:s.draws,triangles:s.triangles,minVisible:Math.min(...s.details.map(d=>d.visible)),minOpacity:Math.min(...s.details.map(d=>d.opacity)),heldTriangles:s.heldTriangles});
}finally{await browser.close();await server.close()}
