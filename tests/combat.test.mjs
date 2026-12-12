import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, enterRoom, playCard, endTurn, takeReward, rest, claimTreasure, startCombat, availableRooms } from '../game/src/combat-engine.js';
import { CARDS } from '../game/src/card-catalog.js';
import { renderGame } from '../game/src/scene-renderer.js';

function battle() { const run = createRun(1847); enterRoom(run,'0-0'); return run; }
function hand(run, ...ids) { run.hand = ids.map((id,uid)=>({id,uid})); }

test('seed fixes map and draw order',()=>{
  const a=battle(), b=battle(); assert.deepEqual(a.route,b.route); assert.deepEqual(a.hand,b.hand);
  assert.equal(a.energy,3); assert.equal(a.glow,1); assert.equal(a.hand.length,5);
});
test('room traversal is connected and only available from map',()=>{
  const r=createRun(1); enterRoom(r,'5-0'); assert.equal(r.depth,-1); enterRoom(r,'0-0');
  enterRoom(r,'1-1'); assert.equal(r.depth,0); assert.equal(r.screen,'combat');
});
test('Glow builds, persists and cashes out through Sunletter',()=>{
  const r=battle(); hand(r,'kindle','flare'); playCard(r,0); assert.equal(r.glow,3); assert.equal(r.energy,3);
  playCard(r,0); assert.equal(r.enemies[0].hp,10); assert.equal(r.glow,0); assert.equal(r.energy,1);
});
test('Block absorbs intent and resets next turn',()=>{
  const r=battle(); hand(r,'fold'); playCard(r,0); assert.equal(r.block,7); endTurn(r);
  assert.equal(r.hp,53); assert.equal(r.block,0); assert.equal(r.energy,3); assert.equal(r.turn,2);
});
test('Soot kills before an attack and does not act from beyond the grave',()=>{
  const r=battle(); r.enemies[0].hp=3; r.enemies[0].soot=4; r.enemies[1].hp=0;
  endTurn(r); assert.equal(r.screen,'reward'); assert.equal(r.hp,64); assert.equal(r.stats.wins,1);
});
test('victory offers three distinct cards, choice grows persistent deck',()=>{
  const r=battle(); r.enemies.forEach(e=>e.hp=1); hand(r,'prism'); playCard(r,0);
  assert.equal(r.screen,'reward'); assert.equal(new Set(r.rewards).size,3);
  const n=r.deck.length; takeReward(r,r.rewards[0]); assert.equal(r.deck.length,n+1); assert.equal(r.screen,'map');
  assert.equal(availableRooms(r).length,2);
});
test('Dim, Exposed, exhaustion and healing resolve',()=>{
  const r=battle(); r.weak=2; r.enemies[0].exposed=2; hand(r,'spark','mend'); r.hp=40;
  playCard(r,0); assert.equal(r.enemies[0].hp,24); playCard(r,0); assert.equal(r.hp,45); assert.equal(r.exhaust.length,1);
});
test('rest and treasure persist benefits, upgrades are rendered honestly',()=>{
  const r=createRun(1); r.screen='rest'; r.hp=30; rest(r,'heal'); assert.equal(r.hp,52);
  r.screen='rest'; rest(r,'upgrade'); assert.equal(r.deck[0].upgraded,true);
  assert.match(renderGame(r,'deck'),/Deal 9 damage/);
  r.screen='treasure'; claimTreasure(r); assert.ok(r.relics.includes('kettle'));
  r.room='elite'; startCombat(r,'elite'); r.enemies[0].hp=1; hand(r,'spark'); playCard(r,0); assert.ok(r.relics.includes('thimble'));
});
test('boss victory and defeat both end the run with statistics',()=>{
  const r=battle(); r.room='boss'; startCombat(r,'boss'); r.enemies[0].hp=1; hand(r,'spark'); playCard(r,0);
  assert.equal(r.screen,'victory'); assert.ok(r.stats.ended); assert.match(renderGame(r),/CARDS PLAYED/);
  const d=battle(); d.hp=1; endTurn(d); assert.equal(d.screen,'defeat'); assert.ok(d.stats.ended);
});
test('a normal full route is winnable across seeded runs with a simple heuristic',()=>{
  let wins=0;
  for(let seed=1;seed<=30;seed++) {
    const r=createRun(seed); let actions=0;
    while(!['victory','defeat'].includes(r.screen) && actions++<1000) {
      if(r.screen==='map') { const options=availableRooms(r); const node=options.find(n=>n.type==='treasure')??options.find(n=>n.type==='rest')??options[0]; enterRoom(r,node.id); }
      else if(r.screen==='rest') rest(r,'heal');
      else if(r.screen==='treasure') claimTreasure(r);
      else if(r.screen==='reward') takeReward(r,r.rewards.find(id=>['hearth','ward','echo','soot'].includes(id))??r.rewards[0]);
      else {
        r.target=r.enemies.findIndex(e=>e.hp>0);
        const incoming=r.enemies.filter(e=>e.hp>0&&e.intent.type==='attack').reduce((n,e)=>n+e.intent.value,0);
        const ranked=r.hand.map((c,i)=>({c:CARDS[c.id],i,id:c.id})).filter(x=>x.c.cost<=r.energy).map(x=>{
          const c=x.c; let score=c.damage?c.damage+(c.spend?r.glow*3:0):0;
          score+=(c.glow??0)*3+(c.draw??0)*5+(c.energy??0)*5+(c.soot??0)*2;
          score+=Math.min(Math.max(0,incoming-r.block),(c.block??0)+(c.glowBlock?r.glow*2:0))*1.3;
          score+=(c.heal?Math.min(c.heal,r.maxHp-r.hp)*2:0); return {...x,score};
        }).sort((a,b)=>b.score-a.score);
        if(ranked.length) playCard(r,ranked[0].i); else endTurn(r);
      }
    }
    assert.ok(actions<1000); if(r.screen==='victory') wins++;
  }
  console.log(`Heuristic won ${wins}/30 seeds`); assert.ok(wins>=10);
});
