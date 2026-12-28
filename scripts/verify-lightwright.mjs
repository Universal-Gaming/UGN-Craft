import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {createServer,preview} from 'vite';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const gallery=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,open:false}});await gallery.listen();
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
try{
 const shots=process.env.UGN_UI_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
 const errors=[],track=page=>{page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|WebGL|shader/i.test(m.text()))errors.push(m.text())})};
 const art=await browser.newPage({viewport:{width:1440,height:460}});track(art);await art.goto('http://127.0.0.1:'+gallery.httpServer.address().port+'/scripts/lightwright-gallery.html');
 await art.waitForFunction(()=>window.fixtureStats,{},{timeout:90000});const stats=await art.evaluate(()=>window.fixtureStats);assert.equal(stats.length,6);for(const s of stats){assert.equal(s.draws,2);assert.ok(s.triangles<=252);assert.ok(s.bright>30,s.name+' emissive pixels')}
 assert.deepEqual(errors,[]);if(shots)await art.screenshot({path:shots+'/gallery.png'});console.log('PASS actual WebGL lamp core glow, icons, bounded draws',stats);await art.close();
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(90000);track(page);
 await page.addInitScript(()=>{
  localStorage.setItem('ugncraft-graphics','0');localStorage.setItem('ugncraft-checkpoint-v1:42:survival',JSON.stringify({position:[0,17.12,10],yaw:0,pitch:0,day:.75}));
  localStorage.setItem('ugncraft-survival-stock:42',JSON.stringify([['Lantern',2],['Torch',1],['Soul Lantern',1]]));
  localStorage.setItem('ugncraft-survival-bar:42',JSON.stringify({active:0,slots:['Lantern','Torch','Soul Lantern',...Array(6).fill(null)]}));
  const terrain=[];for(let x=-2;x<=2;x++)for(let z=5;z<=10;z++)for(let y=15;y<=19;y++)terrain.push([[x,y,z].join(','),y===15||x===0&&z===7&&y===17?'Stone':null]);
  localStorage.setItem('ugncraft-world-v5:42',JSON.stringify(terrain));
 });
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&play=local&touch=1',{waitUntil:'domcontentloaded'});
 await page.getByText('Place Lantern',{exact:true}).waitFor();await page.getByRole('button',{name:'Place',exact:true}).tap();
 await page.waitForFunction(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-world-v5:42')))['0,17,8']==='Lantern');
 assert.equal(await page.evaluate(()=>Object.fromEntries(JSON.parse(localStorage.getItem('ugncraft-survival-stock:42'))).Lantern),1);
 await page.locator('#ugn-target').getByText('Lantern',{exact:true}).waitFor();
 if(shots)await page.screenshot({path:shots+'/mobile.png',timeout:90000});
 assert.deepEqual(errors,[]);console.log('PASS mobile night world places exactly one lantern, targets rendered model and consumes one carried block');
}finally{await browser.close();await server.close();await gallery.close()}
