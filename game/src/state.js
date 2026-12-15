// state.js — the hunt's bookkeeping: which differences are found, how
// much time is left, what a miss costs, and how the score is earned.
// Pure logic, no drawing: render.js paints what this module decides.

import { LEVELS } from "./levels.js";

export function createHunt(levelIndex = 0) {
  const level = LEVELS[levelIndex];
  return {
    levelIndex,
    level,
    found: new Set(),
    mistakes: 0,
    hintsUsed: 0,
    secondsLeft: level.seconds,
    score: 0,
    cleared: false,
    lastEvent: "Find the differences — click either picture.",
  };
}

export function remaining(hunt) {
  return hunt.level.differences.length - hunt.found.size;
}

export function differenceAt(hunt, nx, ny) {
  // Nearest unfound difference whose ring contains the point, if any.
  let best = null;
  let bestDist = Infinity;
  for (const diff of hunt.level.differences) {
    if (hunt.found.has(diff.id)) continue;
    const d = Math.hypot(nx - diff.x, (ny - diff.y) * 1.777);
    if (d < diff.r && d < bestDist) {
      best = diff;
      bestDist = d;
    }
  }
  return best;
}

export function applyClick(hunt, nx, ny) {
  if (hunt.cleared) return { kind: "idle" };
  const diff = differenceAt(hunt, nx, ny);
  if (diff) {
    hunt.found.add(diff.id);
    const earned = Math.max(40, 120 - hunt.hintsUsed * 15 - hunt.mistakes * 5);
    hunt.score += earned;
    hunt.lastEvent = `Found: ${diff.label}.`;
    if (remaining(hunt) === 0) {
      hunt.cleared = true;
      hunt.score += Math.round(hunt.secondsLeft);
    }
    return { kind: "found", diff, earned };
  }
  hunt.mistakes += 1;
  hunt.secondsLeft = Math.max(0, hunt.secondsLeft - 5);
  hunt.lastEvent = "Not there — five seconds melt away.";
  return { kind: "miss" };
}

export function pickHint(hunt) {
  const open = hunt.level.differences.filter((d) => !hunt.found.has(d.id));
  if (open.length === 0) return null;
  // Deterministic rotation: the hint walks the unfound list in order,
  // so repeated hints never camp on the same difference.
  const diff = open[hunt.hintsUsed % open.length];
  hunt.hintsUsed += 1;
  hunt.lastEvent = `A lantern flickers near: ${diff.label.toLowerCase()}.`;
  return diff;
}
