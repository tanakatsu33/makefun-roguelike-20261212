[![Bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![Rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tanakatsu33/makefun-roguelike-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![Reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tanakatsu33/makefun-roguelike-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

[Best Roguelike Deckbuilder Game competition](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

# Wickward · The Last Delivery

Carry the last living flame through a drowned postal district. An original, offline roguelike deckbuilder with cut-paper vector art, a branching six-room route, telegraphed enemies, persistent health, card rewards, keepsakes, a rest stop, and the Hollow Bell finale.

Build **Glow** with Matchstrike and Kindle, then cash it in with Sunletter. Or collect Soot, Exposed and defensive combinations. Choose your target and plan around every enemy's next action. Each seed changes the route, draw order and rewards.

## Play

Run `node serve.ts`, then open **http://localhost:8080** in a desktop browser. No install, build, remote assets, libraries, fonts, or network access needed. Any static server serving `game/` works. Designed for 1280 × 800; minimum desktop width 1000px.

- Click rooms, foes, cards and End turn.
- **1–9**: play a card; **Tab**: change target; **E / Space**: end turn.
- **D**: inspect the deck; **?**: full rules; **Esc**: close an overlay.
- Win by defeating the Hollow Bell. Loss and victory both report turns, cards, battles, time and damage.
- Postmarks are a run-score currency, not a shop currency.

## Reproducible scenes

`shots.json` lists four real UI states at seed 1847: battle, route, reward and boss. Append each query to the local URL. `?shot=finish&seed=1847` also previews the victory screen. Normal play starts at `/?seed=1847` (or use a fresh random seed without a query).

## Hand-in and tests

Node 22.18+; standard library only for packaging:

```
MAKEFUN_OUTPUT_DIR=/tmp/wickward-output node main.ts
node --test tests/combat.test.mjs
```

`main.ts` copies `game/` and `screenshots/` and writes a deterministic `dossier.json` using the unchanged kit library. Screenshots are 1280 × 800 JPEG browser captures. Development browser checks are in `tests/browser-check.mjs`; they need an available Playwright installation, never shipped to the game.

## Source guide

- `card-catalog.js`: card definitions and starting deck
- `route-map.js`: seeded randomness, room graph and relic definitions
- `combat-engine.js`: run state, card effects and turn resolution
- `ink-art.js`: original local vector illustrations
- `scene-renderer.js`: combat, route, reward, rooms and finish UI
- `screenshot-scenes.js`: deterministic showcase states
- `app.js`: browser controls and screen updates

MIT licensed. Built for the competition; not submitted by this repository's publishing workflow.
