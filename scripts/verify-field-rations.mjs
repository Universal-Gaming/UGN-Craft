import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
import fs from 'node:fs';

const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const shots=process.env.UGN_UI_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';
try{
 const errors=[];
 async function open(plant=false){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(90000);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
  await page.addInitScript(plant=>{
   // Do not reset a save on reload; only create this isolated fixture once.
   if(localStorage.getItem('ugn-test-ration-fixture'))return;
   localStorage.setItem('ugn-test-ration-fixture','1');
   localStorage.setItem('ugncraft-graphics','0');
   localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:20,hunger:12}));
   localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Bread',2],['Milk Bucket',1],['Carrot',2]]));
   localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:plant?-.48:0,day:.23}));
   const edits=[];
   for(let x=-5;x<=5;x++)for(let z=3;z<=15;z++)for(let y=15;y<=35;y++)edits.push([[x,y,z].join(','),y===15?(plant&&x===0&&z===7?'Farmland':'Stone'):null]);
   localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(edits));
  },plant);
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Open inventory',exact:true}).waitFor();
  return page;
 }
 async function select(page,name){
  await page.getByRole('button',{name:'Open inventory',exact:true}).tap();
  await page.locator('#ugn-search').fill(name);
  await page.locator('#ugn-grid .ugn-item').filter({hasText:name}).tap();
  await page.locator('#ugn-close').tap();
 }
 const data=page=>page.evaluate(()=>({stock:Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))),vitals:JSON.parse(localStorage.getItem('ugncraft-vitals:42'))}));
 const page=await open();
 await select(page,'Bread');
 const eat=page.getByRole('button',{name:'Eat',exact:true});await eat.waitFor();
 assert.match(await page.locator('.ugn-toolbelt-info').textContent(),/\+5 food.*\+2 reserve/);
 await eat.tap();
 await page.waitForFunction(()=>new Map(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))).get('Bread')===1);
 let read=await data(page);assert.ok(read.vitals.hunger>16.8&&read.vitals.hunger<=17);assert.ok(read.vitals.reserve>1.8);
 if(shots)await page.screenshot({path:shots+'/ration.png',timeout:90000});
 await select(page,'Milk Bucket');
 await page.getByRole('button',{name:'Drink',exact:true}).tap();
 await page.waitForFunction(()=>new Map(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))).get('Bucket')===1);
 read=await data(page);assert.equal(read.stock['Milk Bucket'],undefined);assert.equal(read.stock.Bucket,1);assert.ok(read.vitals.hunger>19.8);assert.ok(read.vitals.reserve>2.4);
 await select(page,'Carrot');await page.getByRole('button',{name:'Eat',exact:true}).tap();
 await page.getByText('Already full · Save your ration',{exact:true}).waitFor();
 assert.equal((await data(page)).stock.Carrot,2);
 await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Open inventory',exact:true}).waitFor();
 await page.waitForFunction(()=>document.querySelector('.ugn-effects')?.textContent.includes('Reserve'));
 assert.ok((await data(page)).vitals.reserve>2);assert.equal((await data(page)).stock.Bucket,1);
 assert.deepEqual(errors,[]);await page.close();
 console.log('PASS actual mobile ration, food reserve, vessel return, full-food protection and reload');
 const plant=await open(true);await select(plant,'Carrot');
 const plantButton=plant.getByRole('button',{name:'Plant',exact:true});await plantButton.waitFor();
 await plantButton.tap();
 await plant.waitForFunction(()=>new Map(JSON.parse(localStorage.getItem('ugncraft-world-v5:42'))).get('0,16,7')==='Carrot Crop');
 const farm=await data(plant);
 assert.equal(farm.stock.Carrot,1);assert.ok(farm.vitals.hunger<13);
 assert.deepEqual(errors,[]);if(shots)await plant.screenshot({path:shots+'/plant.png',timeout:90000});await plant.close();
 console.log('PASS actual mobile planting consumes one carrot and never grants nutrition');
}finally{await browser.close();await server.close()}
