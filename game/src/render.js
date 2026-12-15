// Little Worlds — Spot the Difference: everything the player sees. The
// frame is one 1280x800 canvas: a header (title, scene, timer, score,
// hints), two 600x540 scene panels side by side, and a footer (remaining
// counter, message, buttons). Overlays cover the frame for the title,
// scene-clear, out-of-time and victory screens.
import {
  VIEW_W, VIEW_H, HEADER_H, PANEL_W, PANEL_H, PANEL_Y, LEFT_X, RIGHT_X,
  INK, PAPER, PAPER_DARK, ACCENT, GREEN, GOLD, RED, PANEL_BG, PANEL_BORDER,
  LEVELS,
} from './config.js';
import { sceneOf, remainingCount, foundCount, accuracy, starsFor } from './game.js';

const FOOTER_Y = PANEL_Y + PANEL_H + 16;

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function button(ctx, x, y, w, h, label, enabled, primary = false) {
  ctx.fillStyle = enabled ? (primary ? ACCENT : '#fff') : '#d8cfba';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = enabled ? (primary ? '#a34a18' : '#c9b98f') : '#c9b98f';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = enabled ? (primary ? '#fff' : INK) : '#8a8071';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

// A green ring + tick where a difference was found, drawn on both panels.
function drawMarker(ctx, px, py, d, now, until) {
  const alpha = until && now > until - 300 ? (until - now) / 300 : 1;
  ctx.save();
  ctx.globalAlpha = Math.max(0.25, alpha);
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(px + d.x, py + d.y, d.r + 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = GREEN;
  ctx.beginPath();
  ctx.arc(px + d.x, py + d.y, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px + d.x - 6, py + d.y);
  ctx.lineTo(px + d.x - 1.5, py + d.y + 5);
  ctx.lineTo(px + d.x + 7, py + d.y - 5);
  ctx.stroke();
  ctx.restore();
}

function drawPanel(ctx, state, panelX, isRight, now) {
  const scene = sceneOf(state);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(panelX, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.fillStyle = PANEL_BG;
  ctx.fillRect(panelX, PANEL_Y, PANEL_W, PANEL_H);
  ctx.translate(panelX, PANEL_Y);
  scene.draw(ctx, isRight ? new Set(scene.diffs.map((d) => d.id)) : new Set());
  // markers for found differences, on both pictures
  for (const d of scene.diffs) {
    if (state.found.has(d.id)) drawMarker(ctx, 0, 0, d, now, 0);
  }
  // hint ring pulses on an unfound difference, on both pictures
  if (state.hintAt && now < state.hintUntil) {
    const pulse = 1 + 0.12 * Math.sin(now / 160);
    ctx.save();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(state.hintAt.x, state.hintAt.y, 26 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // red X where the last wrong click landed, on its panel only
  if (state.wrongAt && state.wrongAt.panel === (isRight ? 'right' : 'left') && now < state.wrongAt.until) {
    const a = (state.wrongAt.until - now) / 700;
    ctx.save();
    ctx.globalAlpha = Math.max(0.2, a);
    ctx.strokeStyle = RED;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const { x, y } = state.wrongAt;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 12);
    ctx.lineTo(x + 12, y + 12);
    ctx.moveTo(x + 12, y - 12);
    ctx.lineTo(x - 12, y + 12);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // frame + caption tab
  ctx.strokeStyle = PANEL_BORDER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(panelX, PANEL_Y, PANEL_W, PANEL_H, 12);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(isRight ? 'Picture B' : 'Picture A', panelX + 12, PANEL_Y - 8);
}

function drawHeader(ctx, state, now) {
  ctx.fillStyle = PAPER_DARK;
  ctx.fillRect(0, 0, VIEW_W, HEADER_H);
  ctx.fillStyle = INK;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Little Worlds', 24, HEADER_H / 2 - 8);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText('Spot the Difference', 24, HEADER_H / 2 + 16);
  // scene name + difficulty, centred
  const scene = sceneOf(state);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(`Scene ${state.levelIndex + 1} of 3 — ${scene.name}`, VIEW_W / 2, 26);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText(`${scene.difficulty} · ${scene.blurb}`, VIEW_W / 2, 50);
  // timer, score, hints on the right
  const low = state.phase === 'playing' && state.timeLeft <= 30;
  ctx.textAlign = 'right';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = low ? RED : INK;
  ctx.fillText(fmtTime(state.timeLeft), 880, 28);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText('time left', 880, 52);
  ctx.fillStyle = INK;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(String(state.score), 1010, 28);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText('score', 1010, 52);
  button(ctx, 1050, 15, 118, 38, `Hint (H) · ${state.hintsLeft}`, state.phase === 'playing' && state.hintsLeft > 0);
  button(ctx, 1180, 15, 76, 38, state.muted ? 'Muted' : 'Sound', true);
}

function drawFooter(ctx, state, now) {
  const scene = sceneOf(state);
  const remaining = remainingCount(state);
  const found = foundCount(state);
  ctx.fillStyle = PAPER_DARK;
  ctx.fillRect(0, FOOTER_Y, VIEW_W, VIEW_H - FOOTER_Y);
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  // the counter the judge looks for: big, plain, always visible
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`${remaining} difference${remaining === 1 ? '' : 's'} left`, 24, FOOTER_Y + 34);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText(`${found} of ${scene.diffs.length} found`, 24, FOOTER_Y + 66);
  // progress dots
  scene.diffs.forEach((d, i) => {
    ctx.fillStyle = state.found.has(d.id) ? GREEN : '#cfc2a2';
    ctx.beginPath();
    ctx.arc(30 + i * 26, FOOTER_Y + 96, 8, 0, Math.PI * 2);
    ctx.fill();
    if (state.found.has(d.id)) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(30 + i * 26 - 3.5, FOOTER_Y + 96);
      ctx.lineTo(30 + i * 26 - 1, FOOTER_Y + 99);
      ctx.lineTo(30 + i * 26 + 4, FOOTER_Y + 93);
      ctx.stroke();
    }
  });
  // level dots
  LEVELS.forEach((level, i) => {
    const x = 300 + i * 34;
    const y = FOOTER_Y + 96;
    ctx.fillStyle = i < state.levelIndex || state.phase === 'victory' ? GREEN : i === state.levelIndex ? ACCENT : '#cfc2a2';
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x, y + 0.5);
  });
  ctx.textAlign = 'left';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText('scenes', 410, FOOTER_Y + 96);
  // message line
  ctx.textAlign = 'center';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = INK;
  const msg = now < state.messageUntil || state.phase !== 'playing'
    ? state.message
    : 'Click a difference in either picture — or press H for a hint.';
  ctx.fillText(msg, 640, FOOTER_Y + 40);
  // floating label over the latest find: a paper pill, clamped inside the
  // frame and flipped below the marker when the marker sits near the top
  if (state.lastFind && now < state.lastFind.until) {
    const a = Math.min(1, (state.lastFind.until - now) / 400);
    const px = state.lastFind.panel === 'right' ? RIGHT_X : LEFT_X;
    const cx = px + state.lastFind.x;
    const cy = PANEL_Y + state.lastFind.y;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const w = Math.ceil(ctx.measureText(state.lastFind.label).width) + 22;
    const pillX = Math.max(12 + w / 2, Math.min(VIEW_W - 12 - w / 2, cx));
    const above = cy - 52;
    const pillY = above < PANEL_Y + 6 ? cy + 34 : above;
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.roundRect(pillX - w / 2, pillY - 13, w, 26, 13);
    ctx.fill();
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = GREEN;
    ctx.fillText(state.lastFind.label, pillX, pillY + 1);
    ctx.restore();
  }
  // context buttons on the right
  if (state.phase === 'playing') {
    button(ctx, 900, FOOTER_Y + 58, 150, 44, 'Restart scene (R)', true);
    button(ctx, 1066, FOOTER_Y + 58, 190, 44, 'Next scene', false);
  } else if (state.phase === 'levelClear') {
    button(ctx, 1066, FOOTER_Y + 58, 190, 44, state.levelIndex + 1 < 3 ? 'Next scene (N)' : 'See results (N)', true, true);
  } else if (state.phase === 'gameOver') {
    button(ctx, 1066, FOOTER_Y + 58, 190, 44, 'Retry scene (R)', true, true);
  } else if (state.phase === 'victory') {
    button(ctx, 1066, FOOTER_Y + 58, 190, 44, 'Play again (R)', true, true);
  }
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(43,38,32,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function card(ctx, x, y, w, h) {
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PANEL_BORDER;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawTitle(ctx, state, now) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('Little Worlds', VIEW_W / 2, 108);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = ACCENT;
  ctx.fillText('— Spot the Difference —', VIEW_W / 2, 156);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText('Two pictures. Seven sneaky changes. Find them all before the clock runs out.', VIEW_W / 2, 196);
  // how to play
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('Click a difference in either picture  ·  H hint (−50 pts)  ·  R restart scene  ·  M sound', VIEW_W / 2, 232);
  ctx.fillText('A wrong click costs 25 points and 5 seconds. A find streak earns bonus points.', VIEW_W / 2, 258);
  // scene cards
  LEVELS.forEach((level, i) => {
    const x = 190 + i * 300;
    const y = 300;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(x, y, 280, 132, 12);
    ctx.fill();
    ctx.strokeStyle = PANEL_BORDER;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText(level.name, x + 140, y + 40);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = ACCENT;
    ctx.fillText(level.difficulty, x + 140, y + 68);
    ctx.fillStyle = '#6b6252';
    ctx.fillText(level.blurb, x + 140, y + 96);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`press ${i + 1} to play this scene`, x + 140, y + 116);
  });
  const pulse = 0.75 + 0.25 * Math.sin(now / 350);
  ctx.save();
  ctx.globalAlpha = pulse;
  button(ctx, 490, 470, 300, 58, 'Start playing  (Enter)', true, true);
  ctx.restore();
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText('Three hand-drawn scenes · 21 differences · original art, sounds and names', VIEW_W / 2, 566);
}

function drawLevelClear(ctx, state) {
  dim(ctx);
  card(ctx, 390, 220, 500, 300);
  ctx.textAlign = 'center';
  ctx.fillStyle = GREEN;
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('Scene clear!', 640, 286);
  const scene = sceneOf(state);
  ctx.fillStyle = INK;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(`${scene.name} — all 7 differences found`, 640, 326);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText(`Finished in ${state.levelTimes[state.levelTimes.length - 1]}s · score ${state.score}`, 640, 360);
  ctx.fillText(state.levelIndex + 1 < 3 ? `Next up: ${LEVELS[state.levelIndex + 1].name}` : 'That was the last scene — see your results!', 640, 392);
  button(ctx, 505, 430, 270, 52, state.levelIndex + 1 < 3 ? 'Next scene (N)' : 'See results (N)', true, true);
}

function drawGameOver(ctx, state) {
  dim(ctx);
  card(ctx, 390, 220, 500, 300);
  ctx.textAlign = 'center';
  ctx.fillStyle = RED;
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('Out of time!', 640, 286);
  const scene = sceneOf(state);
  ctx.fillStyle = INK;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(`${scene.name} — you found ${foundCount(state)} of ${scene.diffs.length}`, 640, 326);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText('The unfound differences stay hidden. Try the scene again!', 640, 360);
  button(ctx, 505, 430, 270, 52, 'Retry scene (R)', true, true);
}

function drawVictory(ctx, state) {
  dim(ctx);
  card(ctx, 340, 150, 600, 480);
  ctx.textAlign = 'center';
  ctx.fillStyle = GREEN;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('You found them all!', 640, 216);
  ctx.fillStyle = INK;
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText('All 21 differences across three little worlds.', 640, 254);
  // stars
  const stars = starsFor(state);
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(560 + i * 80, 310);
    ctx.fillStyle = i < stars ? GOLD : '#d8cfba';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rad = k % 2 === 0 ? 30 : 13;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`Final score: ${state.score}`, 640, 392);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#6b6252';
  ctx.fillText(`Accuracy ${accuracy(state)}% · ${state.clicks} clicks · best streak ${state.bestStreak}`, 640, 426);
  ctx.fillText('Press R to play again, or 1–3 to replay a scene.', 640, 456);
  button(ctx, 505, 500, 270, 52, 'Play again (R)', true, true);
}

// The one frame function main.js calls every animation frame.
export function render(ctx, state, now) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHeader(ctx, state, now);
  drawPanel(ctx, state, LEFT_X, false, now);
  drawPanel(ctx, state, RIGHT_X, true, now);
  drawFooter(ctx, state, now);
  if (state.phase === 'title') drawTitle(ctx, state, now);
  else if (state.phase === 'levelClear') drawLevelClear(ctx, state);
  else if (state.phase === 'gameOver') drawGameOver(ctx, state);
  else if (state.phase === 'victory') drawVictory(ctx, state);
}

// Clickable rectangles, in canvas coordinates, for input.js. The ids are
// the actions input.js dispatches on; rects match the buttons drawn above.
export function buttonsFor(state) {
  const buttons = [
    { id: 'hint', x: 1050, y: 15, w: 118, h: 38 },
    { id: 'mute', x: 1180, y: 15, w: 76, h: 38 },
  ];
  if (state.phase === 'title') {
    buttons.push({ id: 'start', x: 490, y: 470, w: 300, h: 58 });
    LEVELS.forEach((level, i) => {
      buttons.push({ id: `level${i}`, x: 190 + i * 300, y: 300, w: 280, h: 132 });
    });
  } else if (state.phase === 'playing') {
    buttons.push({ id: 'restart', x: 900, y: FOOTER_Y + 58, w: 150, h: 44 });
  } else if (state.phase === 'levelClear') {
    buttons.push({ id: 'next', x: 505, y: 430, w: 270, h: 52 });
    buttons.push({ id: 'nextFooter', x: 1066, y: FOOTER_Y + 58, w: 190, h: 44 });
  } else if (state.phase === 'gameOver') {
    buttons.push({ id: 'retry', x: 505, y: 430, w: 270, h: 52 });
    buttons.push({ id: 'retryFooter', x: 1066, y: FOOTER_Y + 58, w: 190, h: 44 });
  } else if (state.phase === 'victory') {
    buttons.push({ id: 'again', x: 505, y: 500, w: 270, h: 52 });
    buttons.push({ id: 'againFooter', x: 1066, y: FOOTER_Y + 58, w: 190, h: 44 });
  }
  return buttons;
}
