# The Clockmaker's Last Hour

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ellenhuang-makefun/clockmakers-last-hour/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ellenhuang-makefun/clockmakers-last-hour/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

Competition: [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600) on make.fun.

One room, three locks, a clock stopped at leaving time. A complete escape
room game in a single frame: a clue painting hidden in plain sight, four
coloured books, a locked drawer, a stopped clock, a three-dial safe, a
keypad, a padlock chain, a sun-moon-star deadbolt, and an inventory of
everything you find. Clues chain in an order you can work out, and the final
lock rewards understanding the room rather than trying everything.

Play: serve `game/` with any static server and open `index.html`.
Click to examine, click an item then its target. H for a hint once stalled,
R to restart, Esc to step back. No network, no libraries, all art and sound
drawn and synthesised in code.

Hand in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` to `out/` and writes `out/dossier.json`.
