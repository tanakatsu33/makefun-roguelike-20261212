import { CARDS, STARTER, REWARDS } from './card-catalog.js';
import { seededRandom, shuffle, createRoute } from './route-map.js';

export function createRun(seed = 1) {
  const random = seededRandom(seed);
  return { seed, random, route: createRoute(random), screen: 'map', depth: -1, lane: 0, path: [], hp: 64, maxHp: 64,
    deck: STARTER.map((id, uid) => ({ id, uid, upgraded: false })), relics: ['ember'], gold: 0, glow: 0,
    stats: { turns: 0, played: 0, wins: 0, damage: 0, started: Date.now() }, log: ['The last flame is entrusted to you.'], nextUid: 10, target: 0 };
}
export function record(run, message) { run.log = [message, ...run.log].slice(0, 6); }
export function availableRooms(run) {
  if (run.depth < 0) return run.route[0];
  const node = run.route[run.depth][run.lane];
  return (run.route[run.depth + 1] ?? []).filter(n => node.next.includes(n.lane));
}
export function enterRoom(run, id) {
  if (run.screen !== 'map') return;
  const node = availableRooms(run).find(n => n.id === id);
  if (!node) return;
  run.depth = node.depth; run.lane = node.lane; run.path.push(id); run.room = node.type;
  if (['fight','elite','boss'].includes(node.type)) startCombat(run, node.type);
  else run.screen = node.type;
}
export function enemyIntent(enemy, turn) {
  if (enemy.type === 'boss') return [{ type: 'attack', value: 17, label: 'Toll of midnight' }, { type: 'block', value: 14, label: 'Iron silence' }, { type: 'weak', value: 2, label: 'Douse the wick' }, { type: 'attack', value: 25, label: 'Last chime' }][(turn - 1) % 4];
  if (enemy.type === 'elite') return [{ type: 'attack', value: 15, label: 'Collect the toll' }, { type: 'weak', value: 2, label: 'Cold decree' }, { type: 'attack', value: 21, label: 'Final notice' }][(turn - 1) % 3];
  if (enemy.type === 'moth') return [{ type: 'attack', value: 8, label: 'Wingbeat' }, { type: 'weak', value: 1, label: 'Ash dust' }, { type: 'attack', value: 11, label: 'Dive' }][(turn - 1) % 3];
  return [{ type: 'attack', value: 10, label: 'Scissor snap' }, { type: 'block', value: 8, label: 'Fold inward' }, { type: 'attack', value: 13, label: 'Paper cut' }][(turn - 1) % 3];
}
export function startCombat(run, type = 'fight') {
  const enemy = (kind, name, hp) => ({ type: kind, name, hp, maxHp: hp, block: 0, soot: 0, exposed: 0 });
  run.enemies = type === 'boss' ? [enemy('boss', 'The Hollow Bell', 138)] : type === 'elite' ? [enemy('elite', 'The Tollkeeper', 82)] : [enemy('crab','Lettercrab', 30 + run.depth * 3), enemy('moth','Cinder Moth', 24 + run.depth * 2)];
  run.draw = shuffle(run.deck.map(c => ({ ...c })), run.random); run.discard = []; run.exhaust = []; run.hand = [];
  run.glow = 1; run.weak = 0; run.block = 0; run.turn = 0; run.target = 0; run.screen = 'combat'; run.log = ['The undelivered stir.'];
  beginTurn(run);
}
export function drawCards(run, count) {
  for (let i = 0; i < count; i++) {
    if (!run.draw.length && run.discard.length) { run.draw = shuffle(run.discard, run.random); run.discard = []; }
    if (run.draw.length && run.hand.length < 9) run.hand.push(run.draw.pop());
  }
}
export function beginTurn(run) {
  run.turn++; run.stats.turns++; run.energy = 3; run.block = run.relics.includes('thimble') ? 3 : 0;
  drawCards(run, 5);
  for (const e of run.enemies) e.intent = enemyIntent(e, run.turn);
}
export function damageEnemy(run, enemy, amount) {
  const hit = Math.min(enemy.hp, Math.max(0, amount - enemy.block));
  enemy.block = Math.max(0, enemy.block - amount); enemy.hp = Math.max(0, enemy.hp - hit); run.stats.damage += hit;
  return hit;
}
export function playCard(run, index) {
  if (run.screen !== 'combat') return false;
  const entry = run.hand[index]; if (!entry) return false;
  const card = CARDS[entry.id];
  if (run.energy < card.cost) { record(run, 'Not enough energy. End turn to refill.'); return false; }
  let target = run.enemies[run.target];
  if (!target || target.hp <= 0) { run.target = run.enemies.findIndex(e => e.hp > 0); target = run.enemies[run.target]; }
  run.energy -= card.cost; run.stats.played++;
  const bonus = entry.upgraded ? 3 : 0;
  let damage = (card.damage ?? 0) + (card.damage ? bonus : 0);
  if (card.spend) { damage += run.glow * 3; run.glow = 0; }
  if (run.weak) damage = Math.floor(damage * .75);
  let dealt = 0;
  for (const enemy of card.all ? run.enemies.filter(e => e.hp > 0) : [target]) {
    if (damage) dealt += damageEnemy(run, enemy, Math.floor(damage * (enemy.exposed ? 1.5 : 1)));
    if (card.soot) enemy.soot += card.soot;
    if (card.expose) enemy.exposed += card.expose;
  }
  if (card.block) run.block += card.block + bonus + (card.glowBlock ? 2 * run.glow : 0);
  if (card.glow) run.glow += card.glow;
  if (card.energy) run.energy += card.energy;
  if (card.heal) run.hp = Math.min(run.maxHp, run.hp + card.heal + bonus);
  run.hand.splice(index, 1); (card.exhaust ? run.exhaust : run.discard).push(entry);
  if (card.draw) drawCards(run, card.draw);
  record(run, `${card.name}${dealt ? ` → ${dealt} damage` : card.block ? ` → guarded` : ' → kindled'}.`);
  run.lastHit = dealt; run.hitTarget = run.target; run.hitSerial = (run.hitSerial ?? 0) + 1;
  checkVictory(run);
  return true;
}
export function checkVictory(run) {
  if (run.enemies.some(e => e.hp > 0)) return false;
  run.stats.wins++; run.gold += run.room === 'elite' ? 35 : 20;
  if (run.relics.includes('kettle')) run.hp = Math.min(run.maxHp, run.hp + 5);
  if (run.room === 'boss') { run.screen = 'victory'; run.stats.ended = Date.now(); return true; }
  if (run.room === 'elite' && !run.relics.includes('thimble')) run.relics.push('thimble');
  run.rewards = shuffle(REWARDS, run.random).slice(0, 3); run.screen = 'reward'; return true;
}
export function endTurn(run) {
  if (run.screen !== 'combat') return;
  run.lastHit = 0;
  run.discard.push(...run.hand); run.hand = [];
  if (run.weak) run.weak--;
  for (const e of run.enemies) {
    if (e.hp <= 0) continue;
    e.block = 0;
    if (e.soot) { damageEnemy(run, e, e.soot); e.soot = Math.max(0, e.soot - 1); }
    if (e.exposed) e.exposed--;
  }
  if (checkVictory(run)) return;
  for (const e of run.enemies.filter(e => e.hp > 0)) {
    const intent = e.intent;
    if (intent.type === 'attack') {
      const hit = Math.max(0, intent.value - run.block); run.block = Math.max(0, run.block - intent.value); run.hp = Math.max(0, run.hp - hit);
      record(run, `${e.name}: ${hit} damage${hit < intent.value ? ' (rest blocked)' : ''}.`);
    } else if (intent.type === 'block') { e.block += intent.value; record(run, `${e.name} gains ${intent.value} Block.`); }
    else { run.weak += intent.value; record(run, `${e.name} applies ${intent.value} Dim.`); }
  }
  if (run.hp <= 0) { run.screen = 'defeat'; run.stats.ended = Date.now(); return; }
  beginTurn(run);
}
export function takeReward(run, id) {
  if (run.screen !== 'reward') return;
  if (id && run.rewards.includes(id)) run.deck.push({ id, uid: run.nextUid++, upgraded: false });
  run.screen = 'map';
}
export function rest(run, action) {
  if (run.screen !== 'rest') return;
  if (action === 'heal') { run.hp = Math.min(run.maxHp, run.hp + 22); record(run, 'A warm window. Recovered 22 health.'); }
  else { const card = run.deck.find(c => !c.upgraded && (CARDS[c.id].damage || CARDS[c.id].block)); if (card) { card.upgraded = true; record(run, `${CARDS[card.id].name} improved: +3 damage or Block.`); } }
  run.screen = 'map';
}
export function claimTreasure(run) {
  if (run.screen !== 'treasure') return;
  const relic = run.relics.includes('kettle') ? 'thimble' : 'kettle';
  if (!run.relics.includes(relic)) run.relics.push(relic);
  run.gold += 25; run.screen = 'map';
}
