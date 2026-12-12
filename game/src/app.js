import { createRun, enterRoom, playCard, endTurn, takeReward, rest, claimTreasure } from './combat-engine.js';
import { renderGame } from './scene-renderer.js';
import { stageScreenshot } from './screenshot-scenes.js';

const query = new URLSearchParams(location.search);
const seed = Number(query.get('seed') ?? Math.floor(Math.random() * 999999)) || 1;
let run = query.has('shot') ? stageScreenshot(query.get('shot'), seed) : createRun(seed);
let overlay = null;
const app = document.querySelector('#app');
function render() { app.innerHTML = renderGame(run, overlay); }
function restart() { run = createRun((run.seed + 7919) % 1000000); overlay = null; render(); }
app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const data = button.dataset;
  if (data.action === 'close') { overlay = null; render(); return; }
  if (data.action === 'deck' || data.action === 'help') { overlay = data.action; render(); return; }
  if (overlay) return;
  if (data.room) enterRoom(run, data.room);
  if (data.target !== undefined) run.target = Number(data.target);
  if (data.card !== undefined) playCard(run, Number(data.card));
  if (data.reward) takeReward(run, data.reward);
  if (data.rest) rest(run, data.rest);
  if (data.action === 'end') endTurn(run);
  if (data.action === 'skip') takeReward(run, null);
  if (data.action === 'claim') claimTreasure(run);
  if (data.action === 'restart') { restart(); return; }
  render();
});
document.addEventListener('keydown', event => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === 'escape') { overlay = null; render(); return; }
  if (key === 'd' || key === '?') { overlay = overlay ? null : key === 'd' ? 'deck' : 'help'; render(); return; }
  if (overlay) return;
  if (run.screen === 'combat') {
    if (/^[1-9]$/.test(key)) { event.preventDefault(); playCard(run, Number(key) - 1); }
    if (key === ' ' || key === 'e') { event.preventDefault(); endTurn(run); }
    if (key === 'tab') { event.preventDefault(); let next = (run.target + 1) % run.enemies.length; while (run.enemies[next].hp <= 0 && next !== run.target) next = (next + 1) % run.enemies.length; run.target = next; }
    render();
  }
});
render();
