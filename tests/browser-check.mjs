import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';

// Development-only browser dependency; the shipped game has none.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? '/home/hatch/workspace/tools/playwright-local/node_modules/playwright');
const server = spawn(process.execPath,['serve.ts'], {env:{...process.env,PORT:'8087'},stdio:['ignore','pipe','inherit']});
await new Promise(resolve=>server.stdout.once('data',resolve));
let browser;
try {
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
  const errors=[], external=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(!request.url().startsWith('http://127.0.0.1:8087/')&&!request.url().startsWith('data:'))external.push(request.url());});
  mkdirSync('screenshots',{recursive:true});
  for(const shot of JSON.parse(readFileSync('shots.json','utf8'))) {
    await page.goto('http://127.0.0.1:8087/'+shot.query); await page.waitForTimeout(450);
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),1280);
    await page.screenshot({path:'screenshots/'+shot.name,type:'jpeg',quality:88});
    assert.ok(statSync('screenshots/'+shot.name).size<=262144);
    console.log('Captured',shot.name,statSync('screenshots/'+shot.name).size,'bytes');
  }
  await page.goto('http://127.0.0.1:8087/?shot=battle&seed=1847');
  await page.locator('[data-target="1"]').click();
  assert.ok((await page.locator('.targeted').getAttribute('aria-label')).includes('Moth'));
  await page.keyboard.press('1'); assert.equal(await page.locator('.energy-orb b').textContent(),'2');
  await page.keyboard.press('d'); assert.equal(await page.locator('.deck-grid .card').count(),10);
  await page.keyboard.press('Escape'); await page.keyboard.press('e');
  assert.equal(await page.locator('.turn-label strong').textContent(),'04');
  await page.goto('http://127.0.0.1:8087/?shot=reward&seed=1847');
  await page.locator('[data-reward="soot"]').click();
  assert.equal(await page.locator('[data-action="deck"] b').textContent(),'11');
  await page.goto('http://127.0.0.1:8087/?seed=1847');
  await page.locator('[data-room="0-0"]').click();
  assert.equal(await page.locator('.energy-orb b').textContent(),'3');
  await page.locator('[data-action="help"]').click(); assert.equal(await page.locator('.help-modal').count(),1);
  await page.keyboard.press('Escape');
  await page.goto('http://127.0.0.1:8087/?shot=finish&seed=1847');
  assert.match(await page.locator('h1').textContent(),/someone home/);
  await page.locator('[data-action="restart"]').click(); assert.equal(await page.locator('.map-scene').count(),1);
  assert.deepEqual(errors,[]); assert.deepEqual(external,[]);
  console.log('PASS: mouse, number keys, end turn, overlays, rewards, restart; no browser errors or external requests.');
} finally { await browser?.close(); server.kill(); }
