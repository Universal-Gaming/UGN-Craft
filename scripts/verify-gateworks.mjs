import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import fs from 'node:fs';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 const shots=process.env.UGN_UI_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:.035,day:.25}));
  const terrain=[];for(let x=-4;x<=4;x++)for(let z=4;z<=10;z++)for(let y=15;y<=19;y++){
   let name=y===15?'Stone':null;
   if(y===16||y===17){
    if(z===7&&x===0)name=y===17?'Oak Fence Gate':null;
    if(z===7&&x!==0&&Math.abs(x)<=3&&y===17)name='Oak Fence';
    if(z<7&&x===3&&y===17)name='Oak Fence';
    if(z<7&&x===-3&&y===17)name='Stone Brick Wall';
   }
   terrain.push([[x,y,z].join(','),name]);
  }
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.locator('#ugn-target').getByText('Oak Fence Gate',{exact:true}).waitFor();
 if(shots)await page.screenshot({path:shots+'/closed.png',timeout:90000});
 await page.getByRole('button',{name:'Open',exact:true}).tap();
 await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,7']==='Oak Fence Gate (Open)');
 await page.locator('#ugn-target').getByText('Oak Fence Gate',{exact:true}).waitFor({state:'hidden'});
 if(shots)await page.screenshot({path:shots+'/open.png',timeout:90000});
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:220,y:360,id:1}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:250,y:360,id:1}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await page.locator('#ugn-target').getByText('Oak Fence Gate (Open)',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Close',exact:true}).waitFor();
 await page.getByRole('button',{name:'Close',exact:true}).tap();
 await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,7']==='Oak Fence Gate');
 assert.deepEqual(errors,[]);console.log('PASS real mobile connected fences and gate open/close, exact persisted states and no renderer errors');
}finally{await browser.close();await server.close()}
