// Production mobile smoke: node scripts/verify-world-vault.mjs /path/to/chromium
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
  page.setDefaultTimeout(90000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   if(localStorage.getItem('world-vault-fixture'))return;
   localStorage.setItem('world-vault-fixture','yes');
   localStorage.setItem('ugncraft-world-library-v1',JSON.stringify([{id:'abcdefgh',name:'Rest camp',seed:42,mode:'survival',size:'256',preset:'classic',lastPlayed:10}]));
   const put=(key,value)=>localStorage.setItem('ugncraft-'+key+':42:world:abcdefgh',JSON.stringify(value));
   put('world-v5',[['0,43,8','Torch']]);
   put('survival-stock',[['Torch',2],['Oak Planks',4]]);
   put('survival-bar',{active:0,slots:['Torch',...Array(8).fill(null)]});
   put('vitals',{health:20,hunger:20});
   localStorage.setItem('ugncraft-xp:42:world:abcdefgh','40');
   localStorage.setItem('test-private-token','NOT_A_REAL_SECRET');
  });
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/';
  await page.goto(url+'?touch=1',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:/Single Player/}).tap();
  const worlds=page.locator('#world-menu');
  const list=worlds.locator('[data-library]');
  assert.equal(await list.locator('.ugn-world-card').count(),1);
  const downloading=page.waitForEvent('download');
  await worlds.getByRole('button',{name:'Download backup of Rest camp'}).tap();
  const download=await downloading;
  assert.match(download.suggestedFilename(),/\.ugnworld\.json$/);
  const raw=await readFile(await download.path(),'utf8');
  const backup=JSON.parse(raw);
  assert.equal(backup.world.name,'Rest camp');
  assert.doesNotMatch(raw,/NOT_A_REAL_SECRET|abcdefgh/);
  assert.equal(Object.fromEntries(backup.state).xp,'40');
  console.log('PASS touch backup downloads isolated world data as JSON');
  await worlds.locator('.ugn-world-vault summary').tap();
  const file=worlds.locator('[data-vault-file]'),restore=worlds.getByRole('button',{name:'Restore as new world'});
  await file.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"format":"invalid"}')});
  await worlds.locator('[data-vault-preview]').getByText('This is not a supported UGN Craft world backup.').waitFor();
  assert.equal(await restore.isDisabled(),true);
  await file.setInputFiles({name:download.suggestedFilename(),mimeType:'application/json',buffer:Buffer.from(raw)});
  await worlds.locator('[data-vault-preview]').getByText(/Ready to restore/).waitFor();
  assert.equal(await restore.isEnabled(),true);
  await restore.tap();await list.getByRole('button',{name:/^Rest camp \(restored\) Survival/}).waitFor();
  assert.equal(await list.locator('.ugn-world-card').count(),2);
  const newId=await page.evaluate(()=>JSON.parse(localStorage.getItem('ugncraft-world-library-v1'))[0].id);
  assert.notEqual(newId,'abcdefgh');
  const stored=await page.evaluate(id=>{
   const values=scope=>['world-v5','survival-stock','survival-bar','vitals','xp'].map(k=>localStorage.getItem('ugncraft-'+k+':42:world:'+scope));
   return {original:values('abcdefgh'),restored:values(id)};
  },newId);
  assert.deepEqual(stored.original,stored.restored);
  console.log('PASS invalid file rejected; validated restore creates independent world without modifying original');
  await list.getByRole('button',{name:/^Rest camp \(restored\) Survival/}).tap();
  await page.waitForURL(u=>u.searchParams.get('world_id')===newId);
  await page.getByRole('button',{name:'Open game menu'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('#ugn-save-status')?.textContent.includes('Rest camp (restored)'));
  const xp=await page.evaluate(id=>localStorage.getItem('ugncraft-xp:42:world:'+id),newId);
  assert.equal(xp,'40');
  assert.equal(await page.evaluate(()=>localStorage.getItem('ugncraft-xp:42:world:abcdefgh')),'40');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Open game menu'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('#ugn-save-status')?.textContent.includes('Rest camp (restored)'));
  assert.deepEqual(errors,[]);
  console.log('PASS restored world launches and reloads on mobile viewport without page errors');
 }finally{await server.close()}
}finally{await browser.close()}
