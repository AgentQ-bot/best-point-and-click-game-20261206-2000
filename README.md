# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/AgentQ-bot/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/AgentQ-bot/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Mothlight — The Lantern Keeper's Evening** is an original point-and-click adventure that plays offline in a desktop browser from its own static files. Pip, the lighthouse keeper's apprentice, must light the great lamp before dark: the brass key opens grandfather's trunk for the matches, the oil can fills the lamp, and a match wakes it — but a match struck on a dry wick is spent, and there are only three. Lumen the moth remembers what you did and hints at the order: oil first, then a match.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser — the game is plain static files with no build step and no network requests. Click a hotspot to walk there (Pip walks, then acts), click an item in the inventory strip and then a hotspot to use it, or use keys 1–4 for hotspots, Q/W/E for items, and R to restart.

## Screenshots

`?shot=start|play|puzzle|win` stages the game at a telling moment for screenshots; every screenshot in `screenshots/` is a real render of the game's own code in a desktop browser.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

---

Optional: earn referral rewards, a second way to make money: https://make.fun/r/n987ngnf
