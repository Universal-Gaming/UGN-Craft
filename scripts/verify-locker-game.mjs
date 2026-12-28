// Full built game, actual 3D instance, touch, isolated server bundle.
// No production worlds or credentials are accessed.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createServer as reserve} from 'node:net';
import {chromium} from 'playwright-core';
import {preview} from 'vite';
const dir=mkdtempSync(join(tmpdir(),'ugn161-game-')),room='locker-game';
const reservation=reserve();reservation.listen(0,'127.0.0.1');await once(reservation,'listening');
const port=reservation.address().port;await new Promise(r=>reservation.close(r));
const endpoint='ws://127.0.0.1:'+port,scope=':42:online:'+encodeURIComponent(endpoint)+':'+room;
const stockKey='ugncraft-survival-stock'+scope,chestKey='ugncraft-chests'+scope,worldKey='ugncraft-world-v5'+scope;
const edits=[];for(let x=-3;x<=3;x++)for(let z=4;z<=12;z++)edits.push([[x,42,z].join(','),'Stone']);edits.push(['0,43,7','Chest']);
writeFileSync(join(dir,room+'.json'),JSON.stringify(edits));
const proc=spawn(process.execPath,['dist-server/index.js'],{env:{...process.env,PORT:String(port),WORLD_DIR:dir},stdio:['ignore','pipe','inherit']});
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
page.setDefaultTimeout(90000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(({stockKey,chestKey,worldKey,scope,edits})=>{
 if(localStorage.getItem('locker-game-fixture'))return;
 localStorage.setItem('locker-game-fixture','yes');
 localStorage.setItem(stockKey,JSON.stringify([['Bread',16],['Coal',4]]));
 localStorage.setItem('ugncraft-survival-bar'+scope,JSON.stringify({active:0,slots:Array(9).fill(null)}));
 localStorage.setItem(chestKey,JSON.stringify([['0,43,7',[['Bread',3]]]]));
 localStorage.setItem(chestKey+':looted',JSON.stringify(['0,43,7']));
 localStorage.setItem(worldKey,JSON.stringify(edits));localStorage.setItem('ugncraft-vitals'+scope,JSON.stringify({health:20,hunger:20}));
},{stockKey,chestKey,worldKey,scope,edits});
try{
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?seed=42&mode=survival&room='+room+'&server='+encodeURIComponent(endpoint)+'&touch=1',{waitUntil:'domcontentloaded'});
 await page.locator('#ugn-network-status').getByText(/Online:/).waitFor();
 await page.getByRole('button',{name:'Open inventory',exact:true}).tap();
 const pack=page.locator('#ugn-inventory');await pack.getByRole('heading',{name:'Field inventory'}).waitFor();
 assert.equal(await pack.locator('.ugn-pack-tile').count(),2);
 await pack.locator('.ugn-pack-tile').filter({hasText:'Bread'}).tap();assert.equal(await pack.locator('#ugn-selected-name').innerText(),'Bread');
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:join(process.env.UGN_UI_SHOTS,'fieldwork-live-game-inventory.png')});
 // Keep the newly assigned Bread in slot 1 but select an empty slot so the
 // context-sensitive touch action is Place, not Eat, for the chest test.
 await pack.locator('#ugn-slots').getByRole('button',{name:'Slot 2: Empty'}).tap();
 await pack.getByRole('button',{name:'Close ✕'}).tap();
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:join(process.env.UGN_UI_SHOTS,'fieldwork-live-game-world.png')});
 console.log('PASS production-built 3D game opens the new field inventory and assigns the existing stack without mutation');
 await page.getByRole('button',{name:'Open game menu'}).tap();
 await page.getByRole('button',{name:'Open room locker'}).tap();
 const d=page.locator('#ugn-room-locker');await d.getByText('Storage options',{exact:true}).tap();
 assert.deepEqual(await d.locator('[data-items]').evaluateAll(nodes=>nodes.map(n=>n.dataset.layout)),['grid','grid']);
 await d.getByRole('button',{name:'List view'}).tap();assert.deepEqual(await d.locator('[data-items]').evaluateAll(nodes=>nodes.map(n=>n.dataset.layout)),['list','list']);await d.getByRole('button',{name:'Grid view'}).tap();
 if(process.env.UGN_UI_SHOTS)await page.screenshot({path:join(process.env.UGN_UI_SHOTS,'fieldwork-live-game-locker.png')});
 await d.getByRole('button',{name:'Store 8 Bread'}).tap();
 await d.getByRole('status').getByText('Stored 8 Bread').waitFor();
 assert.equal(await page.evaluate(k=>new Map(JSON.parse(localStorage.getItem(k))).get('Bread'),stockKey),8);
 const disk=JSON.parse(readFileSync(join(dir,'.lockers','classic.42.'+room+'.json'),'utf8'));
 assert.deepEqual(disk.stacks,[['Bread',8]]);
 console.log('PASS actual built 3D game opens hosted-room menu and persists a mobile locker deposit to server');
 await d.getByRole('button',{name:'Close',exact:true}).tap();await page.getByRole('button',{name:'Resume game'}).tap();
 await page.getByRole('button',{name:'Place',exact:true}).tap();const chest=page.locator('#ugn-station.ugn-storage');
 await chest.waitFor({state:'visible'});
 assert.equal(await chest.locator('[data-items=chest] [data-stack="Bread"] .ugn-slot-count').getByText('3',{exact:true}).count(),1);
 await chest.getByRole('button',{name:'Open shared room locker'}).tap();
 await d.waitFor({state:'visible'});await d.locator('[data-tray=locker] .ugn-tray-count').getByText('1 type',{exact:true}).waitFor();
 await d.getByRole('button',{name:'Take 8 Bread'}).tap();await d.getByRole('status').getByText('Received 8 Bread').waitFor();
 assert.equal(await page.evaluate(k=>new Map(JSON.parse(localStorage.getItem(k))).get('Bread'),stockKey),16);
 assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),chestKey),[['0,43,7',[['Bread',3]]]]);
 assert.deepEqual(errors,[]);
 console.log('PASS personal chest shortcut reaches shared locker, restores supplies, and leaves existing chest intact');
}finally{
 await browser.close();await server.close();if(proc.exitCode===null){const done=once(proc,'exit');proc.kill();await done}rmSync(dir,{recursive:true,force:true});
}
