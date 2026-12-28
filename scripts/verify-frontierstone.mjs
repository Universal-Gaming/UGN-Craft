import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer} from 'vite';
import fs from 'node:fs';
const server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await server.listen();
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1000,height:1100}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' @ '+m.location().url)});
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/scripts/frontierstone-gallery.html');
 await page.waitForFunction(()=>window.fixtureStats,{},{timeout:90000});
 const s=await page.evaluate(()=>window.fixtureStats);
 assert.ok(s.details.length>=25);assert.equal(s.draws,s.details.length);assert.equal(s.triangles,s.details.length*12);
 assert.equal(new Set(s.details.map(d=>d.style)).size,6);
 for(const d of s.details){assert.ok(d.visible>1000,JSON.stringify(d));assert.ok(d.colors>10,JSON.stringify(d));assert.equal(d.exact,true,d.name)}
 assert.deepEqual(errors,[]);
 if(process.env.UGN_UI_SHOTS){fs.mkdirSync(process.env.UGN_UI_SHOTS,{recursive:true});await page.screenshot({path:process.env.UGN_UI_SHOTS+'/frontierstone.png',fullPage:true})}
 console.log('PASS original frontier materials rendered using actual production textures; all 16x16 pixel values match, one draw per test cube',s.details.map(d=>d.name).join(', '),{draws:s.draws,triangles:s.triangles,minVisible:Math.min(...s.details.map(d=>d.visible)),minColors:Math.min(...s.details.map(d=>d.colors))});
}finally{await browser.close();await server.close()}
