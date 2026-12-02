# Seasonfall Beds

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/reyxnal/makefun-best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/reyxnal/makefun-best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete original gardening game for desktop Chrome, built for the
make.fun best-gardening-game bounty. It runs offline from static files:
serve `game/` with any static server and open `index.html`.

## How to play

You tend twelve raised beds through four seasons of seven days each.
Plant seeds, keep the root zone watered, harvest ripe crops, sell them
or deliver the daily market order, and finish day 28 with the highest
score you can.

- Move: WASD or arrow keys. Click a bed to work it, or press E.
- Tools (keys 1-7): carrot, tomato, pumpkin and snow pea seeds, the
  watering can, harvest, and compost.
- The can holds six waterings; refill it at the well.
- Q sells the basket, F delivers the order, N ends the day, R restarts.

## Real-garden rules

- Five growth stages: sprout, seedling, adult leaves, flower or young
  fruit, ripe. Carrots show feathery tops and an orange shoulder,
  tomatoes ripen green to red, pumpkins spread and dry their stems,
  snow peas climb a trellis.
- Real relative timing scaled to 28 days: snow pea 5 days, carrot 6,
  tomato 8, pumpkin 11.
- Seasons matter: peas and carrots favour spring and autumn, tomatoes
  need summer heat, pumpkins grow warm and finish in autumn, winter
  frost kills tomatoes and pumpkins, and summer heat raises
  evaporation and checks the peas. The calendar shows each season's
  temperature band.
- Water: seeds need moist soil to germinate, established plants
  tolerate drier beds, soggy soil slows growth, rain waters deeply.
- Soil: harvests drain fertility; compost restores it gradually over
  the following days. Wet soil darkens.

## Layout

- `main.ts` hands the game in: it copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json` with the vendored
  make.fun library.
- `game/src/` splits the game by job: `config`, `random`, `input`,
  `crops`, `world`, `weather`, `orders`, `render`, `hud`, `shots`,
  `main`.
- `screenshots/` holds four real renders of the game.

Run the hand-in locally with
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
