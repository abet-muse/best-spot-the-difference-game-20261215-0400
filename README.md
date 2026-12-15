[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) [![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/abet-muse/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) [![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/abet-muse/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

# Lantern Quay: Twin Tales

An original spot-the-difference hunt in three painterly scenes — a harbour
quay at dusk, a lantern-lit night market, and a pumpkin meadow in the
morning. Two near-identical plates sit side by side in every scene; click
a difference in either picture to ring it in brass on both, and watch the
red badge count down how many are left.

- 5 big, fair, object-shaped differences per scene (a vanished sun, a
  sail turned ember red, a boat that sailed away…)
- Misses cost five seconds; the hint lantern flickers near an unfound
  difference and costs points, never the find itself
- A clock per scene, a score, a found-list tray, and a cleared-scene
  celebration with a next-scene button
- Keys: **H** hint · **R** restart scene · **1–3** jump to a scene ·
  **N** next scene after a clear
- Sound is synthesized live with WebAudio — no audio files, no network

## Play locally

```sh
node serve.ts   # then open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored `vendor/makefun-game.ts` library,
byte-deterministic across runs.
