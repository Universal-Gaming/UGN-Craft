import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer,preview} from 'vite';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const gallery=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await gallery.listen();
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const errors=[],track=page=>{page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())})};
 const art=await browser.newPage({viewport:{width:1200,height:440}});track(art);await art.goto('http://127.0.0.1:'+gallery.httpServer.address().port+'/scripts/homestead-gallery.html');
 await art.waitForFunction(()=>window.fixtureStats,{},{timeout:90000});const stats=await art.evaluate(()=>window.fixtureStats);assert.equal(stats.length,4);for(const s of stats){assert.equal(s.draws,2);assert.ok(s.triangles<=252)}
 assert.deepEqual(errors,[]);if(process.env.UGN_UI_SHOTS)await art.screenshot({path:process.env.UGN_UI_SHOTS+'/gallery.png'});console.log('PASS actual WebGL furniture + isometric icons',stats);await art.close();
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);track(page);
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:-.3,day:.25}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Red Bed',1],['Chest',1],['Crafting Table',1],['Furnace',1]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:[null,'Red Bed','Chest','Crafting Table','Furnace',...Array(4).fill(null)]}));
  const terrain=[];for(let x=-3;x<=3;x++)for(let z=5;z<=10;z++)for(let y=15;y<=19;y++)terrain.push([[x,y,z].join(','),y===15?'Stone':z===7&&y===16?({'-2':'Red Bed','0':'Chest','2':'Crafting Table'}[x]??null):null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.locator('#ugn-target').getByText('Chest',{exact:true}).waitFor();
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:process.env.UGN_UI_SHOTS+'/mobile.png',timeout:90000});
 await page.getByRole('button',{name:'Open',exact:true}).tap();await page.getByRole('heading',{name:/Wayfarer storage/}).waitFor();
 assert.ok(await page.getByText('Red Bed',{exact:true}).count()>0);assert.deepEqual(errors,[]);
 console.log('PASS actual mobile original chest geometry opens canonical storage and preserves inventory icons');
}finally{await browser.close();await server.close();await gallery.close()}
