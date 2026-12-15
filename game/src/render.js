// render.js — paints every frame: the slim brass-and-ink HUD, the two
// plates side by side, the rings on found differences, the centre
// "how many left" badge, and the detective's tray underneath with the
// found list, the clock bar and the hint lantern.

export const PANEL = { y: 48, h: 354, w: 630, leftX: 8, rightX: 642 };
export const HINT_BUTTON = { x: 1086, y: 424, w: 178, h: 52 };
export const SCENE_CARDS = { y: 536, h: 156, w: 400, xs: [28, 440, 852] };
export const NEXT_BUTTON = { x: 490, y: 280, w: 300, h: 58 };

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

function panelPoint(nx, ny, side) {
  const x0 = side === "a" ? PANEL.leftX : PANEL.rightX;
  return { x: x0 + nx * PANEL.w, y: PANEL.y + ny * PANEL.h };
}

export function panelFromPoint(px, py) {
  if (py < PANEL.y || py > PANEL.y + PANEL.h) return null;
  if (px >= PANEL.leftX && px <= PANEL.leftX + PANEL.w)
    return { side: "a", nx: (px - PANEL.leftX) / PANEL.w, ny: (py - PANEL.y) / PANEL.h };
  if (px >= PANEL.rightX && px <= PANEL.rightX + PANEL.w)
    return { side: "b", nx: (px - PANEL.rightX) / PANEL.w, ny: (py - PANEL.y) / PANEL.h };
  return null;
}

function drawMarker(c, diff, side, now, popAt) {
  const { x, y } = panelPoint(diff.x, diff.y, side);
  const base = Math.max(26, Math.min(58, diff.r * PANEL.w * 0.58));
  const pop = popAt ? Math.min(1, Math.max(0, (now - popAt) / 260)) : 1;
  const radius = base * (0.72 + 0.28 * pop);
  c.save();
  c.shadowColor = "rgba(0,0,0,.55)";
  c.shadowBlur = 10;
  c.lineWidth = 5;
  c.strokeStyle = "#ffd166";
  c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2); c.stroke();
  c.shadowBlur = 0;
  c.lineWidth = 2;
  c.strokeStyle = "#fff3d6";
  c.beginPath(); c.arc(x, y, radius - 4, 0, Math.PI * 2); c.stroke();
  // the little brass check in the ring's top-right
  c.fillStyle = "#2ec4b6";
  c.beginPath(); c.arc(x + radius * 0.72, y - radius * 0.72, 11, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#083b36"; c.lineWidth = 2; c.stroke();
  c.strokeStyle = "#ffffff"; c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x + radius * 0.72 - 5, y - radius * 0.72);
  c.lineTo(x + radius * 0.72 - 1.5, y - radius * 0.72 + 4);
  c.lineTo(x + radius * 0.72 + 6, y - radius * 0.72 - 4);
  c.stroke();
  c.restore();
}

function drawMiss(c, miss, now) {
  const age = now - miss.at;
  if (age > 650) return false;
  const { x, y } = panelPoint(miss.nx, miss.ny, miss.side);
  c.save();
  c.globalAlpha = 1 - age / 650;
  c.strokeStyle = "#ff5a4e"; c.lineWidth = 5; c.lineCap = "round";
  const s = 13;
  c.beginPath();
  c.moveTo(x - s, y - s); c.lineTo(x + s, y + s);
  c.moveTo(x + s, y - s); c.lineTo(x - s, y + s);
  c.stroke();
  c.restore();
  return true;
}

function drawHintPulse(c, hint, now) {
  if (!hint) return;
  const age = now - hint.at;
  if (age > 1600) return;
  const ring = 0.55 + 0.45 * Math.sin(age / 130);
  for (const side of ["a", "b"]) {
    const { x, y } = panelPoint(hint.diff.x, hint.diff.y, side);
    c.save();
    c.globalAlpha = 0.35 + 0.4 * ring;
    c.strokeStyle = "#7bf1d3"; c.lineWidth = 4;
    c.beginPath(); c.arc(x, y, hint.diff.r * PANEL.w * (0.9 + 0.25 * ring), 0, Math.PI * 2); c.stroke();
    c.restore();
  }
}

