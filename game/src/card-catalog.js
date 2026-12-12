// Glow is a persistent combat resource, not a second energy pool.
export const CARDS = {
  spark: { name: 'Matchstrike', cost: 1, kind: 'attack', icon: 'match', text: 'Deal 6 damage.\nGain 1 Glow.', damage: 6, glow: 1, quote: 'A small refusal of the dark.' },
  fold: { name: 'Wax Seal', cost: 1, kind: 'guard', icon: 'seal', text: 'Gain 7 Block.', block: 7, quote: 'Nothing gets through uninvited.' },
  kindle: { name: 'Kindle', cost: 0, kind: 'skill', icon: 'flame', text: 'Gain 2 Glow.\nDraw 1 card.', glow: 2, draw: 1, quote: 'Keep something worth carrying.' },
  flare: { name: 'Sunletter', cost: 2, kind: 'attack', icon: 'sun', text: 'Deal 11 damage. Spend all Glow: +3 damage each.', damage: 11, spend: true, quote: 'To whom it may illuminate.' },
  soot: { name: 'Soot Script', cost: 1, kind: 'attack', icon: 'quill', text: 'Deal 4 damage.\nApply 4 Soot.', damage: 4, soot: 4, quote: 'Some words leave a mark.' },
  hearth: { name: 'Pocket Hearth', cost: 1, kind: 'guard', icon: 'lantern', text: 'Gain 6 Block.\nGain 2 Glow.', block: 6, glow: 2, quote: 'Home is a thing you carry.' },
  echo: { name: 'Return Address', cost: 1, kind: 'skill', icon: 'letter', text: 'Draw 2 cards.\nGain 1 energy.', draw: 2, energy: 1, quote: 'Every road has another end.' },
  prism: { name: 'Prism Rain', cost: 2, kind: 'attack', icon: 'prism', text: 'Deal 9 to ALL foes.\nApply 2 Soot to all.', damage: 9, soot: 2, all: true, quote: 'Let the broken light scatter.' },
  ward: { name: 'Night Post', cost: 1, kind: 'guard', icon: 'moon', text: 'Gain 5 Block, plus 2 for each Glow. Keep Glow.', block: 5, glowBlock: true, quote: 'An oath written in warm glass.' },
  lance: { name: 'First Light', cost: 1, kind: 'attack', icon: 'sun', text: 'Deal 8 damage.\nApply 2 Exposed.', damage: 8, expose: 2, quote: 'Even iron has a morning.' },
  mend: { name: 'Golden Thread', cost: 1, kind: 'skill', icon: 'quill', text: 'Heal 5 health.\nExhaust this combat.', heal: 5, exhaust: true, quote: 'Mend the messenger, not the message.' },
  storm: { name: 'Beaconfall', cost: 3, kind: 'attack', icon: 'lantern', text: 'Deal 24 damage.\nGain 3 Glow.', damage: 24, glow: 3, quote: 'The whole sky answers.' },
};
export const STARTER = ['spark','spark','spark','spark','fold','fold','fold','kindle','flare','hearth'];
export const REWARDS = ['soot','hearth','echo','prism','ward','lance','mend','storm'];
export function cardText(id, upgraded = false) {
  const card = CARDS[id];
  return { ...card, id, name: card.name + (upgraded ? ' +' : '') };
}
