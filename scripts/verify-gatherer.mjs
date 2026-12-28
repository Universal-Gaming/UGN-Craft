import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())});
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.27,day:.25}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Iron Pickaxe',1]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Iron Pickaxe',...Array(8).fill(null)]}));
  const terrain=[];for(let x=-1;x<=1;x++)for(let z=5;z<=10;z++)for(let y=15;y<=19;y++)terrain.push([[x,y,z].join(','),y===15?'Stone':x===0&&z===6&&y===16?'Vault Cache':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 const stock=()=>page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))));
 const mine=page.getByRole('button',{name:'Mine',exact:true});await page.locator('#ugn-target').getByText('Vault Cache',{exact:true}).waitFor();
 await mine.tap();await page.waitForFunction(()=>document.querySelector('#ugn-target progress')?.value===.5);
 await mine.tap();await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,16,6']===null);
 assert.deepEqual(await stock(),{'Iron Pickaxe':1});
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/drops.png',timeout:90000});
 const pad=page.locator('.ugn-touch-pad'),b=await pad.boundingBox(),cdp=await page.context().newCDPSession(page);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height*.21,id:1}]});
 await page.waitForFunction(()=>{const s=Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42')));return (s['Iron Ingot']||0)+(s.Diamond||0)+(s.Bread||0)+(s.Torch||0)+(s.Arrow||0)===5;},{},{timeout:90000});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const got=await stock();assert.equal(got.Bread,1);assert.equal(got.Arrow,1);assert.equal(got.Torch,1);assert.equal((got['Iron Ingot']||0)+(got.Diamond||0),2);assert.equal(got['Iron Pickaxe'],1);
 const feed=page.locator('#ugn-pickup-feed');await feed.getByText('+1 Bread',{exact:true}).waitFor();
 const rows=await feed.locator('span').allTextContents();assert.equal(rows.length,got.Diamond?5:4);assert.ok(rows.includes('+'+got['Iron Ingot']+' Iron Ingot'));
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/pickup.png',timeout:90000});
 await feed.waitFor({state:'hidden',timeout:90000});assert.deepEqual(await stock(),got);assert.deepEqual(errors,[]);
 console.log('PASS mobile cache drops remain uncollected at range; five actual pickups persisted exactly once, aggregate feed and expiry verified',got);
}finally{await browser.close();await server.close()}