export function drawGame(c, view) {
  const { hunt, images, now, misses, hint, pops, thumbs } = view;
  const W = 1280, H = 720;
  // backdrop: deep ink-blue with a warm pool of light at the centre
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#141a33"); bg.addColorStop(0.55, "#1d2440"); bg.addColorStop(1, "#2a2138");
  c.fillStyle = bg; c.fillRect(0, 0, W, H);

  // ---- top HUD ------------------------------------------------------------
  c.fillStyle = "#ffe9c4";
  c.font = "700 25px Georgia, 'Times New Roman', serif";
  c.textAlign = "left"; c.textBaseline = "middle";
  c.fillText("LANTERN QUAY · TWIN TALES", 14, 27);
  c.font = "italic 20px Georgia, serif";
  c.fillStyle = "#ffd166";
  c.textAlign = "center";
  c.fillText(hunt.level.title, 640, 27);
  c.textAlign = "right";
  c.font = "700 22px Georgia, serif";
  c.fillStyle = hunt.secondsLeft <= 30 ? "#ff8a7a" : "#ffe9c4";
  const mm = Math.floor(hunt.secondsLeft / 60), ss = String(Math.floor(hunt.secondsLeft % 60)).padStart(2, "0");
  c.fillText(`⏱ ${mm}:${ss}   ★ ${hunt.score}`, 1266, 27);

  // ---- the two plates ------------------------------------------------------
  for (const [side, img] of [["a", images.a], ["b", images.b]]) {
    const x0 = side === "a" ? PANEL.leftX : PANEL.rightX;
    c.save();
    roundRect(c, x0, PANEL.y, PANEL.w, PANEL.h, 10);
    c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 16;
    c.fillStyle = "#0b0e1e"; c.fill();
    c.shadowBlur = 0;
    c.clip();
    if (img) c.drawImage(img, x0, PANEL.y, PANEL.w, PANEL.h);
    c.restore();
    c.save();
    roundRect(c, x0, PANEL.y, PANEL.w, PANEL.h, 10);
    c.lineWidth = 2; c.strokeStyle = "rgba(255,209,102,.75)"; c.stroke();
    c.restore();
    // plate tag
    c.save();
    c.fillStyle = "rgba(10,12,26,.78)";
    roundRect(c, x0 + 10, PANEL.y + 10, side === "a" ? 118 : 132, 26, 13); c.fill();
    c.fillStyle = "#ffe9c4"; c.font = "700 14px Georgia, serif"; c.textAlign = "left";
    c.fillText(side === "a" ? "AS IT WAS" : "AS IT IS NOW", x0 + 22, PANEL.y + 24);
    c.restore();
  }

  // markers on both plates, hint pulse, miss crosses
  for (const diff of hunt.level.differences)
    if (hunt.found.has(diff.id)) { drawMarker(c, diff, "a", now, pops[diff.id]); drawMarker(c, diff, "b", now, pops[diff.id]); }
  drawHintPulse(c, hint, now);
  for (let i = misses.length - 1; i >= 0; i--) if (!drawMiss(c, misses[i], now)) misses.splice(i, 1);

  // ---- centre badge: how many remain --------------------------------------
  const left = hunt.level.differences.length - hunt.found.size;
  c.save();
  c.shadowColor = "rgba(0,0,0,.65)"; c.shadowBlur = 14;
  c.fillStyle = "#b3352b";
  c.beginPath(); c.arc(640, 235, 40, 0, Math.PI * 2); c.fill();
  c.shadowBlur = 0;
  c.lineWidth = 3; c.strokeStyle = "#ffd166"; c.stroke();
  c.fillStyle = "#fff3d6"; c.textAlign = "center";
  c.font = "700 34px Georgia, serif";
  c.fillText(String(left), 640, 226);
  c.font = "700 13px Georgia, serif";
  c.fillText("LEFT", 640, 252);
  c.restore();

  // ---- detective's tray -----------------------------------------------------
  const trayY = 410;
  c.save();
  const tray = c.createLinearGradient(0, trayY, 0, H);
  tray.addColorStop(0, "rgba(38,30,52,.96)"); tray.addColorStop(1, "rgba(22,18,36,.98)");
  roundRect(c, 8, trayY, 1264, H - trayY - 8, 14);
  c.fillStyle = tray; c.fill();
  c.lineWidth = 1.5; c.strokeStyle = "rgba(255,209,102,.5)"; c.stroke();
  c.restore();

  // counter block
  c.fillStyle = "#ffd166"; c.font = "700 40px Georgia, serif"; c.textAlign = "left";
  c.fillText(`${left} LEFT`, 28, trayY + 42);
  c.font = "17px Georgia, serif"; c.fillStyle = "#e8dcc2";
  c.fillText(`${hunt.found.size} of ${hunt.level.differences.length} found · ${hunt.mistakes} miss${hunt.mistakes === 1 ? "" : "es"} · ${hunt.hintsUsed} hint${hunt.hintsUsed === 1 ? "" : "s"}`, 28, trayY + 76);
  // pips
  hunt.level.differences.forEach((d, i) => {
    c.beginPath(); c.arc(38 + i * 30, trayY + 100, 10, 0, Math.PI * 2);
    c.fillStyle = hunt.found.has(d.id) ? "#2ec4b6" : "rgba(255,233,196,.22)"; c.fill();
    c.lineWidth = 1.5; c.strokeStyle = "#ffd166"; c.stroke();
  });
  // clock bar, under the message column
  const frac = Math.max(0, hunt.secondsLeft / hunt.level.seconds);
  c.fillStyle = "rgba(255,233,196,.18)"; roundRect(c, 392, trayY + 108, 640, 10, 5); c.fill();
  c.fillStyle = frac < 0.2 ? "#ff5a4e" : "#e8a13a"; roundRect(c, 392, trayY + 108, 640 * frac, 10, 5); c.fill();

  // message + found list
  c.fillStyle = "#fff3d6"; c.font = "italic 21px Georgia, serif"; c.textAlign = "left";
  c.fillText(hunt.cleared ? "Every difference found — the quay is itself again!" : hunt.lastEvent, 392, trayY + 42);
  c.font = "15.5px Georgia, serif"; c.fillStyle = "#cfc4a6";
  let chipX = 392; const chipY = trayY + 78;
  if (hunt.found.size === 0) c.fillText("Click a difference in either picture. Keys: H hint · R restart · 1–3 scenes", chipX, chipY + 6);
  for (const d of hunt.cleared ? [] : hunt.level.differences) {
    if (!hunt.found.has(d.id)) continue;
    const label = "✓ " + d.label;
    const w = c.measureText(label).width + 22;
    if (chipX + w > 1240) break;
    c.save();
    roundRect(c, chipX, chipY - 15, w, 30, 15);
    c.fillStyle = "rgba(46,196,182,.16)"; c.fill();
    c.strokeStyle = "rgba(46,196,182,.65)"; c.lineWidth = 1; c.stroke();
    c.fillStyle = "#bff3ea"; c.fillText(label, chipX + 11, chipY + 1);
    c.restore();
    chipX += w + 10;
  }
  // scene cards: a thumbnail of every scene's first plate, so the tray
  // carries pictures, not slab — click one to travel there.
  c.font = "700 16px Georgia, serif";
  ["Scene 1 · The Quay", "Scene 2 · The Market", "Scene 3 · The Meadow"].forEach((t, i) => {
    const x = SCENE_CARDS.xs[i];
    c.save();
    roundRect(c, x, SCENE_CARDS.y, SCENE_CARDS.w, SCENE_CARDS.h, 12);
    c.clip();
    if (thumbs && thumbs[i] && thumbs[i].naturalWidth) {
      const sw = thumbs[i].naturalWidth, sh = Math.round(sw * SCENE_CARDS.h / SCENE_CARDS.w);
      c.drawImage(thumbs[i], 0, Math.round((thumbs[i].naturalHeight - sh) / 2), sw, sh, x, SCENE_CARDS.y, SCENE_CARDS.w, SCENE_CARDS.h);
    }
    else { c.fillStyle = "#263052"; c.fillRect(x, SCENE_CARDS.y, SCENE_CARDS.w, SCENE_CARDS.h); }
    const shade = c.createLinearGradient(0, SCENE_CARDS.y + SCENE_CARDS.h - 52, 0, SCENE_CARDS.y + SCENE_CARDS.h);
    shade.addColorStop(0, "rgba(8,10,22,0)"); shade.addColorStop(1, "rgba(8,10,22,.88)");
    c.fillStyle = shade; c.fillRect(x, SCENE_CARDS.y, SCENE_CARDS.w, SCENE_CARDS.h);
    c.fillStyle = "#fff3d6"; c.textAlign = "left";
    c.fillText(t, x + 14, SCENE_CARDS.y + SCENE_CARDS.h - 18);
    if (i === hunt.levelIndex) {
      c.fillStyle = "rgba(8,10,22,.82)";
      roundRect(c, x + SCENE_CARDS.w - 158, SCENE_CARDS.y + 8, 148, 26, 13); c.fill();
      c.fillStyle = "#ffd166"; c.textAlign = "right";
      c.fillText("● YOU ARE HERE", x + SCENE_CARDS.w - 20, SCENE_CARDS.y + 22);
    }
    c.restore();
    c.save();
    roundRect(c, x, SCENE_CARDS.y, SCENE_CARDS.w, SCENE_CARDS.h, 12);
    c.lineWidth = i === hunt.levelIndex ? 3 : 1.5;
    c.strokeStyle = i === hunt.levelIndex ? "#ffd166" : "rgba(255,209,102,.4)"; c.stroke();
    c.restore();
  });

  // hint button
  c.save();
  roundRect(c, HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h, 12);
  const hg = c.createLinearGradient(0, HINT_BUTTON.y, 0, HINT_BUTTON.y + HINT_BUTTON.h);
  hg.addColorStop(0, "#ffb347"); hg.addColorStop(1, "#e2703a");
  c.fillStyle = hg; c.fill();
  c.lineWidth = 1.5; c.strokeStyle = "#ffe9c4"; c.stroke();
  c.fillStyle = "#331d08"; c.font = "700 20px Georgia, serif"; c.textAlign = "center";
  c.fillText("🏮 HINT  (H)", HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 27);
  c.restore();

  // ---- cleared overlay -------------------------------------------------------
  if (hunt.cleared) {
    c.save();
    c.fillStyle = "rgba(8,10,22,.55)"; c.fillRect(0, PANEL.y, W, PANEL.h);
    roundRect(c, 390, 150, 500, 210, 18);
    c.fillStyle = "rgba(20,24,46,.96)"; c.fill();
    c.lineWidth = 2; c.strokeStyle = "#ffd166"; c.stroke();
    c.fillStyle = "#ffd166"; c.font = "700 40px Georgia, serif"; c.textAlign = "center";
    c.fillText("SCENE CLEARED!", 640, 205);
    c.fillStyle = "#fff3d6"; c.font = "21px Georgia, serif";
    c.fillText(`Score ${hunt.score} · ${hunt.mistakes} miss${hunt.mistakes === 1 ? "" : "es"} · ${hunt.hintsUsed} hint${hunt.hintsUsed === 1 ? "" : "s"}`, 640, 248);
    roundRect(c, NEXT_BUTTON.x, NEXT_BUTTON.y, NEXT_BUTTON.w, NEXT_BUTTON.h, 12);
    c.fillStyle = "#2ec4b6"; c.fill();
    c.fillStyle = "#06231f"; c.font = "700 22px Georgia, serif";
    c.fillText(hunt.levelIndex < 2 ? "NEXT SCENE  →" : "PLAY AGAIN  ↺", 640, NEXT_BUTTON.y + 30);
    c.restore();
  }
}
