import { createRun, startCombat, beginTurn } from './combat-engine.js';

// These are reproducible game states, rendered by the same UI and rules as play.
export function stageScreenshot(name, seed) {
  const run = createRun(seed);
  if (name === 'map') {
    run.depth = 0; run.lane = 0; run.room = 'fight'; run.path = ['0-0']; run.hp = 53; run.gold = 20;
    run.stats.wins = 1; run.stats.played = 8; run.stats.turns = 3;
  } else if (name === 'reward') {
    run.room = 'fight'; run.depth = 0; run.lane = 0; run.path = ['0-0']; run.hp = 53; run.gold = 20; run.stats.wins = 1; run.screen = 'reward'; run.rewards = ['soot','ward','echo'];
  } else if (name === 'boss') {
    run.depth = 5; run.room = 'boss'; run.path = ['0-0','1-1','2-1','3-1','4-0','5-0'];
    run.relics = ['ember','kettle','thimble']; run.hp = 42; run.gold = 125;
    run.deck.push({id:'soot',uid:10},{id:'ward',uid:11},{id:'echo',uid:12});
    startCombat(run,'boss'); run.turn = 3; beginTurn(run);
    run.hand = [{id:'soot',uid:0},{id:'hearth',uid:1},{id:'flare',uid:2},{id:'ward',uid:3},{id:'echo',uid:4}];
    run.enemies[0].hp = 87; run.enemies[0].soot = 3; run.glow = 4; run.block = 3; run.energy = 3;
    run.log = ['The bell prepares its last chime.', 'Soot clings to the iron.', 'Your compass points toward dawn.'];
    run.stats.wins = 4; run.stats.played = 39; run.stats.turns = 16;
  } else if (name === 'battle') {
    run.depth = 0; run.room = 'fight'; run.path = ['0-0']; startCombat(run);
    run.turn = 2; beginTurn(run); run.hp = 53; run.glow = 3; run.block = 7;
    run.enemies[0].hp = 22; run.enemies[1].hp = 18; run.enemies[1].soot = 2;
    run.hand = [{id:'spark',uid:0},{id:'fold',uid:1},{id:'kindle',uid:2},{id:'flare',uid:3},{id:'hearth',uid:4}];
    run.log = ['Wax Seal → 7 Block.', 'The flame gathers: 3 Glow.', 'Choose a foe. Make the light count.'];
  } else if (name === 'finish') {
    run.screen = 'victory'; run.depth = 5; run.room = 'boss'; run.stats = {wins:4,turns:21,played:63,damage:389,started:0,ended:527000};
  }
  if (run.screen === 'combat') {
    const remaining = run.deck.map(c => ({ ...c }));
    run.hand = run.hand.map(c => remaining.splice(remaining.findIndex(entry => entry.id === c.id), 1)[0]);
    run.discard = remaining.splice(0, 2);
    run.draw = remaining;
    run.exhaust = [];
  }
  return run;
}
