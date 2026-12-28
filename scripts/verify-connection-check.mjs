import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox']});
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const page=await browser.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true});
 let requests=0,fail=false;
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.routeWebSocket('wss://craft.universalgaming.us',route=>{
  route.onMessage(data=>{
   const request=JSON.parse(String(data));assert.equal(request.type,'join');assert.equal(request.snapshot,1);assert.ok(!('protocol' in request));requests++;
   route.send(JSON.stringify({type:'welcome',protocol:108,snapshot:1,count:0}));
   route.send(JSON.stringify({type:'snapshot-end',count:fail?1:0}));
  });
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/connection-check.html');
 const status=page.getByRole('status');await page.getByRole('button',{name:'Check multiplayer'}).tap();
 await status.getByText(/Connected — protocol 108/).waitFor();
 assert.equal(requests,1);
 fail=true;await page.getByRole('button',{name:'Check again'}).tap();
 await status.getByText(/Unexpected data/).waitFor();
 assert.equal(requests,2);
 const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
 assert.equal(layout.width,layout.scroll);assert.deepEqual(errors,[]);
 console.log('PASS 320px mobile connection check: explicit success, failure and retry; no horizontal overflow or script errors.');
}finally{await browser.close();await server.close();}
