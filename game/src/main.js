// main.js — bootstrap and play loop for Lantern Quay: Twin Tales.
// Loads the two plates of the current scene, runs the clock, turns
// clicks and keys into hunt events (see state.js), and asks render.js
// to paint. Shot mode (?shot=cover|market|meadow|clear&found=…) freezes
// a staged, deterministic frame for the maker's screenshots.

import { LEVELS } from "./levels.js";
import { createHunt, remaining, applyClick, pickHint } from "./state.js";
import { drawGame, panelFromPoint, HINT_BUTTON, NEXT_BUTTON, SCENE_CARDS } from "./render.js";
import { playFind, playMiss, playHint, playClear } from "./sound.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const images = { a: null, b: null };
const thumbs = LEVELS.map((level) => {
  const img = new Image();
  img.src = level.a;
  return img;
});
let imageStamp = 0;

function loadLevel(index) {
  const level = LEVELS[index];
  const stamp = ++imageStamp;
  images.a = null; images.b = null;
  for (const side of ["a", "b"]) {
    const img = new Image();
    img.onload = () => { if (stamp === imageStamp) images[side] = img; };
    img.src = level[side];
  }
}

let hunt = createHunt(0);
let misses = [];
let pops = {};
let hintFx = null;
let lastTick = performance.now();

function startLevel(index) {
  hunt = createHunt(index);
  misses = []; pops = {}; hintFx = null;
  loadLevel(index);
  announce();
}

function announce() {
  status.textContent = `${hunt.level.title}: ${hunt.found.size} of ${hunt.level.differences.length} differences found, ${remaining(hunt)} left, ${Math.round(hunt.secondsLeft)} seconds.`;
}

function handlePanelClick(hit) {
  const before = hunt.found.size;
  const result = applyClick(hunt, hit.nx, hit.ny);
  if (result.kind === "found") {
    pops[result.diff.id] = performance.now();
    playFind();
    if (hunt.cleared) playClear();
  } else if (result.kind === "miss") {
    misses.push({ nx: hit.nx, ny: hit.ny, side: hit.side, at: performance.now() });
    playMiss();
  }
  if (hunt.found.size !== before) announce();
}

function useHint() {
  if (hunt.cleared) return;
  const diff = pickHint(hunt);
  if (diff) { hintFx = { diff, at: performance.now() }; playHint(); }
}

function inRect(px, py, r) { return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h; }

canvas.addEventListener("pointerdown", (ev) => {
  const rect = canvas.getBoundingClientRect();
  const px = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const py = (ev.clientY - rect.top) * (canvas.height / rect.height);
  if (inRect(px, py, HINT_BUTTON)) { useHint(); return; }
  if (hunt.cleared && inRect(px, py, NEXT_BUTTON)) { startLevel((hunt.levelIndex + 1) % LEVELS.length); return; }
  // scene cards
  for (let i = 0; i < 3; i++) {
    const x = SCENE_CARDS.xs[i];
    if (px >= x && px <= x + SCENE_CARDS.w && py >= SCENE_CARDS.y && py <= SCENE_CARDS.y + SCENE_CARDS.h) { startLevel(i); return; }
  }
  const hit = panelFromPoint(px, py);
  if (hit) handlePanelClick(hit);
});

window.addEventListener("keydown", (ev) => {
  if (ev.key === "h" || ev.key === "H") useHint();
  else if (ev.key === "r" || ev.key === "R") startLevel(hunt.levelIndex);
  else if (ev.key === "n" || ev.key === "N") { if (hunt.cleared) startLevel((hunt.levelIndex + 1) % LEVELS.length); }
  else if (["1", "2", "3"].includes(ev.key)) startLevel(Number(ev.key) - 1);
});

// ---- staged frames for screenshots -------------------------------------
function stageShot() {
  const foundParam = (params.get("found") || "").split(",").filter(Boolean);
  const levelByShot = { cover: 0, market: 1, meadow: 2, clear: 0 };
  const index = levelByShot[shot] ?? 0;
  hunt = createHunt(index);
  for (const id of foundParam) if (hunt.level.differences.some((d) => d.id === id)) hunt.found.add(id);
  if (shot === "clear") for (const d of hunt.level.differences) hunt.found.add(d.id);
  hunt.cleared = shot === "clear";
  hunt.score = hunt.found.size * 110 + (shot === "clear" ? 96 : 0);
  hunt.mistakes = shot === "cover" ? 1 : 2;
  hunt.hintsUsed = shot === "meadow" ? 1 : 0;
  hunt.secondsLeft = { cover: 128, market: 141, meadow: 156, clear: 96 }[shot] ?? 150;
  hunt.lastEvent = hunt.cleared
    ? "Every difference found — the quay is itself again!"
    : `Found: ${hunt.level.differences.find((d) => hunt.found.has(d.id))?.label ?? "…"}.`;
  loadLevel(index);
  const draw = () => {
    drawGame(ctx, { hunt, images, now: 1200, misses: [], hint: null, pops: {}, thumbs });
    if (images.a && images.b) document.body.dataset.ready = "1";
    requestAnimationFrame(draw);
  };
  draw();
}

if (shot) {
  stageShot();
} else {
  startLevel(0);
  const loop = (now) => {
    const dt = (now - lastTick) / 1000;
    lastTick = now;
    if (!hunt.cleared && hunt.secondsLeft > 0) {
      hunt.secondsLeft = Math.max(0, hunt.secondsLeft - dt);
      if (hunt.secondsLeft === 0) hunt.lastEvent = "Time! Press R to try the scene again.";
    }
    drawGame(ctx, { hunt, images, now, misses, hint: hintFx, pops, thumbs });
    if (images.a && images.b && !document.body.dataset.ready) document.body.dataset.ready = "1";
    requestAnimationFrame(loop);
  };
  requestAnimationFrame((t) => { lastTick = t; loop(t); });
}
