// Real production-built local game, isolated mobile save. The player starts
// facing away from a nearby hostile so a crosshair-only cue cannot pass.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import fs from 'node:fs';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 p.setDefaultTimeout(90000);const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.addInitScript(()=>{
  if(localStorage.getItem('creature-warning-fixture'))return;
  localStorage.setItem('creature-warning-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');
  localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:20,hunger:20}));
  localStorage.setItem('ugncraft-survival-stock:42','[]');
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:Array(9).fill(null)}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,44.12,10],yaw:Math.PI/2,pitch:0,day:.75}));
  localStorage.setItem('ugncraft-mobs-v1:42',JSON.stringify({serial:1,mobs:[{id:1,kind:'Strider',x:0,y:42.5,z:8.2,yaw:0,hp:16,wind:1.05,cool:0,turn:0,flee:0}]}));
  const edits=[];for(let x=-5;x<=5;x++)for(let z=4;z<=15;z++)for(let y=42;y<=55;y++)edits.push([[x,y,z].join(','),y===42?'Stone':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(edits));
 });
 await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 const alert=p.locator('#ugn-hostile-alert');
 await alert.waitFor({state:'visible'});
 const data=await alert.evaluate(e=>({text:e.textContent,reach:e.dataset.reach,max:e.querySelector('progress').max,value:e.querySelector('progress').value}));
 assert.match(data.text,/Strider.*Heavy swing.*Dodge/);
 assert.equal(data.reach,'true');assert.equal(data.max,1.05);assert.ok(data.value>0&&data.value<=1.05);
 assert.equal(await p.locator('#ugn-target[data-focus=enemy]:not([hidden])').count(),0);
 const shot=process.env.UGN_UI_SHOTS;if(shot){fs.mkdirSync(shot,{recursive:true});await p.screenshot({path:shot+'/off-axis-warning.png',timeout:90000})}
 // A menu can open even while the warning is active. It must not obscure UI.
 await p.getByRole('button',{name:'Open game menu'}).tap();await p.locator('#ugn-pause').waitFor({state:'visible'});
 assert.equal(await alert.isVisible(),false);
 assert.deepEqual(errors,[]);
 console.log('PASS real mobile game: off-crosshair directional wind-up, valid countdown, and paused visibility');
}finally{await browser.close();await server.close()}
