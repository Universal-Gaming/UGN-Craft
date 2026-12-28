import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1';
const errors=[];
async function game(plant=false){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(plant=>{
  if(sessionStorage.getItem('ration-fixture'))return;sessionStorage.setItem('ration-fixture','1');
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-vitals:42',JSON.stringify({health:20,hunger:plant?10:8}));
  localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:plant?-.34:0,day:.25}));
  const stock=plant?[['Carrot',2]]:[['Bread',2],['Carrot',2],['Milk Bucket',1]];
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify(stock));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:[...stock.map(s=>s[0]),...Array(9-stock.length).fill(null)]}));
  const terrain=[];for(let x=-3;x<=3;x++)for(let z=5;z<=12;z++)for(let y=15;y<=22;y++)terrain.push([[x,y,z].join(','),y===15?'Stone':plant&&x===0&&z===7&&y===16?'Farmland':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 },plant);
 await page.goto(url,{waitUntil:'domcontentloaded'});return page;
}
const stock=p=>p.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42')))),vitals=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-vitals:42')));
try{
 const page=await game(),belt=page.locator('.ugn-toolbelt-info');
 const use=n=>page.getByRole('button',{name:n,exact:true}),slot=n=>page.locator('#hotbar .ugn-slot').nth(n);
 await belt.getByText('2 carried · +5 food',{exact:true}).waitFor();
 await use('Eat').tap();await page.getByText('Ate Bread · +5 food',{exact:true}).waitFor();assert.equal((await stock(page)).Bread,1);assert.ok((await vitals(page)).hunger>12.5);
 await slot(1).tap();await belt.getByText('2 carried · +4 food',{exact:true}).waitFor();await use('Eat').tap();await page.getByText('Ate Carrot · +4 food',{exact:true}).waitFor();assert.equal((await stock(page)).Carrot,1);
 await slot(2).tap();await use('Drink').waitFor();console.log('Before drink',await stock(page),await vitals(page),await belt.innerText());await use('Drink').tap();console.log('After drink',await stock(page),await vitals(page),await page.locator('#hud').innerText());await page.getByText(/Drank Milk Bucket · \+/).waitFor({timeout:15000});assert.deepEqual(await stock(page),{Bread:1,Carrot:1,Bucket:1});assert.ok((await vitals(page)).hunger>=19.9);
 await slot(0).tap();await use('Eat').tap();await page.getByText('Already full',{exact:true}).waitFor();assert.equal((await stock(page)).Bread,1);
 await page.reload({waitUntil:'domcontentloaded'});await belt.getByText('1 carried · +5 food',{exact:true}).waitFor();assert.deepEqual(await stock(page),{Bread:1,Carrot:1,Bucket:1});await page.close();
 const farm=await game(true);
 await farm.locator('#ugn-target').getByText('Farmland',{exact:true}).waitFor();await farm.getByRole('button',{name:'Plant',exact:true}).tap();
 await farm.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,7']==='Carrot Crop');
 assert.equal((await stock(farm)).Carrot,1);assert.ok((await vitals(farm)).hunger<10.1);assert.deepEqual(errors,[]);
 console.log('PASS actual mobile bread and carrot nutrition, drink container, full-meter protection, persisted stock, and crop planting priority');
}finally{await browser.close();await server.close()}
