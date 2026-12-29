// Browser + independent WebSocket observer in an isolated real server room.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import WebSocket from 'ws';
const dir=mkdtempSync(join(tmpdir(),'ugn199-browser-')),reservation=createServer();
reservation.listen(0,'127.0.0.1');await once(reservation,'listening');const port=reservation.address().port;await new Promise(r=>reservation.close(r));
const endpoint='ws://127.0.0.1:'+port,room='browser-build',edits=[];
for(let x=-4;x<=4;x++)for(let z=2;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':x===0&&y===44&&z===4?'Stone':null]);
writeFileSync(join(dir,room+'.json'),JSON.stringify(edits));
const proc=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:String(port),WORLD_DIR:dir,UGN_CONSTRUCTION:'1'},stdio:['ignore','pipe','inherit']});
let server,browser,ws;
try{
 await Promise.race([once(proc.stdout,'data'),once(proc,'exit').then(()=>{throw Error('Server stopped')})]);
 ws=new WebSocket(endpoint);const peer=[];ws.on('message',raw=>peer.push(JSON.parse(raw)));await once(ws,'open');
 ws.send(JSON.stringify({type:'join',protocol:108,snapshot:1,construction:1,room,seed:42,preset:'classic',survival:true}));
 const until=async f=>{for(let i=0;i<1800;i++){if(f())return;await new Promise(r=>setTimeout(r,50))}console.log('Last peer positions:',peer.filter(m=>m.type==='position').slice(-5));throw Error('Timed out waiting for peer')};
 await until(()=>peer.some(m=>m.type==='snapshot-end'));assert.equal(peer[0].construction,1);
 server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
 browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:800,height:600}});p.setDefaultTimeout(90000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/.test(m.text()))errors.push(m.text())});
 const scope=':online:'+encodeURIComponent(endpoint)+':'+encodeURIComponent(room),stockKey='ugncraft-survival-stock:42'+scope,key='ugncraft-world-v5:42'+scope;
 await p.addInitScript(({scope,stockKey,key,edits})=>{
  if(localStorage.getItem('hosted-build-fixture'))return;localStorage.setItem('hosted-build-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-vitals:42'+scope,JSON.stringify({health:20,hunger:20}));
  localStorage.setItem(stockKey,JSON.stringify([['Oak Slab',4],['Oak Stairs',4]]));
  localStorage.setItem('ugncraft-survival-bar:42'+scope,JSON.stringify({active:0,slots:['Oak Slab','Oak Stairs',...Array(7).fill(null)]}));
  localStorage.setItem(key,JSON.stringify(edits));
 },{scope,stockKey,key,edits});
 await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=online&room='+room+'&server='+encodeURIComponent(endpoint),{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('#ugn-network-status')?.textContent.includes('Precision builds'));
 // Wait for falling player to settle and position broadcast. Initial pitch
 // is -.35; synthetic pointer lock permits deterministic headless aim.
 console.log('Browser connected:',await p.locator('#ugn-network-status').textContent());
 await until(()=>peer.some(m=>m.type==='position'&&Math.abs(m.y-44.12)<.2));
 console.log('Player settled:',peer.filter(m=>m.type==='position').slice(-1));
 await p.evaluate(()=>{
  const canvas=[...document.querySelectorAll('canvas')].sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
  Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>canvas});
  window.dispatchEvent(new MouseEvent('mousemove',{movementX:0,movementY:-175}));
 });
 await p.waitForFunction(()=>document.querySelector('#ugn-placement')?.textContent==='Place Oak Slab · Upper half');
 const click=()=>p.evaluate(()=>{
  const canvas=document.pointerLockElement;canvas.dispatchEvent(new MouseEvent('mousedown',{button:2,buttons:2,bubbles:true}));window.dispatchEvent(new MouseEvent('mouseup',{button:2}));
 });
 await click();await until(()=>peer.some(m=>m.type==='edit'&&m.pos==='0,44,5'&&m.name==='Oak Slab [Upper]'));
 await p.waitForFunction(({key,stockKey})=>JSON.parse(localStorage.getItem(key)||'[]').some(([pos,name])=>pos==='0,44,5'&&name==='Oak Slab [Upper]')&&JSON.parse(localStorage.getItem(stockKey)||'[]').some(([name,n])=>name==='Oak Slab'&&n===3),{key,stockKey});
 assert.equal(new Map(JSON.parse(readFileSync(join(dir,room+'.json'),'utf8'))).get('0,44,5'),'Oak Slab [Upper]');
 await p.keyboard.press('2');await p.locator('#ugn-orient').waitFor({state:'visible'});
 await p.keyboard.press('r');await p.keyboard.press('r');await p.keyboard.press('r');
 await p.waitForFunction(()=>document.querySelector('#ugn-orient')?.textContent==='South ↻');
 await p.waitForFunction(()=>document.querySelector('#ugn-placement')?.textContent==='Place Oak Stairs · South');
 await click();await until(()=>peer.some(m=>m.type==='edit'&&m.pos==='0,44,6'&&m.name==='Oak Stairs [S]'));
 await p.waitForFunction(({key,stockKey})=>JSON.parse(localStorage.getItem(key)||'[]').some(([pos,name])=>pos==='0,44,6'&&name==='Oak Stairs [S]')&&JSON.parse(localStorage.getItem(stockKey)||'[]').some(([name,n])=>name==='Oak Stairs'&&n===3),{key,stockKey});
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#ugn-network-status')?.textContent.includes('Precision builds'));
 assert.equal(await p.evaluate(key=>new Map(JSON.parse(localStorage.getItem(key))).get('0,44,6'),key),'Oak Stairs [S]');
 assert.deepEqual(errors,[]);
 console.log('PASS hosted browser negotiated precision builds, upper slab and locked South stair synchronized to independent peer and saved; one item each, reload and no graphics errors');
}finally{if(browser)await browser.close();if(server)await server.close();ws?.terminate();if(proc.exitCode===null){const ended=once(proc,'exit');proc.kill();await ended}rmSync(dir,{recursive:true,force:true})}
