export function seededRandom(seed) {
  let value = Number(seed) >>> 0;
  return () => { value += 0x6D2B79F5; let n = value; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
}
export function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
  return result;
}
export const ROOM_INFO = {
  fight: ['Crossed letters', 'fight', 'Battle', 'Defeat the lost. Choose a new card.'],
  elite: ['The Tollkeeper', 'elite', 'Elite', 'A dangerous guardian. Win a relic.'],
  rest: ['The warm window', 'rest', 'Rest', 'Heal 22 health or improve a card.'],
  treasure: ['Undelivered parcel', 'treasure', 'Treasure', 'Open a relic from a forgotten sender.'],
  boss: ['The Hollow Bell', 'boss', 'Final boss', 'Deliver the flame. Break the endless night.'],
};
export function createRoute(random) {
  const middle = random() > .5;
  return [
    [{ type: 'fight', next: [0,1] }],
    [{ type: 'fight', next: [0,1] }, { type: 'treasure', next: [0,1] }],
    [{ type: 'rest', next: [0,1] }, { type: 'elite', next: [0,1] }],
    [{ type: middle ? 'treasure' : 'fight', next: [0] }, { type: 'fight', next: [0] }],
    [{ type: 'rest', next: [0] }],
    [{ type: 'boss', next: [] }],
  ].map((row, depth) => row.map((node, lane) => ({ ...node, depth, lane, id: `${depth}-${lane}` })));
}
export const RELICS = {
  ember: { name: 'Ember Compass', icon: 'sun', text: 'Start every combat with 1 Glow.' },
  thimble: { name: 'Brass Thimble', icon: 'seal', text: 'Start each turn with 3 Block.' },
  kettle: { name: 'Tiny Kettle', icon: 'lantern', text: 'Heal 5 health after every victory.' },
};
