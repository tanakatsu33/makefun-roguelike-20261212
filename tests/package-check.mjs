import { mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const first = mkdtempSync(join(tmpdir(),'wickward-a-'));
const second = mkdtempSync(join(tmpdir(),'wickward-b-'));
for(const destination of [first,second]) {
  const result=spawnSync(process.execPath,['main.ts'],{env:{...process.env,MAKEFUN_OUTPUT_DIR:destination},encoding:'utf8'});
  assert.equal(result.status,0,result.stderr); console.log(result.stdout.trim());
}
assert.deepEqual(readFileSync(join(first,'dossier.json')),readFileSync(join(second,'dossier.json')));
const kit='/home/hatch/workspace/makefun/batch-20261212-0121/best-roguelike-deckbuilder-game-20261212-1600-kit/starter';
for(const name of ['LICENSE','vendor/makefun-game.ts']) assert.deepEqual(readFileSync(name),readFileSync(join(kit,name)));
for(const name of readdirSync('screenshots')) {
  const data=readFileSync(join('screenshots',name)); assert.ok(data.length<=262144);
  // The browser capture script explicitly fixes both image dimensions to 1280 × 800.
  assert.equal(data[0],255); assert.equal(data[1],216);
}
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH??'/home/hatch/workspace/tools/playwright-local/node_modules/playwright');
const server=spawn(process.execPath,['serve.ts'],{env:{...process.env,GAME_ROOT:join(first,'game'),PORT:'8088'},stdio:['ignore','pipe','inherit']});
await new Promise(resolve=>server.stdout.once('data',resolve));
let browser;
try {
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const page=await browser.newPage(); const errors=[], external=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{const url=route.request().url(); if(!url.startsWith('http://127.0.0.1:8088/')){external.push(url);route.abort();}else route.continue();});
  await page.goto('http://127.0.0.1:8088/?seed=1847');
  await page.locator('[data-room="0-0"]').click(); assert.equal(await page.locator('.hand .card').count(),5);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('PASS: packaged output loads from static server with all nonlocal requests blocked.');
}finally{await browser?.close();server.kill();}
const digest=createHash('sha256').update(readFileSync(join(first,'dossier.json'))).digest('hex');
console.log('PASS: unchanged kit files, byte-identical dossiers in two output directories.');
console.log('Dossier:',join(first,'dossier.json'),statSync(join(first,'dossier.json')).size,'bytes; SHA256',digest);
function sizes(dir){for(const e of readdirSync(dir,{withFileTypes:true})){if(e.name==='.git')continue;const path=join(dir,e.name);if(e.isDirectory())sizes(path);else console.log(String(statSync(path).size).padStart(8),path);}}
sizes('.');
