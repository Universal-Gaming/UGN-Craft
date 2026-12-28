import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
// Deliberately test the PUBLIC server, not a local build or a preview artifact.
// Only the title and the established read-only unique-room checker are used.
// This script never authenticates, publishes, edits terrain or restarts anything.
const expected=process.env.UGN_EXPECTED_PUBLIC_PREVIEW||'18.9';
const base='https://craft.sdk.universalgaming.us/';
const stamp=Date.now().toString(36);
const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});page.setDefaultTimeout(30000);
 const response=await page.goto(base+'?ugn_public_verify='+stamp,{waitUntil:'domcontentloaded',timeout:30000});
 assert.ok(response?.ok(),'Public title HTTP '+response?.status());
 await page.locator('#ugn-home[open]').waitFor({timeout:30000});
 const label=(await page.locator('#ugn-home footer').innerText()).match(/PREVIEW (\d+\.\d+)/i)?.[1];console.log('Public rendered title preview:',label??'unavailable');assert.equal(label,expected);
 const checker=await page.goto(base+'connection-check.html?ugn_public_verify='+stamp,{waitUntil:'domcontentloaded',timeout:30000});
 assert.ok(checker?.ok(),'Public connection checker HTTP '+checker?.status());
 const checkerLabel=(await page.locator('#check-label').innerText()).match(/Preview (\d+\.\d+)/i)?.[1];assert.equal(checkerLabel,expected);
 await page.getByRole('button',{name:'Check multiplayer',exact:true}).tap();
 await page.waitForFunction(()=>['passed','failed'].includes(document.querySelector('#status')?.dataset.state),{},{timeout:25000});
 const status=await page.locator('#status').innerText();console.log('Public read-only connection check:',status);
 assert.equal(await page.locator('#status').getAttribute('data-state'),'passed');assert.match(status,/protocol 108 and terrain snapshot v1 verified/);
 console.log('PASS public rendered title and real empty-room WebSocket snapshot handshake; no Discord sign-in or player world changes');
}finally{await browser.close()}
